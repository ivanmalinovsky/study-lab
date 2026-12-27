// Run: node tests/step5-recall.test.cjs
// All questions and answers below are synthetic. No live database access.
async function checks(){
 const passed=[],assert=(ok,label)=>{if(!ok)throw Error(label);passed.push(label)};
 const q=(id,kind='Original')=>({id,kind,topic:'Mock shapes',question:'Which imaginary token is '+id+'?',options:['Correct token '+id,'Wrong token '+id,'Other token '+id],correct:0,explanations:['Correct reason '+id,'Wrong reason '+id,'Other reason '+id],memory:'Mock rule',example:'Mock example'});
 const a=q('a'),b=q('b'),p=q('p','Practice');
 db={questions:[a,b,p],history:[],review:{},links:[]};
 home();assert($('view').innerHTML.includes('Active Recall')&&$('view').innerHTML.includes('Mixed-up answers'),'Both focused modes discoverable from home');
 start('Active Recall');assert(session.recall&&session.items.length===2,'Dedicated recall mode uses original questions');
 assert($('view').innerHTML.includes('Show options')&&!$('view').innerHTML.includes(a.options[0])&&!$('view').innerHTML.includes(a.explanations[0]),'Before reveal only question, not choices or answers');
 choose(0);assert(db.history.length===0&&session.items[0].selected===null,'Hidden choice cannot record an answer');
 showOptions();assert($('view').innerHTML.includes(a.options[0])&&!$('view').innerHTML.includes(a.explanations[0])&&db.history.length===0,'Reveal displays choices but not feedback and does not record');
 choose(1);assert(session.locked&&db.history.length===1&&$('view').innerHTML.includes(a.explanations[1]),'Answer shows normal feedback and records once');
 next();assert(recallHidden(session)&&$('view').innerHTML.includes('Show options')&&!$('view').innerHTML.includes(b.options[0]),'Next question hides choices again');
 showOptions();choose(0);next();assert(session.items[2].repeat&&recallHidden(session),'Automatic retry also begins with recall');
 showOptions();choose(0);next();assert($('view').innerHTML.includes('50%')&&db.history.length===3,'Recall uses existing first-attempt scoring and review history');
 retry();assert(session.recall&&recallHidden(session),'Repeat session keeps recall enabled');
 go('Home');setRecallPreference(true);
 assert(readLocal(key).activeRecall===true,'Recall preference saved locally');
 start('Practice');assert(recallHidden(session),'Setting applies to new course test');
 showOptions();session=null;db=readLocal(key);start('Practice');assert(!recallHidden(session)&&session.items[0].revealed,'Course reload preserves revealed options');
 choose(0);next();session=null;db=readLocal(key);start('Practice');assert(recallHidden(session)&&session.i===1,'Course reload preserves next hidden question');
 const checkpoint=JSON.stringify(db.courseSession);
 start('Exam');assert(!session.recall&&!recallHidden(session)&&!$('view').innerHTML.includes('Show options'),'Exam unaffected by recall preference');
 assert(JSON.stringify(db.courseSession)===checkpoint,'Exam does not replace recall course checkpoint');
 go('Home');studyQuestion('p');assert(recallHidden(session),'Recall setting applies to practice cards');
 showOptions();choose(0);next();assert($('view').innerHTML.includes('PRACTICE RESULTS'),'Practice recall still excluded from course score');
 setRecallPreference(false);studyQuestion('p');assert(!recallHidden(session)&&$('view').innerHTML.includes(p.options[0]),'Disabling preference restores normal question mode');
 const hist=(id,selected,ok=false,extra={})=>({id,selected,ok,time:Date.now(),attemptId:newAttemptId(),...extra});
 const a1=hist('a',1),a2=hist('a',1),a3=hist('a',2),a4=hist('a',2),a5=hist('a',2),b1=hist('b',1),p1=hist('p',1),p2=hist('p',1);
 db.history=[a1,a2,a3,a4,a5,b1,p1,p2,a1,hist('b',0,true,{guessed:true}),hist('a',0),hist('a',99),hist('a',null),hist('missing',1),hist('a',1,true)];
 const before=JSON.stringify(db.history),review=JSON.stringify(db.review);
 const entries=mixedUpEntries();
 assert(entries.length===3&&entries[0].q.id==='a'&&entries[0].selected===2&&entries[0].count===3,'Repeated choices grouped by question and canonical index, highest count first');
 assert(entries.some(e=>e.q.id==='a'&&e.selected===1&&e.count===2),'Duplicate attempt ID counted once; two different distractors tracked separately');
 assert(entries.some(e=>e.q.id==='p'&&e.count===2)&&!entries.some(e=>e.q.id==='b'),'Practice included, singleton mistakes and guesses excluded');
 assert(mixedUpEntries([a,b,p],[hist('a',1),hist('b',1)]).length===0,'Wrong choices on different questions never combined');
 go('Mixed');const view=$('view').innerHTML;
 assert(view.includes('Frequently confused')&&view.includes('Correct answer')&&view.includes(a.explanations[1])&&view.includes(a.explanations[0]),'Comparison shows both answers and both explanations');
 assert(view.includes('Course questions')&&view.includes('Practice cards')&&view.includes('2 wrong selections'),'Course and practice comparisons separated with counts');
 assert(view.includes('Study Question')&&view.includes('edited or reordered'),'Direct study action and historical index limitation visible');
 assert(JSON.stringify(db.history)===before&&JSON.stringify(db.review)===review,'Analysis never changes attempts or review progress');
 mistakes();assert($('view').innerHTML.includes('Mixed-up answers · 3'),'Mixed-up link also visible in mistake bank');
 const htmlq={...a,question:'<unsafe>',options:['<correct>','<wrong>','Other'],explanations:['<good reason>','<bad reason>','Other']};
 db.questions=[htmlq];db.history=[hist('a',1),hist('a',1)];mixedUpPage();
 assert($('view').innerHTML.includes('&lt;wrong&gt;')&&$('view').innerHTML.includes('&lt;good reason&gt;')&&!$('view').innerHTML.includes('<unsafe>'),'Question and explanation text is escaped');
 db.history=[];mixedUpPage();assert($('view').innerHTML.includes('No repeated wrong choices yet'),'Empty state explains threshold');
 return passed
}
async function run(source){
 const storage=new Map(),nodes=new Map(),localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const document={querySelector:()=>null,getElementById:id=>{if(id==='mix')return null;if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',scrollIntoView(){}});return nodes.get(id)},addEventListener(){}};
 const window={addEventListener(){},scrollTo(){}};
 let n=0;const crypto={randomUUID:()=>('50000000-0000-4000-8000-'+String(++n).padStart(12,'0'))};
 const fn=new Function('localStorage','document','window','navigator','location','alert','confirm','setTimeout','clearTimeout','crypto',source.replace(/\ncloudBoot\(\);/,'\n')+'\nreturn ('+checks.toString()+')();');
 return fn(localStorage,document,window,{}, {protocol:'file:'},()=>{},()=>true,()=>0,()=>{},crypto);
}
if(typeof module!=='undefined'&&typeof require==='function'){
 const fs=require('node:fs'),path=require('node:path');
 run(fs.readFileSync(path.join(__dirname,'../app.js'),'utf8')).then(p=>{for(const label of p)console.log('PASS '+label);console.log(p.length+' assertions passed')}).catch(e=>{console.error(e);process.exitCode=1});
}
