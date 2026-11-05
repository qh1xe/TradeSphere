import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.argv[2]);
const browser=await chromium.launch({headless:true,channel:'chrome'});
try {
 const page=await browser.newPage();
 const read=p=>readFile(new URL(p,import.meta.url),'utf8');
 const markup=await read('../resources/views/community.blade.php');
 await page.setContent(markup.match(/<div id="post-community-picker"[^\n]+/)[0]);
 await page.addScriptTag({content:(await read('../resources/js/communities.mjs')).replaceAll('export ','')+'\n'+(await read('../resources/js/community-picker.js')).replace(/^import .*;\r?\n/,'').replaceAll('export ','')});
 await page.evaluate(()=>{
  window.rows=[{slug:'nasdaq',name:'Nasdaq'},{slug:'forex',name:'Forex'}];window.created=0;window.selected=null;
  const client={from:()=>{
   let term='',insert;
   const q={select:()=>q,ilike:(_,value)=>{term=value.replaceAll('%','').toLowerCase();return q;},order:()=>q,limit:()=>q,insert:value=>{insert=value;return q;},single:async()=>{window.created++;window.rows.push(insert);return {data:insert};},then:resolve=>Promise.resolve({data:window.rows.filter(row=>row.name.toLowerCase().includes(term))}).then(resolve)};return q;
  }};
  initializeCommunityPicker(document.getElementById('post-community-picker'),{client,user:{id:'member'},requireSignIn:()=>false,onSelect:c=>{window.selected=c;},initial:{slug:'nasdaq',name:'Nasdaq'}});
 });
 const input=page.locator('input[type="search"]');
 await input.fill('fore');
 await page.getByRole('button',{name:'Forex',exact:true}).click();
 assert.equal(await page.locator('#post-topic').inputValue(),'forex');
 await input.fill('Crypto Trading');
 assert.equal(await page.locator('#post-topic').inputValue(),'');
 await page.getByRole('button',{name:'Create “Crypto Trading”',exact:true}).click();
 await page.waitForFunction(()=>window.created===1 && window.selected.slug==='crypto-trading');
 assert.equal(await page.locator('#post-topic').inputValue(),'crypto-trading');
 await input.fill('Crypto');
 await page.getByRole('button',{name:'Crypto Trading',exact:true}).click();
 assert.equal(await page.evaluate(()=>window.created),1);
 console.log('PASS: Search, select, clear stale selection, create and find persisted community.');
} finally {await browser.close();}
