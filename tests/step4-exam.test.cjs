// Run: node tests/step4-exam.test.cjs
// Synthetic fixtures, simulated browser and controllable clock; no live data.
async function checks(){
 const passed=[];
 const assert=(ok,label)=>{if(!ok)throw Error(label);passed.push(label)};
 const q=(id,kind='Original')=>({id,kind,topic:'Mock tokens',question:'Which pretend token is '+id+'?',options:['Square','Circle'],correct:0,explanations:['Invented rule','Other token'],memory:'Mock memory',example:'Sample'});
 const originals=Array.from({length:170},(_,i)=>q('q'+i)),supplement=q('extra','Practice');
 db={questions:[...originals,supplement],history:[],review:{},links:[]};
 const historical={id:'q0',selected:0,ok:true,time:Date.now()-86400000,attemptId:newAttemptId()};
 db.history.push(historical);
 start('Practice');choose(0);next();go('Home');const course=JSON.stringify(db.courseSession);
 start('Exam');
 assert(session.items.length===150&&new Set(session.items.map(it=>it.q.id)).size===150,'Samples 150 distinct original questions');
 assert(session.items.every(it=>it.q.kind==='Original'),'Supplementary cards excluded');
 assert(session.items.map(it=>it.q.id).join(',')!==originals.slice(0,150).map(q=>q.id).join(','),'Question order is randomized');
 assert(session.deadline-session.startedAt===195*60000&&formatExamTime(session.deadline-Date.now())==='03:15:00','195-minute absolute deadline');
 assert($('view').innerHTML.includes('class="exam-screen"')&&$('view').innerHTML.includes('class="exam-head"')&&$('view').innerHTML.includes('class="exam-footer"'),'Active exam uses dedicated focused layout');
 assert($('view').innerHTML.includes('aria-label="Time remaining"')&&$('view').innerHTML.includes('aria-label="Exam answers completed"'),'Compact timer and progress retain accessible labels');
 assert($('view').innerHTML.includes('class="exam-navigator"')&&$('view').innerHTML.includes('aria-current="step"')&&$('view').innerHTML.includes('onclick="requestExamFinish()"'),'Navigator, current question and submit remain available');
 assert(!$('view').innerHTML.includes('class="chip')&&!$('view').innerHTML.includes('Timer continues when you leave.'),'Redundant chips and large timer explanation removed');
 const started=session.startedAt,deadline=session.deadline,order=JSON.stringify(session.items.map(it=>[it.q.id,it.order,it.attemptId]));
 const baseline=JSON.stringify(db.history);
 choose(0);
 assert($('view').innerHTML.includes('1/150 answered')&&!$('view').innerHTML.includes('Why each answer?')&&!$('view').innerHTML.includes('I guessed'),'No feedback or guess control during exam');
 assert(JSON.stringify(db.history)===baseline,'Unsubmitted answers do not affect study history');
 assert(readLocal(key).examSession.items[0].selected===0,'Selection persisted without pressing Next');
 assert($('view').innerHTML.includes('class="exam-option selected"')&&$('view').innerHTML.includes('aria-pressed="true"')&&!$('view').innerHTML.includes('class="option good"'),'Selection is visible and accessible without revealing correctness');
 choose(1);assert(readLocal(key).examSession.items[0].selected===1,'Edited answer replaces selection in checkpoint');
 submit();assert(session.i===1,'Next moves to following question');
 submit();assert(session.i===2&&session.items[1].selected===null,'Unanswered question can be skipped');
 examMove(0);choose(0);examMove(4);choose(0);
 assert(readLocal(key).examSession.i===4,'Navigator position saved');
 clock.advance(120000);
 stopExamTimer();session=null;db=readLocal(key);home();
 assert($('view').innerHTML.includes('Continue exam'),'Home offers Continue exam after reload');
 start('Exam');
 assert(session.i===4&&session.items[0].selected===0&&session.items[4].selected===0&&session.items[1].selected===null,'Resume restores answers, skips and position');
 assert(session.startedAt===started&&session.deadline===deadline&&formatExamTime(deadline-Date.now())==='03:13:00','Closing tab does not pause or reset timer');
 assert(JSON.stringify(session.items.map(it=>[it.q.id,it.order,it.attemptId]))===order,'Resume preserves questions, choice order and stable attempt IDs');
 assert(JSON.stringify(db.courseSession)===course,'Exam checkpoint independent of course checkpoint');
 go('Home');assert(session===null&&examTimer===null,'Leaving exam stops UI timer only');
 assert(!$('view').innerHTML.includes('class="exam-screen"'),'Exit restores ordinary application layout');
 clock.advance(60000);start('Exam');assert(formatExamTime(session.deadline-Date.now())==='03:12:00','Leaving exam continues absolute countdown');
 // Exact 70% boundary with 105 correct, 44 wrong and one unanswered.
 for(let i=0;i<149;i++){examMove(i);choose(i<105?0:1)}
 const originalAttempts=db.history.length;
 requestExamFinish();
 assert(session.finishedAt===Date.now()&&session.recorded&&session.timedOut===false,'Manual submission finalizes once');
 assert($('view').innerHTML.includes('<h2>PASS</h2>')&&$('view').innerHTML.includes('70.0%'),'105 of 150 is exactly a pass');
 assert(!$('view').innerHTML.includes('class="exam-screen"'),'Exam results restore ordinary application layout');
 assert($('view').innerHTML.includes('105 correct · 44 incorrect · 1 unanswered · 150 total'),'Unanswered counted against score and reported separately');
 assert(db.history.length===originalAttempts+149&&db.history.every(h=>Number.isInteger(h.selected)),'Only actually selected answers enter history');
 const complete=JSON.stringify(db.history);
 finishExam();assert(JSON.stringify(db.history)===complete,'Repeated finalization cannot duplicate attempts');
 stopExamTimer();session=null;db=readLocal(key);home();
 assert($('view').innerHTML.includes('View exam results'),'Completed exam results available after reload');
 start('Exam');assert($('view').innerHTML.includes('EXAM RESULTS')&&JSON.stringify(db.history)===complete,'Reopening results does not duplicate history');
 newExam();
 assert(session.items.length===150&&session.finishedAt==null&&session.deadline===Date.now()+EXAM_DURATION,'New exam gets fresh timer');
 assert(JSON.stringify(db.history)===complete,'New exam preserves previous answer history');
 assert(session.items.every(it=>!db.history.some(h=>h.attemptId===it.attemptId)),'New exam uses fresh attempt IDs');
 // Timeout on re-opening a closed tab.
 choose(0);const expiry=session.deadline,attempt=session.items[0].attemptId;
 go('Home');clock.advance(EXAM_DURATION+5000);db=readLocal(key);start('Exam');
 assert(session.finishedAt===expiry&&session.timedOut,'Expired saved exam auto-submits at original deadline');
 assert($('view').innerHTML.includes('<h2>FAIL</h2>')&&$('view').innerHTML.includes('149 unanswered')&&$('view').innerHTML.includes('Time expired'),'Timeout scores all unanswered as incorrect');
 assert(db.history.filter(h=>h.attemptId===attempt).length===1&&db.history.length===originalAttempts+150,'Timeout records answered items only, once');
 const afterTimeout=JSON.stringify(db.history);choose(1);assert(JSON.stringify(db.history)===afterTimeout,'No selection accepted after submission');
 // Small bank: all questions, true threshold even when rounded display could mislead.
 db={questions:[...originals.slice(0,9),supplement],history:[],review:{},links:[]};session=null;start('Exam');
 assert(session.items.length===9&&session.items.every(it=>it.q.kind==='Original'),'Fewer than 150 uses all originals');
 assert(session.deadline-session.startedAt===EXAM_DURATION,'Small bank still gets 195 minutes');
 for(let i=0;i<6;i++){examMove(i);choose(0)}
 requestExamFinish();assert($('view').innerHTML.includes('<h2>FAIL</h2>')&&$('view').innerHTML.includes('7 correct required'),'6 of 9 fails; seven correct required');
 newExam();for(let i=0;i<7;i++){examMove(i);choose(0)}requestExamFinish();
 assert($('view').innerHTML.includes('<h2>PASS</h2>'),'7 of 9 passes');
 // Time expiration while active, including a click arriving after the deadline.
 newExam();choose(0);clock.advance(EXAM_DURATION);tickExam();
 assert(session.timedOut&&session.finishedAt===session.deadline&&examTimer===null,'Active timer expires and stops automatically');
 newExam();clock.advance(EXAM_DURATION+1000);choose(0);
 assert(session.timedOut&&session.items.every(it=>it.selected===null),'Answer clicked after deadline rejected');
 // Account isolation.
 newExam();choose(0);const ownKey=key,saved=JSON.stringify(db.examSession);
 await cloudActivate({id:'another-synthetic-user'});
 assert(session===null&&savedExamSession()===null,'Other account cannot access private exam');
 key=ownKey;db=readLocal(key);cloudUser=null;cloudReady=false;
 assert(JSON.stringify(db.examSession)===saved,'Original account retains its exam checkpoint');
 assert(db.history.every(h=>Number.isInteger(h.selected)),'No invalid null attempts created');
 return passed
}
async function run(source){
 const storage=new Map(),nodes=new Map(),localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const document={querySelector:()=>null,getElementById:id=>{if(id==='mix')return null;if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',scrollIntoView(){}});return nodes.get(id)},addEventListener(){}};
 const window={addEventListener(){},scrollTo(){}};
 let n=0;const crypto={randomUUID:()=>('30000000-0000-4000-8000-'+String(++n).padStart(12,'0'))};
 let now=new Date(2026,11,27,10).getTime();const clock={advance:ms=>{now+=ms}};
 class FakeDate extends Date{constructor(...a){super(...(a.length?a:[now]))}static now(){return now}}
 const withoutBoot=source.replace(/\ncloudBoot\(\);/,'\n');
 const fn=new Function('localStorage','document','window','navigator','location','alert','confirm','setTimeout','clearTimeout','crypto','Date','clock',withoutBoot+'\nreturn ('+checks.toString()+')();');
 return fn(localStorage,document,window,{}, {protocol:'file:'},()=>{},()=>true,()=>1,()=>{},crypto,FakeDate,clock);
}
if(typeof module!=='undefined'&&typeof require==='function'){
 const fs=require('node:fs'),path=require('node:path');
 run(fs.readFileSync(path.join(__dirname,'../app.js'),'utf8')).then(p=>{for(const label of p)console.log('PASS '+label);console.log(p.length+' assertions passed')}).catch(e=>{console.error(e);process.exitCode=1});
}
