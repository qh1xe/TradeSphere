import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('C:/Users/cwald/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const browser=await chromium.launch({headless:true,channel:'chrome'});
try {
 const read=p=>readFile(new URL(p,import.meta.url),'utf8');
 const source=(await Promise.all(['reaction-picker.mjs','message-menu.mjs','reaction-dropdown.mjs'].map(p=>read('../resources/js/'+p)))).join('\n').replace(/^import .*;$/gm,'').replaceAll('export ','');
 const css=await read('../public/messages.css');
 for(const width of [320,768,1366]) for(const bottom of [false,true]) {
  const page=await browser.newPage({viewport:{width,height:700}});
  await page.setContent(`<style>${css}</style><div data-message-thread style="position:absolute;left:50px;right:10px;top:80px;bottom:80px"><button id="trigger" style="position:absolute;left:0;${bottom?'bottom':'top'}:0">React</button></div>`);
  await page.addScriptTag({content:source+`;document.querySelector('#trigger').onclick=()=>openReactionDropdown(document.querySelector('#trigger'),null,async emoji=>window.chosen=emoji);`});
  await page.locator('#trigger').click();
  assert.equal(await page.locator('dialog[open]').count(),0);
  await page.getByRole('button',{name:'More reactions'}).click();
  await page.getByRole('searchbox').fill('rocket');
  const box=await page.locator('.message-reaction-dropdown').boundingBox();
  assert.ok(box.x>=58&&box.x+box.width<=width-18&&box.y>=88&&box.y+box.height<=612,JSON.stringify(box));
  await page.getByRole('button',{name:'rocket',exact:true}).click();
  assert.equal(await page.evaluate(()=>window.chosen),'🚀');
  assert.equal(await page.locator('.message-reaction-dropdown').count(),0);
  await page.locator('#trigger').click();await page.keyboard.press('Escape');
  assert.equal(await page.locator('.message-reaction-dropdown').count(),0);
  await page.close();
 }
 console.log('PASS: anchored reaction dropdown, expanded gallery, edge positioning, save and Escape at mobile/desktop widths');
} finally {await browser.close();}
