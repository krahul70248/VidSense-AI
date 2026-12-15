import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const root='https://vidsense-ai.krahul70248.workers.dev/';
test('11 public pages have unique, matching canonical metadata and XML sitemap',()=>{
 const urls=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);assert.equal(urls.length,11);const titles=new Set(),descriptions=new Set();
 for(const url of urls){const path=url.slice(root.length)||'index';const html=read(path+'.html');assert.equal((html.match(/rel="canonical"/g)||[]).length,1);assert.ok(html.includes('rel="canonical" href="'+url+'"'));assert.ok(html.includes('property="og:url" content="'+url+'"'));assert.equal((html.match(/name="description"/g)||[]).length,1);const title=html.match(/<title>([^<]+)<\/title>/)[1],desc=html.match(/name="description" content="([^"]+)"/)[1];assert(!titles.has(title));assert(!descriptions.has(desc));titles.add(title);descriptions.add(desc);assert.match(html,/name="robots" content="index, follow/);}
 assert.match(read('robots.txt'),/Sitemap: https:\/\/vidsense-ai\.krahul70248\.workers\.dev\/sitemap\.xml/);assert.match(read('index.html'),/"@type":"WebSite"/);
});
