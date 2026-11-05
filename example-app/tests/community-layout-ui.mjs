import {createRequire} from 'node:module';
import {readFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('C:/Users/cwald/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const browser=await chromium.launch({headless:true,channel:'chrome'});
try {
 const page=await browser.newPage();
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8123')&&r.request().resourceType()!=='script'?r.continue():r.abort());
 await mkdir(new URL('../responsive-previews/',import.meta.url),{recursive:true});
 for(const width of [320,390,768,1024,1440]) {
  await page.setViewportSize({width,height:1000});
  const response=await page.goto('http://127.0.0.1:8123/community');assert.equal(response.status(),200);
  await page.addScriptTag({content:await readFile(new URL('../resources/js/navbar.js',import.meta.url),'utf8')});
  await page.evaluate(()=>{
   document.querySelector('#community-status').textContent='';
   document.querySelector('#community-posts').innerHTML=[['Jamie Chen','nasdaq','What are you watching at the open?','Watching how price reacts around the previous session high. Interested to hear how others approach days like this.'],['Alex Morgan','beginners','A small win this week','Started keeping a trading journal. Writing down my reasoning before each setup has helped me notice patterns in my decisions.']].map(([name,topic,title,body])=>`<article class="community-post"><header class="community-post-header"><a class="member-profile-link" href="#"><span class="post-avatar">${name[0]}</span><strong>${name}</strong></a></header><time>Today · #${topic}</time><p><strong>${title}</strong></p><p>${body}</p><div class="community-post-actions"><button aria-label="Like post">♡ 12</button><button>Comments 4</button><button>Share</button><button>↻ Repost</button></div></article>`).join('');
  });
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No overflow at '+width);
  if(width<=1100){await page.getByRole('button',{name:'Menu',exact:true}).click();assert.ok(await page.locator('.navbar-links').isVisible());await page.keyboard.press('Escape');}
  if(width===390||width===1440)await page.screenshot({path:fileURLToPath(new URL('../responsive-previews/community-social-'+width+'.png',import.meta.url)),fullPage:true});
  console.log('PASS: community feed at '+width+'px');
 }
} finally {await browser.close();}
