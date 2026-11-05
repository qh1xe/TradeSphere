// Pass a Playwright package directory. Uses mocked data only.
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.argv[2]);
const browser=await chromium.launch({headless:true,channel:'chrome'});
try {
 const page=await browser.newPage({viewport:{width:1100,height:900}});
 const errors=[]; page.on('pageerror',error=>errors.push(error.message));
 const read=p=>readFile(new URL(p,import.meta.url),'utf8');
 const view=process.argv[3] === 'profile' ? 'profile' : 'community';
 let markup=await read('../resources/views/'+view+'.blade.php');
 for(const partial of ['owner-tools','moderation-dialog']) markup=markup.replace("@include('partials."+partial+"')",await read('../resources/views/partials/'+partial+'.blade.php'));
 await page.setContent(markup.replace(/<link[^>]*>/g,'').replace(/@vite\([^)]*\)/g,''));
 await page.addStyleTag({content:await read('../public/'+view+'.css')+'\n'+await read('../public/moderation.css')});
 if(view === 'profile') await page.evaluate(()=>{document.getElementById('profile-content').hidden=false;const header=document.createElement('div');header.className='feed-heading';document.body.append(header);});
 await page.addScriptTag({content:(await read('../resources/js/moderation-service.mjs')).replaceAll('export ','')+'\n'+(await read('../resources/js/moderation.js')).replace(/^import .*;\r?\n/,'').replaceAll('export ','')});
 await page.evaluate(async()=>{
  window.calls=[];window.refreshed=0;
  const owner='11111111-1111-1111-1111-111111111111',member='22222222-2222-2222-2222-222222222222';
  const profiles=[{id:owner,username:'owner',display_name:'Chloe'},{id:member,username:'member',display_name:'Member'}];
  const client={rpc:async(name,args)=>{if(name==='moderate_community'){window.calls.push(args);return {error:null};}return {data:true,error:null};},from:table=>{
   const q={};for(const method of ['select','eq','in','order','limit','range','ilike'])q[method]=()=>q;
   q.then=resolve=>Promise.resolve({data:table==='profiles'?profiles:[],error:null}).then(resolve);return q;
  }};
  window.controls=await initializeModeration(client,{id:owner},async()=>{window.refreshed++;});
  window.controls.post({id:77,user_id:member},document.querySelector('.feed-heading'));
 });
 await page.locator('#owner-panel > summary').click();
 assert.equal(await page.locator('.owner-member').count(),2);
 await page.getByRole('button',{name:'Warn account',exact:true}).click();
 assert.equal(await page.locator('#moderation-dialog').evaluate(el=>el.open),true);
 await page.getByRole('button',{name:'Cancel',exact:true}).click();
 assert.equal(await page.evaluate(()=>window.calls.length),0);
 await page.getByRole('button',{name:'Suspend account',exact:true}).click();
 await page.locator('#moderation-reason').fill('Repeated harassment');
 await page.locator('#moderation-duration').selectOption('7');
 await page.locator('#moderation-dialog [type="submit"]').click();
 await page.waitForFunction(()=>window.calls.length===1&&window.refreshed===1);
 assert.equal(await page.evaluate(()=>window.calls[0].p_days),7);
 await page.locator('.owner-content-menu summary').click();
 await page.locator('.owner-content-menu').getByRole('button',{name:'Delete post',exact:true}).click();
 await page.locator('#moderation-reason').fill('Spam');
 await page.locator('#moderation-dialog [type="submit"]').click();
 await page.waitForFunction(()=>window.calls.length===2);
 assert.equal(await page.evaluate(()=>window.calls[1].p_content_id),'77');
 await page.setViewportSize({width:390,height:844});
 assert.equal(await page.locator('#owner-panel').evaluate(el=>el.getBoundingClientRect().right<=innerWidth),true);
 await page.evaluate(async()=>{
  document.getElementById('owner-panel').hidden=true;
  const banner=document.getElementById('moderation-notices');banner.replaceChildren();banner.hidden=true;
  const client={rpc:async()=>({data:false,error:null}),from:table=>{
   const q={};for(const method of ['select','eq','in','order','limit','single'])q[method]=()=>q;
   q.then=resolve=>Promise.resolve({error:null,data:table==='account_suspensions'?{until_at:'infinity',reason:'Repeated abuse'}:[{action:'warn',reason:'Be respectful',created_at:'2026-10-02T10:00:00Z'}]}).then(resolve);return q;
  }};
  window.memberControls=await initializeModeration(client,{id:'22222222-2222-2222-2222-222222222222'},async()=>{});
 });
 assert.equal(await page.evaluate(()=>window.memberControls),null);
 assert.equal(await page.locator('#owner-panel').isVisible(),false);
 assert.match(await page.locator('#moderation-notices').innerText(),/Your community access is suspended/);
 assert.match(await page.locator('#moderation-notices').textContent(),/Be respectful/);
 assert.deepEqual(errors,[]);
 console.log(view + ': PASS: Owner member list, cancellation, suspension duration, delete confirmation, refresh and mobile layout.');
} finally {await browser.close();}
