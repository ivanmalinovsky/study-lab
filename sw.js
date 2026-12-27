// Cache only the public, versioned app shell; never cache account/API responses.
const CACHE='study-lab-v4-3-3';
const FILES=['./','./index.html','./style.css?v=4.3.3','./app.js?v=4.3.3','./visual-engine.js?v=4.3.3','./visual-templates.js?v=4.3.3','./visual-calculators.js?v=4.3.3','./visual-library.js?v=4.3.3','./manifest.json','./icon.svg'];
const scope=self.registration.scope,allowed=new Set(FILES.map(p=>new URL(p,scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(p=>new Request(new URL(p,scope),{cache:'reload'}))))));
// Wait for old clients to close before activating an updated shell.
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
