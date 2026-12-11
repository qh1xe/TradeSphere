import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('C:/Users/cwald/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const browser=await chromium.launch({headless:true,channel:'chrome'});
try {
 const css=(await Promise.all(['main.css','site-theme.css','site-chrome.css','messages.css','responsive.css','terminal.css','theme.css','platform.css','site-footer.css'].map(x=>readFile(new URL('../public/'+x,import.meta.url),'utf8')))).join('\n');
 for(const width of [375,768,1366]) {
 const page=await browser.newPage({viewport:{width,height:900}});
 await page.setContent(`<style>${css}</style><body class="messages-page terminal-page terminal-info"><div class="messages-viewport"><nav class="navbar"><a class="terminal-brand" href="/">TradeSphere</a><form class="platform-global-search"><input type="search" aria-label="Search community discussions"></form><a class="platform-primary platform-header-action" href="/community?compose=1">+ New Discussion</a><ul class="navbar-links"><li><a href="/">Home</a></li><li><a data-account-link href="/login">Login/Register</a></li></ul></nav><main class="messages-shell has-member-messaging"><section id="member-messaging" class="member-messaging"><aside class="member-message-sidebar"><div class="message-sidebar-content"><h1>Messages<span>A little connection. A better perspective.</span></h1><a>← Community</a><form><label>Start a conversation</label><div><input placeholder="Find a trader"><button>Search</button></div></form><h2>Your conversations</h2><button class="member-conversation" aria-pressed="true"><span class="conversation-initial">J</span><strong>Jordan Davis</strong><span>@jordan</span><small>Let's compare notes tomorrow.</small></button></div><div class="messages-theme-control" data-theme-control></div></aside><section class="member-message-chat"><header><div class="message-recipient"><span class="message-recipient-avatar">J</span><div><h2>Jordan Davis</h2><p>@jordan</p></div></div></header><div data-message-thread><div class="messages-bubble"><p>Hey! Good to connect with another trader.</p><time>15:21</time></div><div class="messages-bubble is-sent"><p>You too! Really enjoyed your community post.</p><div class="message-bubble-footer"><time>15:22</time><details class="message-options"><summary>•••</summary></details></div></div><div class="messages-bubble is-deleted"><p>Message deleted</p><time>15:23</time></div></div><form data-message-compose><label>Your message</label><textarea placeholder="Write a message…"></textarea><div><small>Private conversation · Just between you two</small><button>Send message ↗</button></div></form></section><aside class="message-details" aria-label="Conversation details"><div class="message-profile-card"><strong>Jordan Davis</strong><a href="/members/example">View profile</a></div></aside></section></main></div><footer class="tradesphere-footer"><div class="tradesphere-footer-inner"><a href="/contact-us">Contact us</a></div></footer></body>`);
 await page.addScriptTag({content:await readFile(new URL('../resources/js/navbar.js',import.meta.url),'utf8')});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No horizontal overflow '+width);
 const sidebar = page.locator('.member-message-sidebar');
 assert.equal(await sidebar.isVisible(), width > 760);
 await page.addScriptTag({content:await readFile(new URL('../public/theme.js',import.meta.url),'utf8')});
 await page.evaluate(() => document.dispatchEvent(new Event('DOMContentLoaded')));
 if (width > 760) {
  const toggle = sidebar.getByRole('button', {name:'Dark mode'});
  assert.equal(await toggle.isVisible(), true);
  const sidebarBox = await sidebar.boundingBox();
  const toggleBox = await toggle.boundingBox();
  assert.ok(sidebarBox.y+sidebarBox.height-toggleBox.y-toggleBox.height <= 25, 'Theme toggle sits at the bottom of the conversation sidebar');
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
 }
 const chat=await page.locator('.member-message-chat').boundingBox();
 const nav=await page.locator('.navbar').boundingBox();
 const details = await page.locator('.message-details').boundingBox();
 assert.equal(Boolean(details), width >= 1101, 'Conversation details appear in the desktop third column');
 if (details) assert.ok(Math.abs(chat.x+chat.width-details.x)<2, 'The details column sits beside the chat');
 assert.ok(Math.abs(chat.y-(nav.y+nav.height))<2,'Chat starts below navigation');
 const footer = await page.locator('.tradesphere-footer').boundingBox();
 assert.ok(footer && Math.abs(footer.y-900)<2, 'The shared footer starts below the messaging viewport');
 assert.ok(Math.abs(chat.y+chat.height-footer.y)<2, 'Chat fills the viewport above the footer');
 await page.getByRole('link', {name:'Contact us'}).scrollIntoViewIfNeeded();
 assert.ok(await page.evaluate(()=>scrollY>0), 'The footer is reachable by scrolling');
 await page.evaluate(()=>scrollTo(0,0));
 if(width<=760) assert.equal(await page.locator('.member-message-sidebar').isVisible(),false);
 if (width < 1101) {
  await page.getByRole('button',{name:'Menu',exact:true}).click();
  assert.equal(await page.locator('.navbar-links').isVisible(),true);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.navbar-links').isVisible(),false);
  await page.getByRole('button',{name:'Menu',exact:true}).click();
  const menuBox=await page.locator('.navbar-links').boundingBox();
  assert.ok(menuBox.x>=0&&menuBox.x+menuBox.width<=width,'Navigation fits screen');
  await page.locator('[data-message-compose] textarea').click();
  assert.equal(await page.locator('.navbar-links').isVisible(),false);
 }
 if (width >= 1101) {
  assert.equal(await page.getByRole('searchbox').isVisible(), true);
  assert.equal(await page.getByRole('link', {name:'+ New Discussion'}).isVisible(), true);
 }
 await page.close();
 }
 console.log('PASS: messaging layout at 375, 768 and 1366px');
} finally {await browser.close();}
