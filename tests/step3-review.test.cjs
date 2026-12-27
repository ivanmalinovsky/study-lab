// Run: TZ=America/Los_Angeles node tests/step3-review.test.cjs
// Synthetic questions and mocked Supabase only. Never uses course content.
async function checks(){
 const passed=[];
 function assert(ok,label){if(!ok)throw Error(label);passed.push(label)}
 const q=(id,kind='Original')=>({id,kind,topic:'Mock tokens',question:'Which imaginary token is '+id+'?',options:['Square','Circle'],correct:0,explanations:['Invented rule','Other token'],memory:'Invented mnemonic',example:'Sample',created_at:'2026-01-01T00:00:00Z'});
 const local=(d,h=4,m=0)=>new Date(2026,2,d,h,m,0,0).getTime();
 const att=(id,time,ok=true,guessed=false,n=1)=>({id,time,ok,guessed,selected:ok?0:1,attemptId:'10000000-0000-4000-8000-'+String(n).padStart(12,'0')});
 assert(studyDayStart(local(8,3,59))===local(7)&&studyDayStart(local(8,4))===local(8),'4 AM study-day boundary');
 assert(addStudyDays(local(7),1)===local(8)&&new Date(addStudyDays(local(7),1)).getHours()===4,'Calendar-day arithmetic stays at 4 AM across spring DST');
 let h=[att('a',local(7,23),true,false,1)],r=rebuildReview(h);
 assert(r.a.stage===1&&r.a.due===local(10),'Level 1 due three study days later');
 h.push(att('a',local(8,3),true,false,2));r=rebuildReview(h);
 assert(r.a.stage===1&&r.a.due===local(10),'Another correct answer before 4 AM cannot advance level');
 h.push(att('a',local(8,4),true,false,3));r=rebuildReview(h);
 assert(r.a.stage===2&&r.a.due===local(15),'First correct on next study day gives level 2 and seven days');
 h.push(att('a',local(9,12),true,false,4));r=rebuildReview(h);
 assert(r.a.stage===3&&r.a.due===local(23),'Level 3 means learned and fourteen days');
 h.push(att('a',local(10,18),true,false,5));r=rebuildReview(h);
 assert(r.a.stage===3&&r.a.due===local(24),'Mastery caps at 3');
 h.push(att('a',local(10,19),false,false,6));r=rebuildReview(h);
 assert(r.a.stage===0&&r.a.due===local(11),'Wrong answer resets mastery and is due next study day');
 h.push(att('a',local(10,20),true,false,7));r=rebuildReview(h);
 assert(r.a.stage===0&&r.a.due===local(11),'Same-day correction cannot advance mastery');
 h.push(att('a',local(11,18),true,true,8));r=rebuildReview(h);
 assert(r.a.stage===0&&r.a.due===local(12),'Correct but guessed resets level to zero');
 assert(JSON.stringify(rebuildReview(h))===JSON.stringify(rebuildReview([...h].reverse())),'Rebuild produces identical results for unordered cloud history');
 const old={...att('b',local(7,18)),guessed:undefined};
 assert(rebuildReview([old]).b.stage===1,'Legacy answers without guess flag are confident');
 assert(mergeHistory([{...old,guessed:true}],[old])[0].guessed&&mergeHistory([old],[{...old,guessed:true}])[0].guessed,'A stale copy cannot clear a guess in either merge order');
 const days=Object.fromEntries(Array.from({length:21},(_,i)=>['q'+i,{stage:3,due:local(30)}]));
 const balanced=spreadExamReviews({...days},'2026-03-20',local(10));
 const counts={};for(const v of Object.values(balanced))counts[v.due]=(counts[v.due]||0)+1;
 assert(Object.keys(counts).length===7&&Object.values(counts).every(n=>n===3)&&Math.min(...Object.keys(counts).map(Number))===local(13)&&Math.max(...Object.keys(counts).map(Number))===local(19),'Twenty-one after-exam reviews are balanced across all seven days');
 assert(spreadExamReviews({a:{stage:1,due:local(15)}},'2026-03-20',local(10)).a.due===local(15),'Existing pre-exam review remains unchanged');
 assert(spreadExamReviews({a:{stage:3,due:local(30)}},'2026-03-20',local(18)).a.due===local(19),'Near exam never schedules a review in a past study day');
 assert(!Number.isFinite(examDay('2026-02-30')),'Invalid exam date rejected');
 const questions=Array.from({length:12},(_,i)=>q('a'+i));const p=q('p','Practice');
 db={questions:[...questions,p],history:[],review:{},links:[]};
 start('Practice');choose(1);
 assert(session.items[8].q.id==='a0'&&session.items[8].repeat,'Wrong question returns after exactly seven intervening questions');
 const firstAttempt=session.items[0].attemptId;
 next();choose(1);
 assert(session.items[8].q.id==='a0'&&session.items[9].q.id==='a1','Second miss does not delay earlier retry');
 next();choose(0);guessCurrent();
 const guessId=session.items[2].attemptId;
 assert(db.history.find(x=>x.attemptId===guessId).guessed&&db.review.a2.stage===0&&session.items[10].q.id==='a2','I guessed updates original attempt, resets level and queues retry');
 assert($('view').innerHTML.includes('Marked as guessed'),'Guess state is visible');
 guessCurrent();assert(db.history.filter(x=>x.attemptId===guessId).length===1&&session.items.filter(it=>it.q.id==='a2').length===2,'Double-clicking guess creates no duplicate');
 session=null;db=readLocal(key);start('Practice');
 assert(session.locked&&session.items[2].guessed&&session.items[8].repeat&&db.history.length===3,'Checkpoint preserves retries and guess after reload');
 next();
 while(session.i<session.items.length){
  if(session.items[session.i].q.id==='a0'&&session.items[session.i].repeat&&!session.items.some(it=>it.q.id==='a0'&&it.repeat&&it.selected===1)){
   choose(1);assert(session.items.filter(it=>it.q.id==='a0').length===3,'Second wrong retry queues another retry');next();continue;
  }
  choose(0);next();
 }
 assert($('view').innerHTML.includes('83%')&&$('view').innerHTML.includes('12 first answers'),'Session score counts first answers only');
 assert(firstSessionItems(session).length===12&&db.history.length===16,'All repeated attempts still preserved in history');
 assert(db.history.some(x=>x.attemptId===firstAttempt)&&needsMistakeReview(questions[0])&&needsMistakeReview(questions[2]),'Wrong and guessed questions remain in My mistakes despite correction');
 db.review.a0={stage:3,due:Date.now()+86400000};assert(!needsMistakeReview(questions[0]),'Learned question leaves active My mistakes');
 studyQuestion('p');choose(1);next();
 assert(session.items.length===2&&session.items[1].repeat,'Short single-card session retries at the end');
 choose(0);next();assert(needsMistakeReview(p),'Practice mistake also remains in My mistakes');
 start('Exam');const length=session.items.length;choose(1);submit();choose(0);
 assert(session.items.length===length&&!$('view').innerHTML.includes('I guessed'),'Exam never inserts retries or offers guess');
 // Cloud test: first upload confident answer; then mark it guessed after sync.
 const uid='synthetic-owner',clone=x=>JSON.parse(JSON.stringify(x));
 const tables={questions:[q('z'),q('y')].map(x=>({...x,user_id:uid})),attempts:[],review_schedule:[],question_links:[]};
 let rejectGuess=false,flagWrites=0;
 cloudClient={auth:{getUser:async()=>({data:{user:{id:uid}}})},from(table){
  let mode='read',values,options,filters=[];
  const match=row=>filters.every(([k,v])=>(Array.isArray(row[k])?JSON.stringify(row[k]):row[k])===v);
  const execute=()=>{
   if(mode==='update'){
    if(table==='attempts'){
     if(rejectGuess)return {data:null,error:Error('mock flag update rejected')};
     assert(Object.keys(values).join(',')==='guessed'&&values.guessed===true&&filters.some(([k,v])=>k==='user_id'&&v===uid)&&filters.some(([k])=>k==='id'),'Guess UPDATE touches only owner and exact attempt flag');
     flagWrites++;
    }
    const found=tables[table].filter(match);for(const row of found)Object.assign(row,clone(values));return {data:clone(found),error:null}
   }
   if(mode==='upsert'){
    const added=[];
    for(const row of values){const keys=options.onConflict.split(','),old=tables[table].find(x=>keys.every(k=>x[k]===row[k]));if(old){if(!options.ignoreDuplicates){Object.assign(old,clone(row));added.push(old)}}else{tables[table].push(clone(row));added.push(row)}}
    return {data:clone(added),error:null};
   }
   return {data:clone(tables[table].filter(match)),error:null};
  };
  const query={select(){return query},eq(k,v){filters.push([k,v]);return query},order(){return query},range(a,b){const r=execute();return Promise.resolve({...r,data:r.data.slice(a,b+1)})},update(v){mode='update';values=v;return query},upsert(v,o){mode='upsert';values=v;options=o;return query},then(ok,err){return Promise.resolve().then(execute).then(ok,err)}};
  return query;
 }};
 cloudUser={id:uid};cloudReady=true;key='mock-cloud';session=null;db={questions:[q('z'),q('y')],history:[],review:{},links:[]};
 start('Practice');choose(0);const attemptId=session.items[0].attemptId;
 await cloudSyncClick(false);
 assert(tables.attempts.length===1&&tables.attempts[0].guessed===null,'Initial answer uploads with nullable flag');
 const initial=clone(tables.attempts[0]);
 guessCurrent();rejectGuess=true;
 await cloudSyncClick(false);
 assert(db.history[0].guessed&&tables.attempts[0].guessed===null&&cloudStatus.includes('guess upload pending'),'Failed flag upload preserves local guess and reports pending');
 rejectGuess=false;await cloudSyncClick(false);
 assert(tables.attempts.length===1&&tables.attempts[0].id===attemptId&&tables.attempts[0].guessed===true,'Late guess updates same existing cloud attempt');
 assert(JSON.stringify({...tables.attempts[0],guessed:null})===JSON.stringify(initial),'No historical answer fields rewritten');
 assert(flagWrites===1&&cloudStatus==='Synced','Successful flag update confirmed');
 assert(db.review.z.stage===0,'Cloud rebuild agrees with local guessed level');
 session=null;db={questions:[],history:[],review:{},links:[]};await cloudSyncClick(false);
 assert(db.history[0].guessed&&db.review.z.stage===0&&needsMistakeReview(db.questions.find(q=>q.id==='z')),'Fresh device downloads guess and rebuilds mistake');
 return passed;
}
async function run(source){
 const storage=new Map(),nodes=new Map(),localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const document={querySelector:()=>null,getElementById:id=>{if(id==='mix')return null;if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',scrollIntoView(){}});return nodes.get(id)},addEventListener(){}};
 const window={addEventListener(){},scrollTo(){}};
 let n=0;const crypto={randomUUID:()=>('20000000-0000-4000-8000-'+String(++n).padStart(12,'0'))};
 const withoutBoot=source.replace(/\ncloudBoot\(\);/,'\n');
 const fn=new Function('localStorage','document','window','navigator','location','alert','confirm','setTimeout','clearTimeout','crypto',withoutBoot+'\nreturn ('+checks.toString()+')();');
 return fn(localStorage,document,window,{}, {protocol:'file:'},()=>{},()=>true,()=>0,()=>{},crypto);
}
if(typeof module!=='undefined'&&typeof require==='function'){
 const fs=require('node:fs'),path=require('node:path');
 run(fs.readFileSync(path.join(__dirname,'../app.js'),'utf8')).then(p=>{for(const label of p)console.log('PASS '+label);console.log(p.length+' assertions passed')}).catch(e=>{console.error(e);process.exitCode=1});
}
