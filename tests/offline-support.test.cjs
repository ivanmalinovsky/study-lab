// Synthetic accounts, mocked browser/auth; no live database.
async function run(source,sw,URLCtor=URL){
 const passed=[],assert=(ok,label)=>{if(!ok)throw Error(label);passed.push(label)};
 const checks=async function(){
  const a='11111111-1111-4111-8111-111111111111',b='22222222-2222-4222-8222-222222222222',ka=guestKey+'.account.'+a,kb=guestKey+'.account.'+b;
  const q=id=>({id,kind:'Original',topic:'Mock',question:'Synthetic '+id+'?',options:['Square','Circle'],correct:0,explanations:['Mock','Mock'],memory:'Mock'});
  const data=id=>({questions:[q(id)],history:[],review:{},links:[]});
  const put=(k,v)=>localStorage.setItem(k,JSON.stringify(v)),consent=(uid,age=0)=>put(OFFLINE_KEY,{uid,verifiedAt:Date.now()-age}),auth=uid=>put(AUTH_KEY,{user:{id:uid},access_token:'synthetic'});
  put(guestKey,data('guest'));put(ka,data('a'));put(kb,data('b'));auth(a);db=readLocal(guestKey);navigator.onLine=false;
  await cloudBoot();assert(key===guestKey&&!offlineOwner,'No consent: guest cold startup');
  consent(b);await cloudBoot();assert(key===guestKey&&!offlineOwner,'Mismatched marker rejected');
  consent(a,8*86400000);await cloudBoot();assert(key===guestKey&&!offlineOwner,'Expired consent rejected');
  consent(a);await cloudBoot();assert(key===ka&&offlineOwner===a&&!cloudUser&&!cloudReady,'Trusted offline startup without cloud auth');
  assert(db.questions[0].id==='a','Account B and guest questions isolated');
  start('Practice');choose(0);const id=db.history[0].attemptId;
  assert(!!id&&readLocal(ka).history[0].attemptId===id,'Offline answer persisted with stable ID');
  assert(readLocal(guestKey).history.length===0&&readLocal(kb).history.length===0,'Other histories untouched');
  session=null;await cloudBoot();start('Practice');assert(session.locked&&db.history.length===1,'Cold restart restores feedback and checkpoint once');
  const oldSession=session;await cloudSyncClick(false);assert(!cloudClient,'No SDK or network used offline');
  navigator.onLine=true;cloudClient={auth:{getUser:async()=>({data:{user:{id:a}}})}};
  const originalSync=cloudSyncClick;let synced=0;
  cloudSyncClick=async()=>{assert(cloudUser?.id===a&&cloudReady&&key===ka&&!offlineOwner,'Verified same account before sync');synced++};
  await reconnectOfflineAccount();cloudSyncClick=originalSync;
  assert(synced===1&&session===oldSession&&db.history[0].attemptId===id,'Reconnect preserves active session and attempt');
  const rows={questions:[{...q('a'),created_at:'2026-01-01T00:00:00Z'}],attempts:[],review_schedule:[],question_links:[]};
  cloudRead=async t=>rows[t].map(x=>({...x}));
  cloudWrite=async(t,items,conflict,ignore=true)=>{for(const row of items){assert(row.user_id===a,'Upload restricted to verified owner');const pk=conflict.split(',').filter(k=>k!=='user_id'),i=rows[t].findIndex(x=>pk.every(k=>x[k]===row[k]));if(i<0)rows[t].push({...row});else if(!ignore)rows[t][i]={...rows[t][i],...row}}};
  await cloudSyncClick(false);await cloudSyncClick(false);
  assert(rows.attempts.length===1&&rows.attempts[0].id===id,'Repeated sync uploads offline attempt once');
  assert(db.history.length===1&&db.history[0].attemptId===id,'History preserved after merge');
  navigator.onLine=false;cloudUser=null;cloudReady=false;offlineOwner=null;session=null;key=guestKey;db=readLocal(key);
  await cloudBoot();assert(offlineOwner===a,'Account can reopen offline');
  navigator.onLine=true;cloudClient={auth:{getUser:async()=>({data:{user:{id:b}}})}};
  await reconnectOfflineAccount();assert(key===guestKey&&!offlineOwner&&!cloudUser,'Different verified identity locks cache');
  assert(readLocal(ka).history[0].attemptId===id&&readLocal(kb).history.length===0,'Mismatch preserves both accounts');
  auth(a);consent(a);navigator.onLine=false;await cloudBoot();lockOfflineDevice();
  assert(key===guestKey&&!offlineOwner&&!storageJSON(OFFLINE_KEY),'Lock removes consent without deleting account cache');
  assert(readLocal(ka).history.length===1,'Locked data preserved');await cloudBoot();assert(!offlineOwner,'Lock persists on restart');
  auth(a);consent(a);await cloudBoot();auth(b);events.storage({key:AUTH_KEY});assert(key===guestKey&&!offlineOwner,'Other-tab owner change locks offline view');
  auth(a);consent(a);await cloudBoot();navigator.onLine=true;
  cloudClient={auth:{getUser:async()=>({error:{status:503},data:{user:null}})}};await reconnectOfflineAccount();
  assert(offlineOwner===a&&!cloudReady&&!cloudUser,'Temporary network failure cannot authenticate');
  cloudClient={auth:{getUser:async()=>({error:{status:401},data:{user:null}})}};await reconnectOfflineAccount();
  assert(key===guestKey&&!offlineOwner&&!storageJSON(OFFLINE_KEY),'Explicit auth failure locks cache');
  assert(APP_VERSION==='4.3.3','Version updated');
 };
 const storage=new Map(),nodes=new Map(),events={};
 const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const document={querySelector:()=>null,getElementById:id=>{if(id==='mix')return null;if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',scrollIntoView(){}});return nodes.get(id)},addEventListener(k,f){events[k]=f}};
 const window={addEventListener(k,f){events[k]=f},scrollTo(){}};
 let n=0;const crypto={randomUUID:()=>('90000000-0000-4000-8000-'+String(++n).padStart(12,'0'))};
 const fn=new Function('localStorage','document','window','navigator','location','alert','confirm','setTimeout','clearTimeout','crypto','assert','events',source.replace(/\ncloudBoot\(\);/,'\n')+'\nreturn ('+checks.toString()+')();');
 await fn(localStorage,document,window,{onLine:false},{protocol:'file:'},()=>{},()=>true,()=>0,()=>{},crypto,assert,events);
 const handlers={},scope='https://example.test/study/',entries=new Map(),removed=[],install={};
 const cache={addAll:async reqs=>{install.reqs=reqs;for(const r of reqs)entries.set(r.url,{url:r.url})},match:async k=>entries.get(k)};
 const caches={open:async()=>cache,keys:async()=>['study-lab-v4-3-2','study-lab-v4-3-3','unrelated'],delete:async k=>removed.push(k)};
 const self={registration:{scope},location:{origin:'https://example.test'},addEventListener:(k,f)=>handlers[k]=f,clients:{claim:async()=>{}}};
 class Req{constructor(u,o){this.url=String(u);this.cache=o.cache}}
 new Function('self','caches','URL','Request','Response',sw)(self,caches,URLCtor,Req,{error:()=>({error:true})});
 let p;handlers.install({waitUntil:x=>p=x});await p;
 assert(install.reqs.length===10&&install.reqs.every(r=>r.cache==='reload'),'Ten shell assets precached');
 assert(install.reqs.some(r=>r.url.includes('visual-library.js?v=4.3.3')),'Offline library precached');
 handlers.activate({waitUntil:x=>p=x});await p;assert(removed.join()==='study-lab-v4-3-2','Only obsolete app cache removed');
 const request=async(url,method='GET',mode='cors')=>{let r;handlers.fetch({request:{url,method,mode},respondWith:x=>r=x});return r?await r:undefined};
 assert((await request(scope+'?x=1','GET','navigate')).url===scope+'index.html','Cold navigation cached shell');
 assert((await request(scope+'visual-library.js?v=4.3.3')).url.includes('4.3.3'),'Exact version match');
 assert(await request(scope+'visual-library.js?v=4.3.2')===undefined,'No cross-version cache match');
 assert(await request('https://api.example.test/auth')===undefined,'External auth not cached');
 assert(await request(scope+'private-data')===undefined,'Unlisted data not cached');
 assert(await request(scope+'index.html','POST')===undefined,'Non-GET untouched');
 entries.delete(scope+'app.js?v=4.3.3');assert((await request(scope+'app.js?v=4.3.3')).error===true,'Missing asset fails closed');
 assert(!sw.includes('self.skipWaiting('),'Updates wait for old clients');
 return passed;
}
if(typeof module!=='undefined'&&typeof require==='function'){
 const fs=require('node:fs'),path=require('node:path'),read=p=>fs.readFileSync(path.join(__dirname,'../',p),'utf8');
 run(read('app.js'),read('sw.js')).then(p=>{for(const x of p)console.log('PASS '+x);console.log(p.length+' assertions passed')}).catch(e=>{console.error(e);process.exitCode=1});
}
