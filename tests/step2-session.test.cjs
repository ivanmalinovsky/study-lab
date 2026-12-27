// Run: node tests/step2-session.test.cjs
// Invented fixtures only; local storage and the DOM are simulated.
async function checks(){
 const passed=[];
 function assert(ok,label){if(!ok)throw Error(label);passed.push(label)}
 const q=(id,kind='Original')=>({id,kind,topic:'Mock shapes',question:'Which imaginary token is '+id+'?',options:['Square','Circle'],correct:0,explanations:['Made-up rule','Other token'],memory:'Mock memory',example:'Example'});
 const a=q('a'),b=q('b'),c=q('c'),d=q('d'),e=q('e'),p=q('p','Practice'),now=Date.now();
 db={questions:[a,b,c,d,e,p],history:[],review:{},links:[]};
 home();assert($('view').innerHTML.includes('Start course test'),'New course offers Start');
 start('Practice');
 assert(session.items.length===5&&session.i===0&&session.items.every(it=>it.q.kind==='Original'),'Course contains only originals');
 const initialOrder=JSON.stringify(session.items.map(it=>[it.q.id,it.order]));
 choose(0);
 assert(session.locked&&db.history.length===1,'Answer recorded immediately');
 session=null;db=readLocal(key);home();
 assert($('view').innerHTML.includes('Continue course test'),'Continue offered after reload');
 start('Practice');
 assert(session.locked&&session.i===0&&session.items[0].selected===0&&db.history.length===1,'Reload restores answer feedback without recording twice');
 assert(JSON.stringify(session.items.map(it=>[it.q.id,it.order]))===initialOrder,'Question and option order preserved');
 next();choose(1);next();
 go('Home');
 assert(session===null&&savedCourseSession().i===2,'Leaving test preserves next question');
 const before=JSON.stringify(db.history);
 studyQuestion('p');
 assert(session.items.length===1&&session.items[0].q.id==='p','Library practice card opens');
 const beforeScore=JSON.stringify(courseStats());
 choose(1);next();choose(0);next();
 assert($('view').innerHTML.includes('PRACTICE RESULTS')&&$('view').innerHTML.includes('not counted in your course score'),'Supplementary results clearly identified');
 assert(JSON.stringify(courseStats())===beforeScore,'Practice card does not alter course score');
 assert(db.history.some(h=>h.id==='p'),'Practice answer still stored');
 retryWrong();assert(session.items[0].q.id==='p','Practice mistake can be retried');
 choose(0);next();retry();
 assert(session.items[0].q.id==='p'&&session.items[0].selected===null,'Repeat practice card works');
 go('Home');start('Practice');
 assert(session.i===2&&JSON.stringify(firstSessionItems(session).map(it=>[it.q.id,it.order]))===initialOrder,'Independent practice does not replace course checkpoint');
 assert(JSON.stringify(db.history.filter(h=>h.id!=='p'))===before,'Previous course attempts unchanged');
 while(session.i<session.items.length){choose(0);next()}
 assert(!savedCourseSession()&&db.history.filter(h=>h.id!=='p').length===6,'Finishing clears checkpoint, preserves all answers including one retry');
 session=null;db=readLocal(key);home();
 assert(!$('view').innerHTML.includes('Continue course test'),'Completed test does not reappear after reload');
 start('Practice');choose(0);next();go('Home');
 const count=db.history.length;restartCourse();
 assert(session.i===0&&db.history.length===count,'Explicit restart keeps previous history');
 go('Home');const oldKey=key,oldSaved=JSON.stringify(db.courseSession);
 await cloudActivate({id:'different-mock-owner'});assert(!savedCourseSession()&&session===null,'Another account cannot access prior checkpoint');
 key=oldKey;db=readLocal(key);cloudUser=null;cloudReady=false;
 assert(JSON.stringify(db.courseSession)===oldSaved,'Original local checkpoint survives account switch');
 db.review={a:{due:now-100},b:{due:now-10000},c:{due:now+86400000},e:{due:now-5000},p:{due:now-50000}};
 assert(dailyReviewQuestions().map(q=>q.id).join(',')==='b,e,a,d','Daily review sorts most overdue first, unscheduled last, excludes future and practice');
 start('Due');assert(session.items.map(it=>it.q.id).join(',')==='b,e,a,d','Daily review uses sorted order');
 start('Exam');assert(session.items.every(it=>it.q.kind==='Original'),'Exam remains original-only');
 assert(JSON.stringify(db.courseSession)===oldSaved,'Other modes preserve checkpoint');
 return passed;
}
async function run(source){
 const storage=new Map(),nodes=new Map(),localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const document={querySelector:()=>null,getElementById:id=>{if(id==='mix')return null;if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',scrollIntoView(){}});return nodes.get(id)},addEventListener(){}};
 const window={addEventListener(){},scrollTo(){}};
 let n=0;const crypto={randomUUID:()=>('00000000-0000-4000-8000-'+String(++n).padStart(12,'0'))};
 const withoutBoot=source.replace(/\ncloudBoot\(\);/,'\n');
 const fn=new Function('localStorage','document','window','navigator','location','alert','confirm','setTimeout','clearTimeout','crypto',withoutBoot+'\nreturn ('+checks.toString()+')();');
 return fn(localStorage,document,window,{}, {protocol:'file:'},()=>{},()=>true,()=>0,()=>{},crypto);
}
if(typeof module!=='undefined'&&typeof require==='function'){
 const fs=require('node:fs'),path=require('node:path');
 run(fs.readFileSync(path.join(__dirname,'../app.js'),'utf8')).then(p=>{for(const label of p)console.log('PASS '+label);console.log(p.length+' assertions passed')}).catch(e=>{console.error(e);process.exitCode=1});
}
