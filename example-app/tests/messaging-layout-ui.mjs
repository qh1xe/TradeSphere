import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('C:/Users/cwald/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const browser=await chromium.launch({headless:true,channel:'chrome'});
try {
 const css=(await Promise.all(['main.css','site-theme.css','site-chrome.css','messages.css','responsive.css'].map(x=>readFile(new URL('../public/'+x,import.meta.url),'utf8')))).join('\n');
 for(const width of [375,768,1366]) {
 const page=await browser.newPage({viewport:{width,height:900}});
 await page.setContent(`<style>${css}</style><body class="messages-page"><nav class="navbar"><div class="navbar-brand">TradeSphere</div><ul class="navbar-links"><li><a href="/home">Home</a></li></ul></nav><main class="messages-shell has-member-messaging"><section class="member-messaging"><aside class="member-message-sidebar"><h1>Messages<span>A little connection. A better perspective.</span></h1><a>← Community</a><form><label>Start a conversation</label><div><input placeholder="Find a trader"><button>Search</button></div></form><h2>Your conversations</h2><button class="member-conversation" aria-pressed="true"><span class="conversation-initial">J</span><strong>Jordan Davis</strong><span>@jordan</span><small>Let's compare notes tomorrow.</small></button></aside><section class="member-message-chat"><header><div class="message-recipient"><span class="message-recipient-avatar">J</span><div><h2>Jordan Davis</h2><p>@jordan</p></div></div></header><div data-message-thread><div class="messages-bubble"><p>Hey! Good to connect with another trader.</p><time>15:21</time></div><div class="messages-bubble is-sent"><p>You too! Really enjoyed your community post.</p><div class="message-bubble-footer"><time>15:22</time><details class="message-options"><summary>•••</summary></details></div></div><div class="messages-bubble is-deleted"><p>Message deleted</p><time>15:23</time></div></div><form data-message-compose><label>Your message</label><textarea placeholder="Write a message…"></textarea><div><small>Private conversation · Just between you two</small><button>Send message ↗</button></div></form></section></section></main></body>`);
 await page.addScriptTag({content:await readFile(new URL('../resources/js/navbar.js',import.meta.url),'utf8')});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No horizontal overflow '+width);
 const chat=await page.locator('.member-message-chat').boundingBox();
 const nav=await page.locator('.navbar').boundingBox();
 assert.ok(Math.abs(chat.y-(nav.y+nav.height))<2,'Chat starts below navigation');
 assert.ok(Math.abs(chat.y+chat.height-900)<2,'Chat fills remaining viewport');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight),'No page scroll');
 if(width<=760) assert.equal(await page.locator('.member-message-sidebar').isVisible(),false);
 {
  await page.getByRole('button',{name:'Menu',exact:true}).click();
  assert.equal(await page.locator('.navbar-links').isVisible(),true);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.navbar-links').isVisible(),false);
  await page.getByRole('button',{name:'Menu',exact:true}).click();
  const menuBox=await page.locator('.navbar-links').boundingBox();
  assert.ok(menuBox.x>=0&&menuBox.x+menuBox.width<=width,'Navigation fits screen');
  await page.locator('[data-message-thread]').click({position:{x:5,y:5}});
  assert.equal(await page.locator('.navbar-links').isVisible(),false);
 }
 if(width===1366) await page.screenshot({path:'responsive-previews/messages-refresh.png',fullPage:true});
 await page.close();
 }
 console.log('PASS: messaging layout at 375, 768 and 1366px');
} finally {await browser.close();}
