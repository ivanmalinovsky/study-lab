// Cache only the public, versioned app shell; never cache account/API responses.
const CACHE='study-lab-v4-3-4';
const FILES=['./','./index.html','./style.css?v=4.3.4','./app.js?v=4.3.4','./visual-engine.js?v=4.3.4','./visual-templates.js?v=4.3.4','./visual-calculators.js?v=4.3.4','./visual-library.js?v=4.3.4','./manifest.json','./icon.svg','./visual-bpp-1.jpg','./visual-bpp-2.jpg','./visual-bpp-a.jpg','./visual-bpp-b.jpg','./visual-cpp-a.jpg','./visual-cpp-b.jpg','./visual-liab-a.jpg','./visual-liab-b.jpg','./visual-liab-c.jpg','./visual-prop-a.jpg','./visual-prop-b.jpg','./visual-scene-property.jpg','./visual-scene-policy.jpg','./visual-scene-risk.jpg'];
const scope=self.registration.scope,allowed=new Set(FILES.map(p=>new URL(p,scope).href));
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(
  FILES.map(path=>new Request(new URL(path,scope),{cache:'reload'}))
 )).then(()=>self.skipWaiting()));
});
// Activate only after caching the full release. Existing pages keep their current session.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>/^study-lab-v\d+-\d+-\d+$/.test(k)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin)return;
 const root=new URL('./',scope),index=new URL('./index.html',scope);
 const navigation=r.mode==='navigate'&&(u.pathname===root.pathname||u.pathname===index.pathname);
 if(!navigation&&!allowed.has(u.href))return;
 const target=navigation?index.href:u.href;
 e.respondWith(caches.open(CACHE).then(async c=>(await c.match(target))||Response.error()));
});
