import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('C:/Users/cwald/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const browser=await chromium.launch({headless:true,channel:'chrome'});
try {
 const css=await readFile(new URL('../public/messages.css',import.meta.url),'utf8');
 const source=(await readFile(new URL('../resources/js/message-menu.mjs',import.meta.url),'utf8')).replaceAll('export function','function');
 for(const width of [320,375,768,1366]) for(const side of ['left','right']) for(const bottom of [false,true]) {
  const page=await browser.newPage({viewport:{width,height:600}});
  await page.setContent(`<style>${css}</style><div class="member-messaging" style="display:block"><div data-message-thread style="position:absolute;left:74px;right:10px;top:60px;bottom:80px;overflow:hidden;padding:0"><details class="message-options" style="position:absolute;${side}:0;${bottom?'bottom':'top'}:0"><summary>•••</summary><div class="message-actions">${['Reply','React','Forward','Edit','Delete'].map(x=>`<button>${x}</button>`).join('')}</div></details></div></div>`);
  await page.addScriptTag({content:source+';attachMessageMenu(document.querySelector("details"),document.querySelector("summary"),document.querySelector(".message-actions"));'});
  await page.locator('summary').click();
  await page.waitForFunction(()=>document.querySelector('.message-actions').matches(':popover-open'));
  const box=await page.locator('.message-actions').boundingBox();
  assert.ok(box.x>=82&&box.y>=68&&box.x+box.width<=width-18&&box.y+box.height<=512,JSON.stringify(box));
  await page.getByRole('button',{name:'Delete',exact:true}).click();
  await page.close();
 }
 console.log('PASS: menu and all five buttons fit at both edges and top/bottom at 320, 375, 768, 1366px');
} finally {await browser.close();}


