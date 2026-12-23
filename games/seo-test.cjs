const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const site=read('sitemap.xml'),urls=[...site.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);assert.equal(new Set(urls).size,urls.length);
for(const raw of urls){const u=new URL(raw);assert.equal(u.origin,'https://vocabtree.tr');const file=read(u.pathname.slice(1)+'index.html');assert(file.includes('rel="canonical" href="'+raw+'"'),raw);assert(/<h1\b/i.test(file),raw);assert(!/<meta[^>]*name="robots"[^>]*noindex/i.test(file));}
assert(read('robots.txt').includes('https://vocabtree.tr/sitemap.xml'));
const hub=read('ingilizce/index.html');for(const raw of urls.filter(x=>x.includes('/ingilizce/')&&x!=='https://vocabtree.tr/ingilizce/'))assert(hub.includes('href="'+new URL(raw).pathname+'"'),raw);
const index=read('index.html');for(const m of index.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)){const body=m[1].trim();if(body&&!body.startsWith('{'))new Function(body)}
assert(index.includes('study-v29.js?v=29'));assert(/games\.js\?v=\d+/.test(index));assert(/social\.js\?v=\d+(?:\.\d+)?/.test(index));assert(/okey-engine\.js\?v=\d+(?:\.\d+)?/.test(index));console.log('PASS '+urls.length+' sitemap URLs, canonical links, index JS syntax and internal navigation');
