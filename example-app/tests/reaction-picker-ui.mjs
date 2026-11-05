import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('C:/Users/cwald/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const browser=await chromium.launch({headless:true,channel:'chrome'});
try {
 const source=(await readFile(new URL('../resources/js/reaction-picker.mjs',import.meta.url),'utf8')).replaceAll('export ','');
 const css=await readFile(new URL('../public/messages.css',import.meta.url),'utf8');
 for(const width of [320,768,1366]) {
  const page=await browser.newPage({viewport:{width,height:700}});
  await page.setContent(`<style>${css}</style><dialog class="message-action-dialog is-reaction-dialog"><h2>React to message</h2><div id="picker"></div></dialog>`);
  await page.addScriptTag({content:source+`;renderReactionPicker(document.querySelector('#picker'),'👍',emoji=>window.selectedEmoji=emoji);document.querySelector('dialog').showModal();`});
  assert.equal(await page.locator('.reaction-quick-row .reaction-emoji').count(),6);
  await page.getByRole('button',{name:'thumbs up like',exact:true}).first().click();
  assert.equal(await page.evaluate(()=>window.selectedEmoji),null);
  await page.getByRole('button',{name:'More reactions'}).click();
  assert.ok(await page.locator('.reaction-emoji-grid button').count()>60);
  await page.getByRole('searchbox').fill('rocket');
  assert.equal(await page.locator('.reaction-emoji-grid button').count(),1);
  await page.locator('.reaction-emoji-grid button').click();
  assert.equal(await page.evaluate(()=>window.selectedEmoji),'🚀');
  await page.getByRole('searchbox').fill('zzzz');
  assert.ok(await page.getByText('No emojis found. Try another search.').isVisible());
  const box=await page.locator('dialog').boundingBox();assert.ok(box.x>=0&&box.x+box.width<=width);
  await page.close();
 }
 console.log('PASS: quick reactions, removal, expanded gallery, search, empty state and mobile sizing');
} finally {await browser.close();}
