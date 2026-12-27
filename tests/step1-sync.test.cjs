// Run: node tests/step1-sync.test.cjs
// All fixtures are invented, and every cloud call is mocked.
async function checks(){
 const passed=[];
 function assert(ok,label){if(!ok)throw Error(label);passed.push(label)}
 const q=(id,example='')=>({id,kind:'Original',topic:'Made-up',question:'Which pretend token is '+id+'?',options:['Square','Circle'],correct:0,explanations:['Pretend rule','Other token'],memory:'Pretend memory',example,created_at:'2026-01-01T00:00:00Z'});
 const a=q('a'),b=q('b','base'),c=q('c'),d=q('d'),e=q('e');
 const edit=(q,example)=>({...q,example});
 let p=planQuestionSync([edit(a,'local example')],[a],{});
 assert(p.updates.length===1&&p.conflicts.length===0,'Legacy local example uploads');
 p=planQuestionSync([a],[edit(a,'cloud example')],{});
 assert(p.questions[0].example==='cloud example'&&!p.updates.length,'Legacy remote example downloads');
 p=planQuestionSync([edit(a,'local')],[edit(a,'remote')],{});
 assert(p.conflicts.length===1&&p.questions[0].example==='local','Unknown baseline preserves both');
 p=planQuestionSync([{...b,memory:'new memory'}],[b],{b:qData(b)});
 assert(p.updates.length===1&&p.updates[0].local.memory==='new memory','Existing question edit uploads');
 p=planQuestionSync([b],[edit(b,'remote')],{b:qData(b)});
 assert(p.questions[0].example==='remote'&&!p.conflicts.length,'Unedited local copy accepts remote edit');
 p=planQuestionSync([edit(b,'')],[b],{b:qData(b)});
 assert(p.updates.length===1&&p.updates[0].local.example==='','Intentional example removal uploads');
 p=planQuestionSync([edit(b,'same')],[edit(b,'same')],{b:qData(b)});
 assert(!p.conflicts.length&&!p.updates.length,'Identical simultaneous edits agree');
 p=planQuestionSync([edit(b,'local'),e],[edit(b,'remote')],{b:qData(b)});
 assert(p.conflicts.length===1&&p.inserts[0].id==='e','Conflict does not prevent independent insert');
 p=planQuestionSync([{...e,question:a.question}],[a],{});
 assert(p.blocked[0]==='e'&&!p.inserts.length&&p.questions.length===2,'Duplicate IDs with identical text not uploaded or discarded');
 assert(mergeQuestions([a],[edit(a,'example')])[0].example==='example','Existing migration merge fills examples');
 let strict=false;try{mergeQuestions([edit(a,'x')],[edit(a,'y')])}catch{strict=true}
 assert(strict,'Existing strict guest merge remains unchanged');
 const uid='mock-owner';
 const clone=x=>JSON.parse(JSON.stringify(x));
 const rows={questions:[a,edit(b,'remote'),edit(c,'remote'),d].map(q=>({...clone(q),user_id:uid})),attempts:[],review_schedule:[],question_links:[]};
 let failD=true, raceId=null;
 cloudClient={auth:{getUser:async()=>({data:{user:{id:uid}}})},from(table){
  let mode='read',values,opts,filters=[];
  const matching=row=>filters.every(([k,v])=>(Array.isArray(row[k])?JSON.stringify(row[k]):row[k])===v);
  const result=()=>{
   if(mode==='update'){
    if(table==='questions'&&filters.some(([k,v])=>k==='id'&&v==='d')&&failD)return {error:Error('simulated update failure')};
    if(raceId){const row=rows.questions.find(q=>q.id===raceId);row.example='concurrent remote edit';raceId=null}
    const matched=rows[table].filter(matching);for(const row of matched)Object.assign(row,clone(values));return {data:clone(matched),error:null};
   }
   if(mode==='upsert'){
    const added=[];
    for(const row of values){
     const keys=opts.onConflict.split(','),old=rows[table].find(r=>keys.every(k=>r[k]===row[k]));
     if(old){if(!opts.ignoreDuplicates){Object.assign(old,clone(row));added.push(old)}}
     else{const next=clone(row);if(table==='questions')next.created_at='2026-01-01T00:00:00Z';rows[table].push(next);added.push(next)}
    }return {data:clone(added),error:null};
   }
   return {data:clone(rows[table].filter(matching)),error:null};
  };
  const query={select(){return query},eq(k,v){filters.push([k,v]);return query},order(){return query},range(a,b){const r=result();r.data=r.data.slice(a,b+1);return Promise.resolve(r)},update(v){mode='update';values=v;return query},upsert(v,o){mode='upsert';values=v;opts=o;return query},then(ok,err){return Promise.resolve().then(result).then(ok,err)}};
  return query;
 }};
 cloudUser={id:uid};cloudReady=true;key='test-account';page='Home';
 const attempt=(id,n)=>({id,selected:0,ok:true,time:1700000000000+n,attemptId:'00000000-0000-4000-8000-'+String(n).padStart(12,'0')});
 db={questions:[edit(a,'local'),edit(b,'local'),c,edit(d,'local'),e],history:[attempt('b',1),attempt('e',2)],review:{},links:[],questionSyncBase:Object.fromEntries([a,b,c,d].map(q=>[q.id,qData(q)]))};
 await cloudSyncClick(false);
 assert(rows.questions.find(q=>q.id==='a').example==='local','Sync updates existing row in mock cloud');
 assert(rows.questions.find(q=>q.id==='b').example==='remote'&&db.questionConflicts[0].local.example==='local','Cloud and local conflicting copies retained');
 assert(db.questions.find(q=>q.id==='c').example==='remote','Remote-only edit survives sync');
 assert(rows.questions.find(q=>q.id==='d').example===''&&db.questions.find(q=>q.id==='d').example==='local','Failed update keeps local edit');
 assert(rows.questions.some(q=>q.id==='e')&&rows.attempts.length===2,'New question and both attempts uploaded despite conflict/failure');
 assert(cloudStatus.startsWith('Sync pending')&&cloudStatus.includes('conflict'),'Status reports unresolved work');
 db=readLocal(key);
 assert(db.questionConflicts.length===1&&db.history.length===2,'Conflict and history survive reload');
 failD=false;await resolveQuestionConflict(0,true);
 assert(rows.questions.find(q=>q.id==='b').example==='local'&&rows.questions.find(q=>q.id==='d').example==='local','Keep device resolves and retries other edit');
 assert(db.questionConflictArchive[0].remote.example==='remote'&&db.history.length===2&&rows.attempts.length===2,'Rejected copy backed up, history and IDs preserved');
 assert(cloudStatus==='Synced','Synced only after resolution');
 db.questions=db.questions.map(q=>q.id==='a'?edit(q,'second local'):q);rows.questions.find(q=>q.id==='a').example='second remote';
 await cloudSyncClick(false);
 await resolveQuestionConflict(0,false);
 assert(db.questions.find(q=>q.id==='a').example==='second remote'&&rows.questions.find(q=>q.id==='a').example==='second remote','Keep cloud resolves without overwriting cloud');
 assert(db.questionConflictArchive.length===2&&db.history.length===2,'Both resolution paths archive copies without losing progress');
 db.questions=db.questions.map(q=>q.id==='a'?edit(q,'third local'):q);raceId='a';
 await cloudSyncClick(false);
 assert(rows.questions.find(q=>q.id==='a').example==='concurrent remote edit'&&db.questionConflicts.some(c=>c.id==='a'),'Compare-and-swap prevents concurrent overwrite');
 assert(cloudStatus!=='Synced','Concurrent conflict not falsely reported synced');
 return passed;
}
async function run(source){
 const storage=new Map(),localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const document={querySelector:()=>null,getElementById:()=>null,addEventListener:()=>{}};
 const window={addEventListener:()=>{}};
 const withoutBoot=source.replace(/\ncloudBoot\(\);/,'\n');
 const fn=new Function('localStorage','document','window','navigator','location','alert','confirm','setTimeout','clearTimeout',withoutBoot+'\nreturn ('+checks.toString()+')();');
 return fn(localStorage,document,window,{}, {protocol:'file:'},()=>{},()=>true,()=>0,()=>{});
}
if(typeof module!=='undefined'&&typeof require==='function'){
 const fs=require('node:fs'),path=require('node:path');
 run(fs.readFileSync(path.join(__dirname,'../app.js'),'utf8')).then(p=>{for(const label of p)console.log('PASS '+label);console.log(p.length+' assertions passed')}).catch(e=>{console.error(e);process.exitCode=1});
}
