
const APP_VERSION='4.3.4';
const EXAM_LIMIT=150, EXAM_DURATION=195*60000, EXAM_PASS=0.7;
const seed=[];

const guestKey='insuranceTrainer.v1';let key=guestKey;let db;try{db=JSON.parse(localStorage.getItem(key))}catch(e){}if(!db||!Array.isArray(db.questions))db={questions:seed,history:[],review:{}};db.history??=[];db.review??={};db.links??=[];let session=null,page='Home';const $=id=>document.getElementById(id);const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={home:'<path d="m3 10 9-7 9 7v10H3zM9 20v-7h6v7"/>',book:'<path d="M12 5v15M3 4h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5v15h-5a4 4 0 0 0-4 2 4 4 0 0 0-4-2H3z"/>',plus:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',backup:'<path d="M4 7h16v14H4zM3 3h18v4H3zM9 12h6"/>',exam:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v4H9zM9 11h6M9 15h6"/>',retry:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',arrow:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m6 9 6 6 6-6"/>',check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',x:'<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',chart:'<path d="M4 20V4M4 20h16M8 16l4-6 4 3 4-7"/>'};const icon=n=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[n]||''}</svg>`;
function save(){try{localStorage.setItem(key,JSON.stringify(db));cloudQueue();return true}catch(e){alert('Local storage unavailable. Export your backup before closing.');return false}}function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}function latest(id){return db.history.filter(h=>h.id===id).at(-1)}function due(q){return !db.review[q.id]||db.review[q.id].due<=Date.now()}function stats(){return {total:db.questions.length,attempts:db.history.length,correct:db.history.filter(h=>h.ok).length,wrong:db.questions.filter(needsMistakeReview).length,due:db.questions.filter(due).length}}function setPage(p){page=p;$('nav').innerHTML=[['Home','home','Study'],['Mistakes','retry','Mistakes'],['Bank','book','Library'],['Backup','backup','Backup']].map(([n,i,l])=>`<button class="${p===n?'active':''}" onclick="go('${n}')" ${p===n?'aria-current="page"':''}>${icon(i)}<span>${l}</span></button>`).join('')}function go(p){if(session&&session.i<session.items.length&&!(session.mode==='Exam'&&session.finishedAt!=null)&&!confirm(session.mode==='Practice'?'Pause this course test? You can continue where you left off.':session.mode==='Exam'?'Leave this exam? Answers are saved, but the timer keeps running.':'Leave this session? Completed answers are saved.'))return;stopExamTimer();session=null;({Home:home,Mistakes:mistakes,Bank:bank,Visual:visualLibraryPage,New:newQuestions,Mixed:mixedUpPage,Add:()=>edit(),Backup:backup,Cloud:cloudPage}[p])();window.scrollTo(0,0)}
function courseQuestions(){return db.questions.filter(q=>q.kind==='Original')}
function needsMistakeReview(q){return (db.review[q.id]?.stage??0)<3&&db.history.some(h=>h.id===q.id&&(!h.ok||h.guessed===true))}
function pendingCourse(){return courseQuestions().filter(needsMistakeReview)}
function courseStats(){let ids=new Set(courseQuestions().map(q=>q.id)),h=db.history.filter(x=>ids.has(x.id));return {total:ids.size,answered:courseQuestions().filter(q=>latest(q.id)).length,attempts:h.length,correct:h.filter(x=>x.ok).length,wrong:pendingCourse().length}}
const linksByCourseId={'1':['46'],'2':['47','45'],'3':['33','28'],'4':['35','48'],'5':['48','35'],'6':['29','30'],'7':['27','33'],'8':['34'],'9':['49','44'],'10':['45','47'],'11':['50','39'],'12':['49','44'],'13':['42','51'],'14':['31','32'],'15':['35','48'],'16':['49','44','40'],'17':['45','47'],'18':['48','43'],'19':['27','28','33'],'20':['47','45'],'21':['36','52'],'22':['49','44'],'23':['36','52'],'24':['47','45'],'25':['49','44'],'26':['51','42']};
function home(){setPage('Home');let s=courseStats(),saved=savedCourseSession(),examSaved=savedExamSession();let dueCount=courseQuestions().filter(q=>latest(q.id)&&due(q)).length;$('view').innerHTML=`<section class="hero"><div><div class="eyebrow">YOUR OFFICIAL COURSE QUESTIONS</div><h1>Learn it.<br>Own it.</h1><p>Tap an answer to see the result and explanation immediately. Use Exam mode for a test without hints.</p><button class="primary" onclick="${s.total?'start(\'Practice\')':'go(\'Backup\')'}">${s.total?(saved?'Continue course test':'Start course test'):'Import course questions'} ${icon('arrow')}</button>${saved?`<p>Question ${saved.i+1} of ${saved.items.length} · ${firstSessionItems(saved).filter(it=>it.selected!==null).length} / ${firstSessionItems(saved).length} first answers</p><button onclick="restartCourse()">Start new course test</button>`:''}</div><div class="hero-art" aria-hidden="true"><svg viewBox="0 0 200 180" fill="none"><rect x="40" y="15" width="130" height="150" rx="22" transform="rotate(9 40 15)" fill="#bca9ff"/><rect x="25" y="20" width="130" height="150" rx="22" fill="#fff"/><path d="M48 52h75M48 69h45" stroke="#b8a9e4" stroke-width="7" stroke-linecap="round"/><rect x="48" y="89" width="85" height="25" rx="9" fill="#e7e0ff"/><path d="m60 101 6 6 11-13" stroke="#6846e9" stroke-width="4" stroke-linecap="round"/><rect x="48" y="124" width="85" height="25" rx="9" fill="#ddf6e9"/></svg></div></section>
${!s.total?`<div class="panel import-callout"><h3>Your course isn't imported yet</h3><p>Import your personal course JSON once on this device to unlock the mandatory test. Your original course stays private.</p><button class="primary wide" onclick="go('Backup')">Import original questions</button></div>`:''}
<div class="stats">${[['book','Course questions',s.total],['target','Course accuracy',s.attempts?Math.round(100*s.correct/s.attempts)+'%':'—'],['check','Covered',s.answered+'/'+s.total]].map(([i,a,b])=>`<div class="stat"><div class="stat-icon">${icon(i)}</div><strong>${b}</strong><small>${a}</small></div>`).join('')}</div>
<div class="panel">
<h2>New Questions</h2>
<p class="muted">Find recently added questions and unanswered course questions.</p>
<button onclick="go('New')">Open New Questions ${icon('arrow')}</button>
</div>
<div class="panel visual-library-home"><div class="eyebrow">VISUAL STUDY</div><h2>Visual Learning</h2><p class="muted">Explore diagrams and interactive calculators without changing your course progress.</p><button onclick="go('Visual')">Open Visual Learning ${icon('arrow')}</button></div>
<div class="sectionhead"><h2>Learn from mistakes</h2><small>${db.questions.filter(needsMistakeReview).length} to fix</small></div><div class="modegrid">
<button class="mode" onclick="go('Mistakes')"><span class="tileicon">${icon('retry')}</span><span><strong>My mistakes</strong><small>${db.questions.filter(needsMistakeReview).length} questions to master</small></span><span class="arrow">${icon('arrow')}</span></button>
<button class="mode" onclick="start('Due')"><span class="tileicon">${icon('clock')}</span><span><strong>Daily review</strong><small>${dueCount} course questions due</small></span><span class="arrow">${icon('arrow')}</span></button>
<button class="mode" onclick="start('Exam')"><span class="tileicon">${icon('exam')}</span><span><strong>${examSaved?(examSaved.finishedAt||Date.now()>=examSaved.deadline?'View exam results':'Continue exam'):'Exam mode'}</strong><small>${examSaved?`${examSaved.items.filter(it=>it.selected!==null).length}/${examSaved.items.length} answered · ${examSaved.finishedAt||Date.now()>=examSaved.deadline?'Complete':formatExamTime(examSaved.deadline-Date.now())+' remaining'}`:'150 questions max · 195 minutes · 70% to pass'}</small></span><span class="arrow">${icon('arrow')}</span></button></div>
<div class="sectionhead"><h2>Focused practice</h2></div><div class="modegrid"><button class="mode" onclick="start('Active Recall')"><span class="tileicon">${icon('bolt')}</span><span><strong>Active Recall</strong><small>Recall first, then reveal choices</small></span><span class="arrow">${icon('arrow')}</span></button><button class="mode" onclick="go('Mixed')"><span class="tileicon">${icon('retry')}</span><span><strong>Mixed-up answers</strong><small>${mixedUpEntries().length} repeated wrong choices</small></span><span class="arrow">${icon('arrow')}</span></button></div>
<details class="panel filters"><summary>Answer settings ${icon('down')}</summary><label><input type="checkbox" id="mix" checked> Shuffle answer choices</label><label><input type="checkbox" id="recall-setting" ${db.activeRecall===true?'checked':''} onchange="setRecallPreference(this.checked)"> Recall before showing choices (new study sessions)</label><p class="muted">Start course test shows explanations after every answer. Exam mode shows them at the end. The course test uses all original questions. Exam mode randomly selects up to 150 originals. Extra questions never count toward your course score.</p></details>
<div class="panel"><h2>Review settings</h2><label>Optional exam date <input type="date" id="review-exam-date" value="${esc(db.examDate||'')}"></label><div class="row"><button onclick="setExamDate($('review-exam-date').value)">Save exam date</button><button onclick="setExamDate('')">Clear</button></div><p class="muted">Study days start at 4:00 AM. Exam date is stored on this device. Reviews beyond the exam are distributed before it.</p></div><div class="sectionhead"><h2>Course progress</h2><small>By topic</small></div><div class="panel">${[...new Set(courseQuestions().map(q=>q.topic))].sort().map(t=>{let qs=courseQuestions().filter(q=>q.topic===t),done=qs.filter(q=>latest(q.id)?.ok===true).length,pct=Math.round(100*done/qs.length);return `<div class="topicrow"><div>${esc(t)}<span class="sub">${done} / ${qs.length} currently correct</span></div><div class="track"><i style="width:${pct}%"></i></div><b>${pct}%</b></div>`}).join('')||'<p class="muted">Import your course to get started.</p>'}</div>
<div class="note">${offlineOwner?'Offline account cache. Answers stay on this device until online verification and sync.':cloudUser?'Cloud account connected. Sync status: '+esc(cloudStatus):'Progress is local until you sign in.'}</div>`}
// Course checkpoints belong to the current local account (or guest) only.
function savedCourseSession(){
 const s=db.courseSession;
 if(!s||s.mode!=='Practice'||!Array.isArray(s.items)||!s.items.length||!Number.isInteger(s.i)||s.i<0||s.i>=s.items.length||typeof s.locked!=='boolean')return null;
 const ids=new Set(courseQuestions().map(q=>q.id)),seen=new Set();
 for(let i=0;i<s.items.length;i++){
  const it=s.items[i],q=it?.q;
  if(!valid(q)||q.kind!=='Original'||!ids.has(q.id)||((it.repeat===true)!==seen.has(q.id))||!Array.isArray(it.order)||it.order.length!==q.options.length||new Set(it.order).size!==q.options.length||it.order.some(x=>!Number.isInteger(x)||x<0||x>=q.options.length))return null;
  seen.add(q.id);
  const answered=i<s.i||(i===s.i&&s.locked);
  if(answered?(!Number.isInteger(it.selected)||it.selected<0||it.selected>=q.options.length):it.selected!==null)return null;
 }
 return s;
}
function rememberCourseSession(){
 if(session?.mode!=='Practice')return;
 db.courseSession=session.i<session.items.length?JSON.parse(JSON.stringify(session)):null;
}
function saveCourseCheckpoint(){
 if(session?.mode!=='Practice')return true;
 rememberCourseSession();
 try{persistCloudLocal();return true}catch(e){alert('Course position could not be saved. Export a backup before closing.');return false}
}
function resumeCourse(){
 const saved=savedCourseSession();if(!saved)return false;
 session=JSON.parse(JSON.stringify(saved));setPage('Home');render();window.scrollTo(0,0);return true;
}
function restartCourse(){
 if(savedCourseSession()&&!confirm('Start a new course test from question 1? Your previous answers and review history will remain saved.'))return;
 runSession(courseQuestions(),'Practice');
}
// The active exam and its result are private, account-scoped local checkpoints.
// Answers are saved on selection; only final submissions enter study history.
let examTimer=null;
function savedExamSession(){
 const s=db.examSession;
 if(!s||s.mode!=='Exam'||!Array.isArray(s.items)||!s.items.length||s.items.length>EXAM_LIMIT||!Number.isInteger(s.i)||s.i<0||s.i>=s.items.length||!Number.isFinite(s.startedAt)||s.deadline!==s.startedAt+EXAM_DURATION)return null;
 const seen=new Set(),attempts=new Set();
 for(const it of s.items){
  const q=it?.q;
  if(!valid(q)||q.kind!=='Original'||typeof q.id!=='string'||seen.has(q.id)||typeof it.attemptId!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(it.attemptId)||attempts.has(it.attemptId)||!Array.isArray(it.order)||it.order.length!==q.options.length||new Set(it.order).size!==q.options.length||it.order.some(x=>!Number.isInteger(x)||x<0||x>=q.options.length))return null;
  if(it.selected!==null&&(!Number.isInteger(it.selected)||it.selected<0||it.selected>=q.options.length))return null;
  seen.add(q.id);attempts.add(it.attemptId)
 }
 if(s.locked!==false||s.finishedAt!=null&&(!Number.isFinite(s.finishedAt)||s.finishedAt<s.startedAt||s.finishedAt>s.deadline))return null;
 return s
}
function saveExamCheckpoint(){
 if(session?.mode!=='Exam')return true;
 db.examSession=JSON.parse(JSON.stringify(session));
 try{persistCloudLocal();return true}catch(e){alert('Exam progress could not be saved. Export a backup before closing.');return false}
}
function formatExamTime(ms){
 const sec=Math.max(0,Math.ceil(ms/1000)),pad=n=>String(n).padStart(2,'0');
 return pad(Math.floor(sec/3600))+':'+pad(Math.floor(sec/60)%60)+':'+pad(sec%60)
}
function stopExamTimer(){if(examTimer!==null){clearTimeout(examTimer);examTimer=null}}
function examExpired(s=session,now=Date.now()){return s?.mode==='Exam'&&now>=s.deadline}
function tickExam(){
 stopExamTimer();const s=session;
 if(s?.mode!=='Exam'||s.finishedAt!=null)return;
 if(examExpired(s)){finishExam(true);return}
 const clock=$('exam-clock');if(clock)clock.textContent=formatExamTime(s.deadline-Date.now());
 examTimer=setTimeout(tickExam,Math.min(1000,Math.max(1,s.deadline-Date.now())))
}
function resumeExam(){
 const saved=savedExamSession();if(!saved)return false;
 stopExamTimer();session=JSON.parse(JSON.stringify(saved));setPage('Home');
 if(session.finishedAt!=null||examExpired())finishExam(examExpired());else render();
 window.scrollTo(0,0);return true
}
function newExam(){
 const saved=savedExamSession();
 if(saved&&saved.finishedAt==null){resumeExam();return}
 if(saved&&!confirm('Start a new exam? Previous exam answers remain in your history.'))return;
 runSession(courseQuestions(),'Exam')
}
function examMove(index){
 const s=session;if(s?.mode!=='Exam'||s.finishedAt!=null)return;
 if(examExpired(s)){finishExam(true);return}
 if(!Number.isInteger(index)||index<0||index>=s.items.length)return;
 s.i=index;saveExamCheckpoint();render();window.scrollTo(0,0)
}
function requestExamFinish(){
 const s=session;if(s?.mode!=='Exam'||s.finishedAt!=null)return;
 if(examExpired(s)){finishExam(true);return}
 const missing=s.items.filter(it=>it.selected===null).length;
 if(confirm(missing?'Submit exam with '+missing+' unanswered questions? They count as incorrect.':'Submit exam and see your results?'))finishExam(examExpired(s))
}
function finishExam(timedOut=false){
 const s=session;if(s?.mode!=='Exam')return;
 stopExamTimer();
 // Stable per-item attempt IDs make finalization idempotent after a reload.
 // Unanswered items count against exam score but never become fictional answers.
 if(s.finishedAt==null){s.finishedAt=Math.max(s.startedAt,Math.min(Date.now(),s.deadline));s.timedOut=timedOut||examExpired(s)}
 const known=new Set(db.history.map(h=>h.attemptId));
 for(const it of s.items)if(it.selected!==null&&!known.has(it.attemptId)){
  db.history.push({id:it.q.id,ok:it.selected===it.q.correct,selected:it.selected,time:s.finishedAt,attemptId:it.attemptId});
  known.add(it.attemptId)
 }
 db.review=rebuildReview(db.history,db.review,db.examDate);
 s.recorded=true;db.examSession=JSON.parse(JSON.stringify(s));const saved=save();
 s.feedbackSaveError=!saved;finish()
}
function setRecallPreference(enabled){
 db.activeRecall=enabled===true;
 try{persistCloudLocal()}catch(e){alert('Could not save your recall preference.')}
}
function recallHidden(s){
 return s?.mode!=='Exam'&&s?.recall===true&&!s.locked&&s.items[s.i]?.revealed!==true
}
function showOptions(){
 const s=session;
 if(!s||!recallHidden(s)||!s.items[s.i])return;
 s.items[s.i].revealed=true;
 saveCourseCheckpoint();render();
}
function mixedUpEntries(questions=db.questions,history=db.history){
 const byId=new Map(questions.map(q=>[q.id,q])),counts=new Map(),seen=new Set();
 for(const h of history){
  if(h.ok!==false||!Number.isInteger(h.selected))continue;
  const q=byId.get(h.id);
  if(!q||h.selected<0||h.selected>=q.options.length||h.selected===q.correct)continue;
  if(h.attemptId){if(seen.has(h.attemptId))continue;seen.add(h.attemptId)}
  if(!counts.has(q.id))counts.set(q.id,new Map());
  const byOption=counts.get(q.id);byOption.set(h.selected,(byOption.get(h.selected)||0)+1)
 }
 const entries=[];
 for(const [id,byOption] of counts)for(const [selected,count] of byOption)if(count>=2)entries.push({q:byId.get(id),selected,count});
 return entries.sort((a,b)=>b.count-a.count||String(a.q.id).localeCompare(String(b.q.id))||a.selected-b.selected)
}
function firstSessionItems(s){return s.items.filter(it=>it.repeat!==true)}
function isPracticeCardSession(s){return s?.items.length>0&&s.items.every(it=>it.q.kind==='Practice')}
function runSession(list,mode){
 // Only the explicitly selected Library card may be a supplementary question.
 // Course, Exam, Mistakes and Daily review keep their original-only scope.
 list=list.filter(q=>q.kind==='Original'||(['Study Question','Practice mistakes'].includes(mode)&&q.kind==='Practice'));
 if(!list.length){alert('No questions available for this session. Import the course or complete a test first.');return}
 stopExamTimer();if(mode==='Exam')list=shuffle([...new Map(list.map(q=>[q.id,q])).values()]).slice(0,EXAM_LIMIT);
 let mix=$('mix')?.checked??true;
 session={mode,recall:mode!=='Exam'&&(mode==='Active Recall'||db.activeRecall===true),i:0,items:list.map(q=>({q,order:mix?shuffle(q.options.map((_,i)=>i)):q.options.map((_,i)=>i),selected:null})),locked:false,recorded:false};
 if(mode==='Exam'){session.startedAt=Date.now();session.deadline=session.startedAt+EXAM_DURATION;for(const it of session.items)it.attemptId=newAttemptId();saveExamCheckpoint()}
 saveCourseCheckpoint();setPage(['Mistakes','Practice mistakes'].includes(mode)?'Mistakes':'Home');render();window.scrollTo(0,0)
}
function dailyReviewQuestions(){
 const date=q=>Number.isFinite(db.review[q.id]?.due)?db.review[q.id].due:Infinity;
 return courseQuestions().filter(q=>latest(q.id)&&due(q)).sort((a,b)=>date(a)-date(b)||a.id.localeCompare(b.id));
}
function start(mode){if(mode==='Practice'&&resumeCourse())return;if(mode==='Exam'&&resumeExam())return;let qs=courseQuestions();if(mode==='Mistakes')qs=pendingCourse();if(mode==='Practice mistakes')qs=db.questions.filter(q=>q.kind==='Practice'&&needsMistakeReview(q));if(mode==='Due')qs=dailyReviewQuestions();if(mode==='Negative')qs=qs.filter(q=>/\b(EXCEPT|NOT|FALSE)\b/i.test(q.question));if(!qs.length&&['Exam','Practice'].includes(mode)){backup();return}runSession(qs,mode)}
function reviewLevel(q){const stage=db.review[q.id]?.stage??0;return 'Level '+stage+'/3'+(stage===3?' · Learned':'')}
function reviewDueLabel(q){const time=db.review[q.id]?.due;if(!Number.isFinite(time))return 'Not scheduled';return (time<=Date.now()?'Due · ':'Next review · ')+new Date(time).toLocaleString(undefined,{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})}
function mistakes(){setPage('Mistakes');let qs=db.questions.filter(needsMistakeReview),past=db.questions.filter(q=>db.history.some(h=>h.id===q.id&&(!h.ok||h.guessed===true))&&!needsMistakeReview(q));const original=qs.filter(q=>q.kind==='Original'),practice=qs.filter(q=>q.kind==='Practice');const lastMiss=q=>db.history.filter(h=>h.id===q.id&&(!h.ok||h.guessed===true)).at(-1)?.selected;$('view').innerHTML=`<div class="panel"><div class="eyebrow">PERSONAL ERROR BANK</div><h2>My mistakes</h2><button class="wide" onclick="go('Mixed')">Mixed-up answers · ${mixedUpEntries().length} ${icon('arrow')}</button><p>${qs.length} questions missed or guessed, not yet at level 3. They remain here until learned.</p><div class="row"><button class="primary" ${original.length?'':'disabled'} onclick="start('Mistakes')">Retake course mistakes (${original.length})</button><button ${practice.length?'':'disabled'} onclick="start('Practice mistakes')">Retake practice mistakes (${practice.length})</button></div></div><div class="panel resultlist"><h2>Needs review</h2>${qs.map(q=>reviewItem(q,lastMiss(q))).join('')||'<p class="muted">No unresolved mistakes.</p>'}</div>${past.length?`<div class="panel resultlist"><h2>Learned mistakes · ${past.length}</h2>${past.map(q=>reviewItem(q,lastMiss(q))).join('')}</div>`:''}`;window.scrollTo(0,0)}
function mixedUpPage(){
 setPage('Mistakes');const entries=mixedUpEntries();
 const card=e=>{const q=e.q,id=esc(JSON.stringify(q.id));return `<article class="mixed-card"><div class="mixed-card-meta"><span>${esc(q.topic)} · ${esc(q.kind)}</span><strong>${e.count} wrong selections</strong></div><h3>${esc(q.question)}</h3><div class="mixed-comparison"><div class="mixed-answer mixed-wrong"><small>Frequently confused</small><strong>${esc(q.options[e.selected])}</strong><p>${esc(q.explanations[e.selected])}</p></div><div class="mixed-answer mixed-right"><small>Correct answer</small><strong>${esc(q.options[q.correct])}</strong><p>${esc(q.explanations[q.correct])}</p></div></div><button class="wide" onclick="studyQuestion(${id})">Study Question ${icon('arrow')}</button></article>`};
 const section=(kind,label)=>{const items=entries.filter(e=>e.q.kind===kind);return items.length?`<div class="sectionhead"><h2>${label}</h2><small>${items.length} pairs</small></div>${items.map(card).join('')}`:''};
 $('view').innerHTML=`<div class="panel"><div class="eyebrow">TARGETED REVIEW</div><h2>Mixed-up answers</h2><p>Compare choices you selected incorrectly at least twice with the correct answer. Counts use your saved answer history, not shuffled answer letters.</p><p class="muted">Older attempts store option positions. If the original options were edited or reordered, a comparison may not reflect the earlier wording.</p><button onclick="go('Mistakes')">Back to mistakes</button></div>${entries.length?section('Original','Course questions')+section('Practice','Practice cards'):'<div class="panel empty">No repeated wrong choices yet. A choice appears here after two incorrect selections on the same question.</div>'}`;
 window.scrollTo(0,0)
}
function reviewItem(q,selected){return `<details class="review-item"><summary>${esc(q.question)} <span class="muted">· ${esc(q.kind)} · ${esc(reviewLevel(q))}</span></summary><p class="muted">Your answer: ${esc(q.options[selected]??'Not recorded')}</p><p><b>Correct: ${esc(q.options[q.correct])}</b></p>${explanation(q)}</details>`}
function retryWrong(){let qs=session?firstSessionItems(session).filter(it=>it.selected!==it.q.correct||it.guessed===true).map(it=>it.q):[];runSession(qs,isPracticeCardSession(session)?'Practice mistakes':'Mistakes')}
function newAttemptId(){if(typeof crypto.randomUUID==='function')return crypto.randomUUID();let b=crypto.getRandomValues(new Uint8Array(16));b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;let s=Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');return [s.slice(0,8),s.slice(8,12),s.slice(12,16),s.slice(16,20),s.slice(20)].join('-')}
function record(q,selected,attemptId=newAttemptId()){db.history.push({id:q.id,ok:selected===q.correct,selected,time:Date.now(),attemptId});db.review=rebuildReview(db.history,db.review,db.examDate);rememberCourseSession();return save()}
function queueRetry(s,it){
 if(s.mode==='Exam'||it.retryQueued)return;
 // Six to eight intervening items when available; short sessions retry at the end.
 // Seven is within the requested 6–8 range; a fixed gap also prevents
 // a later mistake from pushing an earlier retry beyond its window.
 const index=Math.min(s.items.length,s.i+8);
 s.items.splice(index,0,{q:it.q,order:shuffle(it.order),selected:null,repeat:true});it.retryQueued=true;
}
function guessCurrent(){
 const s=session,it=s?.items[s.i];
 if(!s||s.mode==='Exam'||!s.locked||!it||it.selected!==it.q.correct||it.guessed||!it.attemptId)return;
 const h=db.history.find(h=>h.attemptId===it.attemptId&&h.id===it.q.id&&h.ok);
 if(!h){alert('Answer not found. Sync or restore your backup first.');return}
 h.guessed=true;it.guessed=true;queueRetry(s,it);
 db.review=rebuildReview(db.history,db.review,db.examDate);rememberCourseSession();
 if(!save())s.feedbackSaveError=true;
 render();
}
// Visual Learning stage 3.2. Rendering never writes questions or progress.
function studyVisualAllowed(){
 // Also suppress visual hints while an unfinished exam is paused.
 if(session?.mode==='Exam'&&session.finishedAt==null)return false;
 return !(db.examSession?.mode==='Exam'&&db.examSession.finishedAt==null);
}
function studyVisualMarkup(q){
 if(!studyVisualAllowed())return '';
 let scene='',figure='',calculator='';
 try{if(typeof StudyLabVisualTemplates!=='undefined'){
  scene=StudyLabVisualTemplates.renderQuestionScene?.(q)||'';
  figure=StudyLabVisualTemplates.renderVisual(q)||'';
 }}catch(e){}
 try{if(typeof StudyLabVisualCalculators!=='undefined'){
  const id=StudyLabVisualCalculators.select(q);
  if(id)calculator=StudyLabVisualCalculators.render(id)
 }}catch(e){}
 if(!scene&&!figure&&!calculator)return '';
 const frame=studyVisualFrame(scene)+studyVisualFrame(figure);
 return '<section class="study-visual-section" aria-label="Visual explanation"><h3>Visual Explanation</h3>'+frame+calculator+'</section>';
}
function studyVisualFrame(figure){
 return figure?'<div class="study-visual-frame">'+figure+'<button class="study-visual-expand" type="button" onclick="openStudyVisual(this)" aria-label="Open visual explanation fullscreen"><span aria-hidden="true">⛶</span></button></div>':'';
}
// The standalone library never starts a session or writes to db.
function visualLibraryPage(){
 setPage('Visual');
 // Keep the existing paused-exam rule. A valid, active exam must be completed first.
 if(!studyVisualAllowed()){
  $('view').innerHTML='<section class="panel"><h2>Visual Learning</h2><p>Finish your current exam before opening visual study materials.</p><button type="button" onclick="start(\'Exam\')">Continue exam</button><button type="button" onclick="go(\'Home\')">Back to study</button></section>';
  return
 }
 if(typeof StudyLabVisualLibrary==='undefined'){
  $('view').innerHTML='<section class="panel"><h2>Visual Learning</h2><p>Visual library unavailable. Your course is unchanged.</p><button type="button" onclick="go(\'Home\')">Back to study</button></section>';
  return
 }
 const initial=StudyLabVisualLibrary.results({},studyVisualFrame);
 const diagrams=StudyLabVisualLibrary.list({type:'diagram'}).length,calculators=StudyLabVisualLibrary.list({type:'calculator'}).length;
 $('view').innerHTML='<section class="panel visual-library"><button type="button" class="visual-library-back" onclick="go(\'Home\')">‹ Back to study</button><div class="eyebrow">VISUAL STUDY</div><h2>Visual Learning</h2><p>Study insurance concepts at your own pace. These independent examples do not count as answers or change your progress.</p><div class="visual-library-counts"><span><b>'+diagrams+'</b> diagrams</span><span><b>'+calculators+'</b> calculators</span></div>'+StudyLabVisualLibrary.controls()+'<p id="visual-library-count" class="muted" role="status">'+initial.count+' examples</p><div id="visual-library-results" class="visual-library-results">'+initial.html+'</div></section>';
}
function filterVisualLibrary(){
 if(page!=='Visual'||!studyVisualAllowed()||typeof StudyLabVisualLibrary==='undefined')return;
 const search=$('visual-library-search'),category=$('visual-library-category'),type=$('visual-library-type'),count=$('visual-library-count'),results=$('visual-library-results');
 if(!search||!category||!type||!count||!results)return;
 const filtered=StudyLabVisualLibrary.results({search:search.value,category:category.value,type:type.value},studyVisualFrame);
 count.textContent=filtered.count+(filtered.count===1?' example':' examples');
 results.innerHTML=filtered.html;
}
function resetVisualLibrary(){
 if(page!=='Visual'||!studyVisualAllowed())return;
 const search=$('visual-library-search'),category=$('visual-library-category'),type=$('visual-library-type');
 if(!search||!category||!type)return;
 search.value='';category.value='all';type.value='all';filterVisualLibrary();
}
function updateStudyCalculator(input){
 if(!studyVisualAllowed()||!input?.isConnected||typeof StudyLabVisualCalculators==='undefined')return;
 try{StudyLabVisualCalculators.update(input)}catch(e){}
}
function openStudyVisual(trigger){
 if(!studyVisualAllowed()||!trigger?.isConnected)return;
 const view=$('view'),figure=trigger.closest('.study-visual-frame')?.querySelector('figure.study-visual');
 if(!figure||!view||view.querySelector('#study-visual-dialog'))return;
 const dialog=document.createElement('dialog');
 dialog.id='study-visual-dialog';dialog.className='study-visual-dialog';
 dialog.setAttribute('aria-label','Visual Explanation');dialog.setAttribute('aria-modal','true');
 dialog.innerHTML='<div class="study-visual-dialog-head"><strong>Visual Explanation</strong><button type="button" class="study-visual-close" aria-label="Close fullscreen visual">Close ×</button></div><div class="study-visual-dialog-content"></div>';
 const closeButton=dialog.querySelector('.study-visual-close');
 const content=dialog.querySelector('.study-visual-dialog-content');
 content.appendChild(figure.cloneNode(true));
 const cleanup=()=>{dialog.remove();if(trigger.isConnected)trigger.focus()};
 const close=()=>{if(typeof dialog.close==='function'&&dialog.open)dialog.close();else cleanup()};
 closeButton.addEventListener('click',close);
 dialog.addEventListener('close',cleanup,{once:true});
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 // Fallback for older browsers without a modal dialog API.
 dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close()}else if(e.key==='Tab'){e.preventDefault();closeButton.focus()}});
 view.appendChild(dialog);
 try{if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','')}catch(e){dialog.setAttribute('open','')}
 closeButton.focus();
}
function explanation(q){return `${studyVisualMarkup(q)}<h3>Why each answer?</h3>${q.options.map((a,i)=>`<div class="feedback ${i===q.correct?'good':''}"><strong>${i===q.correct?'✓ Correct · ':'Incorrect · '}${esc(a)}</strong>${esc(q.explanations[i])}</div>`).join('')}<div class="memory"><div class="eyebrow">REMEMBER THIS</div><p>${esc(q.memory)}</p></div>${q.example?`<p><strong>Example:</strong> ${esc(q.example)}</p>`:''}`}
function renderExam(s){
 if(s.finishedAt!=null||examExpired(s)){finishExam(examExpired(s));return}
 const it=s.items[s.i],q=it.q,answered=s.items.filter(x=>x.selected!==null).length;
 $('view').innerHTML=`<section class="exam-screen" aria-label="Timed exam">
 <div class="exam-head"><div class="exam-head-row"><button class="exam-exit" onclick="go('Home')" aria-label="Exit exam">${icon('x')} Exit</button><div class="exam-heading">Practice exam</div><button class="exam-submit" onclick="requestExamFinish()">Submit</button></div>
 <div class="exam-meta"><span class="exam-counter">Question <b>${s.i+1}</b> of ${s.items.length}</span><div class="exam-time">${icon('clock')}<strong id="exam-clock" role="timer" aria-label="Time remaining">${formatExamTime(s.deadline-Date.now())}</strong></div></div>
 <progress aria-label="Exam answers completed" max="${s.items.length}" value="${answered}"></progress>
 <div class="exam-progress-label"><span>${answered}/${s.items.length} answered</span><details class="exam-navigator"><summary>Questions ${icon('down')}</summary><div class="exam-number-grid">${s.items.map((item,i)=>`<button class="${item.selected!==null?'answered':''}" aria-label="Question ${i+1}${item.selected!==null?', answered':', unanswered'}" ${i===s.i?'aria-current="step"':''} onclick="examMove(${i})">${i+1}</button>`).join('')}</div></details></div></div>
 <div class="exam-body"><div class="exam-topic">${esc(q.topic)}</div><h2 class="exam-question">${esc(q.question)}</h2><p class="exam-instruction">Select one answer.</p>
 <div class="exam-options">${it.order.map((i,j)=>`<button class="exam-option ${it.selected===i?'selected':''}" aria-pressed="${it.selected===i}" onclick="choose(${i})"><span class="exam-letter">${String.fromCharCode(65+j)}</span><span class="exam-option-text">${esc(q.options[i])}</span><span class="exam-radio" aria-hidden="true"></span></button>`).join('')}</div></div>
 <div class="exam-footer"><div class="exam-actions"><button class="exam-previous" ${s.i===0?'disabled':''} onclick="examMove(${s.i-1})"><span aria-hidden="true">‹</span> Previous</button><button class="exam-next primary" onclick="submit()">${s.i===s.items.length-1?'Finish exam':'Next question'} ${icon('arrow')}</button></div><p class="exam-note">${it.selected===null?'You can skip and return to this question.':'You can change your answer before submitting.'}</p></div></section>`;
 tickExam()
}
function render(){let s=session;if(s.mode==='Exam'){renderExam(s);return}if(s.i>=s.items.length){finish();return}let it=s.items[s.i],q=it.q,exam=s.mode==='Exam',hidden=recallHidden(s);$('view').innerHTML=`<div class="quiz"><div class="quiztop"><button aria-label="Leave session" onclick="go('Home')">×</button><progress max="${s.items.length}" value="${exam?s.items.filter(it=>it.selected!==null).length:s.i+(s.locked?1:0)}"></progress><small>${s.i+1} / ${s.items.length}</small></div>${exam?`<div class="panel"><div class="row"><strong id="exam-clock" role="timer" aria-label="Time remaining">${formatExamTime(s.deadline-Date.now())}</strong><span>${s.items.filter(it=>it.selected!==null).length}/${s.items.length} answered</span></div><p class="muted">Timer continues when you leave. No feedback until submission.</p></div>`:''}<div class="panel"><div class="chips"><span class="chip">${esc(s.mode==='Practice'?'Course test · '+APP_VERSION:s.mode)}</span><span class="chip neutral">${esc(q.topic)}</span><span class="chip neutral">${esc(q.kind)}</span>${!exam?`<span class="chip neutral">${esc(reviewLevel(q))}</span>${it.repeat?'<span class="chip neutral">Retry</span>':''}`:''}</div><h2 class="question">${esc(q.question)}</h2>${hidden?`<div class="recall-prompt"><p>Try to recall the answer before looking at the choices.</p><button class="primary wide" onclick="showOptions()">Show options ${icon('arrow')}</button></div>`:`${!exam&&!s.locked?'<p class="muted">Tap an answer for immediate feedback.</p>':''}<div class="options">${it.order.map((i,j)=>`<button class="option ${it.selected===i?'selected':''} ${s.locked?(i===q.correct?'good':it.selected===i?'bad':''):''}" ${s.locked?'disabled':''} aria-pressed="${it.selected===i}" onclick="choose(${i})"><span class="letter">${String.fromCharCode(65+j)}</span><span>${esc(q.options[i])}</span></button>`).join('')}</div>${s.locked?`<div id="answer-feedback" class="verdict ${it.selected===q.correct?'':'wrong'}">${icon(it.selected===q.correct?'check':'x')}<div><b>${it.guessed?'Marked as guessed':it.selected===q.correct?'Nice work!':'Not quite.'}</b><small>${'Correct answer: '+esc(q.options[q.correct])}</small></div></div>${s.feedbackSaveError?'<p role="alert">This answer could not be saved. Export a backup and report this issue.</p>':''}${explanation(q)}<p class="muted">${esc(reviewDueLabel(q))}</p>${it.selected===q.correct&&it.attemptId&&!it.guessed?'<p><button class="wide" onclick="guessCurrent()">I guessed</button></p>':''}${it.guessed?'<p class="muted">Level reset to 0. This question will return for another attempt.</p>':''}<button class="primary wide" onclick="next()">Continue ${icon('arrow')}</button>`:exam?`<div class="row"><button ${s.i===0?'disabled':''} onclick="examMove(${s.i-1})">Previous</button><button class="primary" onclick="submit()">${s.i===s.items.length-1?'Finish exam':'Next question'}</button></div><p><button class="wide" onclick="requestExamFinish()">Submit exam</button></p><details><summary>Question navigator</summary><div class="row" style="flex-wrap:wrap">${s.items.map((item,i)=>`<button aria-label="Question ${i+1}${item.selected!==null?', answered':', unanswered'}" ${i===s.i?'aria-current="step"':''} onclick="examMove(${i})">${i+1}${item.selected!==null?' ✓':''}</button>`).join('')}</div></details>`:`<button class="primary wide" ${it.selected===null?'disabled':''} onclick="submit()">Check answer</button>`}`}</div></div>`;if(exam)tickExam()}function choose(i){let s=session;if(!s||s.locked||s.i>=s.items.length||recallHidden(s))return;let it=s.items[s.i];if(!Number.isInteger(i)||i<0||i>=it.q.options.length)return;if(s.mode==='Exam'){if(s.finishedAt!=null)return;if(examExpired(s)){finishExam(true);return}it.selected=i;saveExamCheckpoint();render()}else{it.selected=i;submit()}}function submit(){let s=session;if(!s)return;let it=s.items[s.i];if(!it)return;if(s.mode==='Exam'){if(s.i===s.items.length-1)requestExamFinish();else examMove(s.i+1);return}if(it.selected===null||s.locked||recallHidden(s))return;s.locked=true;it.attemptId=newAttemptId();if(it.selected!==it.q.correct)queueRetry(s,it);try{if(!record(it.q,it.selected,it.attemptId))s.feedbackSaveError=true}catch(e){s.feedbackSaveError=true;console.error('Answer could not be recorded',e)}render();$('answer-feedback')?.scrollIntoView?.({block:'start',behavior:'auto'})}function next(){if(session.mode==='Exam'){submit();return}session.i++;session.locked=false;session.feedbackSaveError=false;saveCourseCheckpoint();render();window.scrollTo(0,0)}function finish(){let s=session;if(s.mode==='Exam'&&!s.recorded){finishExam(examExpired(s));return}let first=firstSessionItems(s),wrong=first.filter(it=>it.selected!==it.q.correct),guessed=first.filter(it=>it.guessed===true),good=first.length-wrong.length,pct=Math.round(100*good/first.length),exam=s.mode==='Exam',passed=good/first.length>=EXAM_PASS,missing=first.filter(it=>it.selected===null).length;$('view').innerHTML=`<div class="quiz"><div class="panel finish"><div class="eyebrow">${exam?'EXAM RESULTS':isPracticeCardSession(s)?'PRACTICE RESULTS':'COURSE RESULTS'}</div>${isPracticeCardSession(s)?'<p class="muted">Practice only · not counted in your course score.</p>':''}<h2>${exam?(passed?'PASS':'FAIL'):pct>=80?'Session complete.':'Review and try again.'}</h2><div class="score-ring" style="--score:${pct}"><div>${exam?(100*good/first.length).toFixed(1):pct}%<small>accuracy</small></div></div><p>${good} correct · ${exam?wrong.length-missing:wrong.length} incorrect · ${exam?missing+' unanswered · '+first.length+' total':first.length+' first answers'}</p>${exam?`<p>Passing score: 70% · ${Math.ceil(first.length*EXAM_PASS)} correct required</p><p class="muted">${s.timedOut?'Time expired · ':''}Time used: ${formatExamTime(s.finishedAt-s.startedAt)}</p>${s.feedbackSaveError?'<p role="alert">Result could not be saved. Export a backup before closing.</p>':''}`:`<p class="muted">${guessed.length} guessed · ${s.items.length-first.length} retries (not counted in score)</p>`}${wrong.length||guessed.length?`<button class="primary wide" onclick="retryWrong()">Retake ${wrong.length+guessed.length} missed or guessed questions</button>`:''}<p><button class="wide" onclick="${exam?'newExam()':'retry()'}">${exam?'Start new exam':'Repeat full session'}</button></p><p><button class="wide" onclick="session=null;home();window.scrollTo(0,0)">Back to study</button></p></div>${wrong.length?`<div class="panel resultlist"><h2>What went wrong</h2><p class="muted">Open a missed question to see why every answer is right or wrong, an example and a memory rule.</p>${wrong.map(it=>reviewItem(it.q,it.selected)).join('')}</div>`:''}<div class="panel resultlist"><h2>Correct answers · ${good}</h2>${first.filter(it=>it.selected===it.q.correct).map(it=>reviewItem(it.q,it.selected)).join('')||'<p class="muted">None this time.</p>'}</div></div>`;window.scrollTo(0,0)}
function retry(){let s=session;if(s.mode==='Exam'){newExam();return}session={mode:s.mode,recall:s.recall===true,i:0,locked:false,recorded:false,items:shuffle(firstSessionItems(s)).map(it=>({q:it.q,order:shuffle(it.order),selected:null}))};saveCourseCheckpoint();render();window.scrollTo(0,0)}
const NEW_QUESTION_WINDOW_MS = 14 * 86400000;

function recentQuestions() {
  return courseQuestions()
    .filter(q => Number.isFinite(Date.parse(q.created_at)))
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at) || a.id.localeCompare(b.id));
}

function newQuestionList() {
  const now = Date.now();
  return recentQuestions().filter(q => {
    const age = now - Date.parse(q.created_at);
    return age >= 0 && age < NEW_QUESTION_WINDOW_MS;
  });
}

function unansweredQuestions() {
  const answered = new Set(db.history.map(attempt => attempt.id));
  return courseQuestions().filter(q => !answered.has(q.id));
}

function newQuestions() {
  setPage('New');
  const recent = recentQuestions().slice(0, 10);
  const fresh = newQuestionList();
  const unanswered = unansweredQuestions();
  $('view').innerHTML = `<div class="panel">
    <h2>New Questions</h2>
    <p class="muted">${fresh.length} questions added in the past 14 days</p>
    <button class="primary" onclick="studyNewQuestions()" ${fresh.length ? '' : 'disabled'}>Study New Questions</button>
    <h3>Unanswered · ${unanswered.length}</h3>
    <button onclick="studyUnanswered()" ${unanswered.length ? '' : 'disabled'}>Study Unanswered</button>
    <details>
      <summary>View unanswered course questions</summary>
      ${unanswered.length ? unanswered.map(q => questionCard(q)).join('') :
        '<p class="muted">No unanswered course questions.</p>'}
    </details>
    <h3>Recently Added</h3>
    ${recent.length ? recent.map(q => questionCard(q, true)).join('') :
      '<p class="muted">Sign in and sync to see questions with cloud creation dates.</p>'}
  </div>`;
}

function studyNewQuestions() {
  runSession(newQuestionList(), 'Study New Questions');
}

function studyUnanswered() {
  runSession(unansweredQuestions(), 'Unanswered');
}

function topicPractice(q) {
  return courseQuestions().filter(item => item.id !== q.id && item.topic === q.topic);
}

function studyQuestion(id) {
  const q = db.questions.find(item => item.id === id);
  if (q) runSession([q], 'Study Question');
}

function practiceTopic(id) {
  const q = db.questions.find(item => item.id === id);
  if (q) runSession(shuffle(topicPractice(q)), 'Practice This Topic');
}

function questionCard(q, showDate = false) {
  const id = esc(JSON.stringify(q.id));
  const practice = topicPractice(q);
  const date = showDate ? ' · ' + esc(new Date(q.created_at).toLocaleDateString()) : '';
  return `<details class="bankitem"><summary><span class="summarytext">${esc(q.question)}
    <small>${esc(q.topic)} · ${esc(q.kind)} · ${esc(reviewLevel(q))}${date}</small></span>${icon('down')}</summary>
    <div class="inside"><p class="muted">${esc(reviewDueLabel(q))}</p>${explanation(q)}
      <button onclick="studyQuestion(${id})">Study Question</button>
      <button onclick="practiceTopic(${id})" ${practice.length ? '' : 'disabled'}>Practice This Topic</button>
      ${showDate || page !== 'Bank' || q.kind !== 'Original' ? '' : `<button onclick="edit(${id})">Edit question</button>`}
    </div></details>`;
}

function bank(){
 setPage('Bank');
 $('view').innerHTML=`<div class="panel"><div class="eyebrow">YOUR COLLECTION</div><h2>Question library</h2>
   <p class="muted">${db.questions.length} total cards</p>
   <button class="primary" onclick="edit()">${icon('plus')} Add question</button>
   <label for="bank-kind">Card type</label>
   <select id="bank-kind" onchange="listBank()">
     <option value="">All cards</option>
     <option value="Original">Course questions</option>
     <option value="Practice">Practice cards</option>
   </select>
   <div class="searchwrap"><input id="search" aria-label="Search questions" placeholder="Search questions or topics" oninput="listBank()"></div>
   <small id="bankcount" aria-live="polite"></small><div id="list"></div></div>`;
 listBank();
}
function listBank(){
 const kind=$('bank-kind').value, term=$('search').value.trim().toLowerCase();
 const cards=db.questions.filter(q=>(!kind||q.kind===kind)&&(q.question+' '+q.topic).toLowerCase().includes(term));
 $('bankcount').textContent=cards.length+(cards.length===1?' card shown':' cards shown');
 $('list').innerHTML=cards.length?cards.map(q=>questionCard(q)).join(''):'<div class="empty">No questions match your filters.</div>';
}
function edit(id){setPage('Add');let q=db.questions.find(q=>q.id===id)||{topic:'Risk',question:'',options:['','','',''],correct:0,explanations:['','','',''],memory:'',example:'',kind:'Original'};$('view').innerHTML=`<div class="panel"><div class="eyebrow">YOUR COLLECTION</div><h2>${id?'Edit':'Add'} question</h2><p class="muted">Build your personal study library, one question at a time.</p><label>Topic <input id="et" value="${esc(q.topic)}"></label><label>Question<textarea id="eq">${esc(q.question)}</textarea></label><label>Options (one per line)<textarea id="eo">${esc(q.options.join('\n'))}</textarea></label><label>Correct option number (1–4) <input type="number" min="1" max="4" id="ec" value="${q.correct+1}"></label><label>Explanations (one per option, same order)<textarea id="ee">${esc(q.explanations.join('\n'))}</textarea></label><label>Memory rule<textarea id="em">${esc(q.memory)}</textarea></label><label>Example (optional)<textarea id="ex">${esc(q.example||'')}</textarea></label><button class="primary" onclick="storeEdit('${id||''}')">Save question</button></div>`}function valid(q){return q&&typeof q.question==='string'&&q.question.trim()&&typeof q.topic==='string'&&q.topic.trim()&&Array.isArray(q.options)&&q.options.length>=2&&q.options.length<=4&&q.options.every(x=>typeof x==='string'&&x.trim())&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.options.length&&Array.isArray(q.explanations)&&q.explanations.length===q.options.length&&q.explanations.every(x=>typeof x==='string'&&x.trim())&&typeof q.memory==='string'&&['Original','Practice'].includes(q.kind)}function storeEdit(id){let q={id:id||'q'+Date.now(),topic:$('et').value.trim(),kind:db.questions.find(x=>x.id===id)?.kind||'Original',question:$('eq').value.trim(),options:$('eo').value.split('\n').map(x=>x.trim()).filter(Boolean),correct:+$('ec').value-1,explanations:$('ee').value.split('\n').map(x=>x.trim()).filter(Boolean),memory:$('em').value,example:$('ex').value};if(!valid(q)){alert('Enter 2–4 options, matching explanations, and a valid answer number.');return}let i=db.questions.findIndex(x=>x.id===id);if(i<0)db.questions.push(q);else{if((cloudUser||offlineOwner)&&!Object.hasOwn(db.questionSyncBase||{},id)&&!(db.questionConflicts||[]).some(c=>c.id===id))db.questionSyncBase=Object.fromEntries([...Object.entries(db.questionSyncBase||{}),[id,qData(db.questions[i])]]);db.questions[i]={...db.questions[i],...q}}save();bank()}
function backup(){setPage('Backup');$('view').innerHTML=`<div class="panel"><div class="eyebrow">YOUR DATA</div><h2>Backup & import</h2><p>Import your original course JSON using Merge questions. This unlocks the mandatory course test. Your course and progress are private on this device; export a full backup to move them to another device.</p><div class="row"><button onclick="download(false)">Export full backup</button><button onclick="download(true)">Export question bank</button></div><h3>Import from ChatGPT</h3><p>Paste a private Study Lab question package. Existing questions and answers will be kept.</p><textarea id="chat-package" placeholder="Paste JSON package here" autocomplete="off" spellcheck="false"></textarea><p><button class="primary wide" onclick="importChatPackage()">Add questions from ChatGPT</button></p><p id="chat-package-status" role="status" class="muted"></p><h3>Import file</h3><input type="file" id="file" accept=".json,application/json"><p><button onclick="importFile(false)">Merge questions</button> <button onclick="importFile(true)">Restore full backup</button></p><details><summary>JSON question format</summary><pre style="white-space:pre-wrap">${esc(JSON.stringify({topic:'Risk',kind:'Original',question:'Question text',options:['Choice A','Choice B'],correct:0,explanations:['Why A','Why B'],memory:'Memory rule',example:'Example'},null,2))}</pre><p>Correct uses zero-based numbering: 0 = first option.</p></details></div>`}function download(bankOnly){let blob=new Blob([JSON.stringify(bankOnly?courseQuestions():db,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=bankOnly?'insurance_questions.json':'insurance_backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}async function importFile(restore){try{let f=$('file').files[0];if(!f)throw Error('Select a JSON file.');let data=JSON.parse(await f.text()),qs=Array.isArray(data)?data:data.questions;if(!Array.isArray(qs)||!qs.every(valid))throw Error('Invalid question format.');if(restore){if(!Array.isArray(data.history)||!data.review||!qs.every(q=>typeof q.id==='string'&&/^[a-zA-Z0-9_-]+$/.test(q.id))||new Set(qs.map(q=>q.id)).size!==qs.length)throw Error('Full backup required.');if(!data.history.every(h=>h&&typeof h.id==='string'&&typeof h.ok==='boolean'&&Number.isFinite(h.time)))throw Error('Invalid history.');if(cloudUser||offlineOwner){throw Error('Full replacement is disabled in cloud mode. Sign out first or merge questions instead.')}if(!confirm('Replace current questions and progress?'))return;db=data}else{for(let q of qs.filter(q=>q.kind==='Original')){if(db.questions.some(x=>x.question===q.question&&JSON.stringify(x.options)===JSON.stringify(q.options)))continue;db.questions.push({...q,id:typeof q.id==='string'&&/^[a-zA-Z0-9_-]+$/.test(q.id)&&!db.questions.some(x=>x.id===q.id)?q.id:'q'+Date.now()+'_'+db.questions.length})}}save();home()}catch(e){alert(e.message)}}
const SB_URL='https://sbimcawdabwyphxkihpe.supabase.co';
const SB_KEY='sb_publishable_L_-a9zz2QvYEUZzAQwPS8g_7rrxkF5v';
const AUTH_KEY='study-lab-auth-v4';
const OFFLINE_KEY='study-lab-offline-device-v1',OFFLINE_MAX_AGE=7*86400000;
let offlineOwner=null;
let cloudClient=null,cloudUser=null,cloudStatus='Local mode',cloudBusy=false,cloudTimer=null,cloudAgain=false,cloudReady=false,cloudSDK=null;
// Trusted-device cache access is not cloud authentication.
function offlineNetwork(){return navigator.onLine===false}
function storageJSON(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function storedSessionOwner(){return storageJSON(AUTH_KEY)?.user?.id??null}
function offlineConsent(uid){
 const marker=storageJSON(OFFLINE_KEY),now=Date.now();
 return typeof uid==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(uid)&&marker?.uid===uid&&storedSessionOwner()===uid&&Number.isFinite(marker.verifiedAt)&&marker.verifiedAt<=now&&now-marker.verifiedAt<=OFFLINE_MAX_AGE;
}
function clearOfflineConsent(){localStorage.removeItem(OFFLINE_KEY)}
function renewOfflineConsent(uid){
 if(storageJSON(OFFLINE_KEY)?.uid===uid&&storedSessionOwner()===uid){
  try{localStorage.setItem(OFFLINE_KEY,JSON.stringify({uid,verifiedAt:Date.now()}))}catch(e){}
 }
}
async function enableOfflineDevice(){
 if(!cloudUser||!cloudReady||cloudBusy||offlineNetwork())return;
 if(!confirm('Allow offline study on this trusted device for up to 7 days after online verification? Cached course data is not encrypted by Study Lab. Anyone with access to this browser profile may be able to read it. Do not enable on a shared device.'))return;
 const uid=cloudUser.id;cloudBusy=true;
 try{
  const verified=await cloudClient.auth.getUser();
  if(verified.error||verified.data.user?.id!==uid||cloudUser?.id!==uid||storedSessionOwner()!==uid)throw Error('Account verification failed.');
  persistCloudLocal();localStorage.setItem(OFFLINE_KEY,JSON.stringify({uid,verifiedAt:Date.now()}));cloudPage();
 }catch(e){alert('Offline access was not enabled: '+(e.message||'verification failed'))}
 finally{cloudBusy=false;if(cloudAgain)cloudQueue()}
}
function disableOfflineDevice(){
 try{clearOfflineConsent();cloudPage()}catch(e){alert('Could not disable offline access. Check browser storage.')}
}
function restoreOfflineAccount(){
 if(!offlineNetwork())return false;
 const uid=storedSessionOwner();
 if(!offlineConsent(uid))return false;
 const accountKey=guestKey+'.account.'+uid,account=storageJSON(accountKey);
 if(!account||!Array.isArray(account.questions)||!Array.isArray(account.history))return false;
 offlineOwner=uid;cloudUser=null;cloudReady=false;key=accountKey;db=readLocal(accountKey);db.review=rebuildReview(db.history,db.review,db.examDate);session=null;stopExamTimer();
 cloudSet('Offline · local account cache');return true;
}
function leaveOfflineAccount(reason){
 offlineOwner=null;cloudUser=null;cloudReady=false;cloudAgain=false;clearTimeout(cloudTimer);stopExamTimer();session=null;key=guestKey;db=readLocal(key);db.links??=[];cloudSet(reason||'Local mode');home();
}
function lockOfflineDevice(){
 if(cloudBusy||!offlineOwner)return;
 try{clearOfflineConsent()}catch(e){alert('Could not lock offline access. Check browser storage.');return}
 leaveOfflineAccount('Offline cache locked. Sign in online to reopen.');
}
async function reconnectOfflineAccount(){
 if(!offlineOwner||offlineNetwork()||cloudBusy)return;
 const uid=offlineOwner,accountKey=key;cloudBusy=true;let verified=false;
 try{
  if(!offlineConsent(uid)){leaveOfflineAccount('Offline access expired or account changed. Sign in online.');return}
  const client=await cloudGetClient(),auth=await client.auth.getUser();
  if(offlineOwner!==uid||key!==accountKey)return;
  if(auth.error){
   if([401,403].includes(auth.error.status)||auth.error.name==='AuthSessionMissingError'){clearOfflineConsent();leaveOfflineAccount('Sign in again to sync this account.')}
   else cloudSet('Offline cache · verification pending');
   return
  }
  if(auth.data.user?.id!==uid||storedSessionOwner()!==uid){clearOfflineConsent();leaveOfflineAccount('Account changed. Cached answers retained separately.');return}
  cloudUser=auth.data.user;offlineOwner=null;cloudReady=true;renewOfflineConsent(uid);verified=true;cloudSet('Sync pending');
 }catch(e){if(offlineOwner===uid)cloudSet('Offline cache · verification pending')}
 finally{cloudBusy=false}
 if(verified){await cloudSyncClick(false);if(!session&&page==='Cloud')cloudPage()}
}
function cloudHeader(){let v=document.querySelector?.('.brand small');if(v)v.textContent='WASHINGTON P&C · v'+APP_VERSION;let b=$('cloud-account');if(b)b.textContent=offlineOwner?'Offline · account':cloudUser?'Cloud · '+cloudStatus:'Sign in';}
function cloudSet(s){cloudStatus=s;cloudHeader();let el=$('cloud-status');if(el)el.textContent=s}
function readLocal(k){try{let d=JSON.parse(localStorage.getItem(k));if(d&&Array.isArray(d.questions)&&Array.isArray(d.history)){d.review??={};d.links??=[];return d}}catch(e){}return {questions:[],history:[],review:{}}}
function cloudPage(){
 setPage('Cloud');
 if(offlineOwner){$('view').innerHTML='<div class="panel"><h2>Offline account cache</h2><p id="cloud-status" role="status">'+esc(cloudStatus)+'</p><p>Study saved questions and keep answers on this device. Cloud sync requires verification of the same account online.</p><div class="row"><button onclick="reconnectOfflineAccount()">Verify and sync</button><button onclick="lockOfflineDevice()">Lock offline access</button></div><p class="muted">Locking keeps your cached answers but returns to guest mode. Sign in online to reopen the account.</p></div>';return}
$('view').innerHTML='<div class="panel"><div class="eyebrow">STUDY LAB '+APP_VERSION+'</div><h2>Cloud account</h2><p id="cloud-status" role="status">'+esc(cloudStatus)+'</p>'+
 (cloudUser?'<p>Signed in as '+esc(cloudUser.email||'your account')+'.</p><p>Questions and completed answers are merged, not replaced. Your cloud library is private to your account. On a shared device, sign out when finished.</p><div class="row"><button class="primary" onclick="cloudSyncClick()">Sync now</button><button onclick="cloudMigrate()">Merge this device’s local course</button><button onclick="cloudLogout()">Sign out</button></div>':
 '<p>Sign in with the email and password you created in Study Lab. Your existing local data stays on this device until you approve a merge.</p><form id="cloud-form"><label>Email<input id="cloud-email" type="email" autocomplete="username" required></label><label>Password<input id="cloud-password" type="password" autocomplete="current-password" required></label><button class="primary wide" type="submit">Sign in</button></form><p><a href="./reset.html">Forgot password?</a></p>')+
 (cloudUser?'<div class="offline-settings"><h3>Offline study</h3><p class="muted">Use only on a trusted personal device. Offline access lasts up to seven days after verification; local data is not encrypted by this app.</p>'+(offlineConsent(cloudUser.id)?'<p>Trusted device enabled.</p><button onclick="disableOfflineDevice()">Disable offline access</button>':'<button onclick="enableOfflineDevice()">Enable offline on this device</button>')+'</div><div id="question-conflicts">'+conflictMarkup()+'</div>':'')+'<p class="muted">Cloud access needs an internet connection. Keep a full backup until you have verified your course and results on both devices.</p></div>';
 if(!cloudUser)$('cloud-form').onsubmit=e=>{e.preventDefault();cloudLogin()};
 window.scrollTo(0,0);
}
async function cloudGetClient(){
 if(cloudClient)return cloudClient;
 if(!cloudSDK)cloudSDK=new Promise((resolve,reject)=>{
  const el=document.createElement('script');el.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.112.4/dist/umd/supabase.js';el.async=true;
  const timeout=setTimeout(()=>{el.remove();reject(Error('Could not load the secure login library. Try online again.'))},12000);
  el.onload=()=>{clearTimeout(timeout);window.supabase?.createClient?resolve(window.supabase):reject(Error('Login library unavailable'))};
  el.onerror=()=>{clearTimeout(timeout);reject(Error('Login library unavailable. Check your connection.'))};document.head.appendChild(el);
 }).catch(e=>{cloudSDK=null;throw e});
 let sdk=await cloudSDK;cloudClient=sdk.createClient(SB_URL,SB_KEY,{auth:{storageKey:AUTH_KEY,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});return cloudClient;
}
function qData(q){return {id:String(q.id),kind:q.kind,topic:q.topic,question:q.question,options:q.options,correct:q.correct,explanations:q.explanations,memory:q.memory||'',example:q.example||''}}
function qEqual(a,b){return JSON.stringify(qData(a))===JSON.stringify(qData(b))}
function qTextKey(q){return JSON.stringify([q.question.trim().toLowerCase(),q.options.map(x=>x.trim().toLowerCase())])}
function mergeQuestions(a,b){
 const out=[...a],byId=new Map(a.map((q,i)=>[q.id,i])),textKeys=new Set(a.map(qTextKey));
 for(const q of b){
  if(!valid(q)||typeof q.id!=='string'||!/^[a-zA-Z0-9_-]+$/.test(q.id))throw Error('Invalid question data');
  const index=byId.get(q.id);
  if(index!==undefined){
   const old=out[index];
   const example=old.example?.trim()?old.example:q.example;
   const merged={...old,example};
   // Either copy can fill an empty example. Keep the conflict for competing edits.
   if(!qEqual(merged,{...q,example:q.example?.trim()?q.example:example}))throw Error('Question '+q.id+' differs between copies. Back up both copies before resolving the conflict.');
   if(Number.isFinite(Date.parse(q.created_at)))merged.created_at=q.created_at;
   out[index]=merged;
   continue;
  }
  const textKey=qTextKey(q);
  if(textKeys.has(textKey))throw Error('Duplicate question has different IDs. Back up both copies; no data was overwritten.');
  byId.set(q.id,out.length);
  textKeys.add(textKey);
  out.push(q);
 }
 return out;
}

/* Three-way question sync. Baselines and unresolved copies live only in the
   signed-in account cache, never in the public repository or attempt rows. */
function planQuestionSync(local,remote,previous={}){
 const base=new Map(Object.entries(previous||{})),byRemote=new Map(remote.map(q=>[q.id,q]));
 const questions=[],conflicts=[],inserts=[],updates=[],blocked=[];
 const localIds=new Set(local.map(q=>q.id)),textOwners=new Map();
 for(const q of remote){
  const k=qTextKey(q);if(!textOwners.has(k))textOwners.set(k,new Set());textOwners.get(k).add(q.id);
 }
 function reserve(q){
  const k=qTextKey(q),owners=textOwners.get(k)||new Set();
  if([...owners].some(id=>id!==q.id)){blocked.push(q.id);return false}
  owners.add(q.id);textOwners.set(k,owners);return true;
 }
 for(const l of local){
  const r=byRemote.get(l.id),b=base.get(l.id);
  if(!r){
   questions.push(l);
   if(reserve(l))inserts.push(l);
   continue;
  }
  const withDate=q=>({...q,created_at:r.created_at});
  if(qEqual(l,r)){questions.push(withDate(l));base.set(l.id,qData(r));continue}
  if(b&&qEqual(l,b)){questions.push(withDate(r));base.set(l.id,qData(r));continue}
  if(b&&qEqual(r,b)){
   questions.push(withDate(l));if(reserve(l))updates.push({local:l,remote:r});continue;
  }
  // Existing installations have no baseline. Only fill an empty example
  // automatically when every other field agrees. Never guess which edit won.
  if(!b&&qEqual({...l,example:''},{...r,example:''})&&(!l.example?.trim()||!r.example?.trim())){
   const chosen=l.example?.trim()?l:r;
   questions.push(withDate(chosen));base.set(l.id,qData(r));
   if(!qEqual(chosen,r))updates.push({local:chosen,remote:r});
   continue;
  }
  questions.push(withDate(l));conflicts.push({id:l.id,local:qData(l),remote:qData(r)});
 }
 for(const r of remote)if(!localIds.has(r.id)){questions.push(r);base.set(r.id,qData(r))}
 return {questions,base:Object.fromEntries(base),conflicts,inserts,updates,blocked};
}
function applyQuestionPlan(plan){
 db.questions=plan.questions;db.questionSyncBase=plan.base;db.questionConflicts=plan.conflicts;
}
function conflictMarkup(){
 const conflicts=db.questionConflicts||[];
 if(!conflicts.length)return '';
 const describe=q=>'<div style="overflow-wrap:anywhere"><p><b>'+esc(q.topic)+' · '+esc(q.kind)+'</b></p><p>'+esc(q.question)+'</p>'+q.options.map((o,i)=>'<p><b>'+esc(o)+(i===q.correct?' (Correct)':'')+'</b><br>'+esc(q.explanations[i])+'</p>').join('')+'<p><b>Memory rule:</b> '+esc(q.memory)+'</p><p><b>Example:</b> '+esc(q.example||'None')+'</p></div>';
 return '<h3>Question conflicts ('+conflicts.length+')</h3><p>Both versions are retained. Choose which copy to keep. Answers and review history are not changed.</p>'+
 conflicts.map((c,i)=>'<details class="review-item"><summary>'+esc(c.local.question)+'</summary><h4>This device</h4>'+describe(c.local)+'<h4>Cloud</h4>'+describe(c.remote)+'<div class="row"><button onclick="resolveQuestionConflict('+i+',true)">Keep this device</button><button onclick="resolveQuestionConflict('+i+',false)">Keep cloud</button></div></details>').join('');
}
function renderQuestionConflicts(){const el=$('question-conflicts');if(el)el.innerHTML=conflictMarkup()}
async function resolveQuestionConflict(index,keepLocal){
 if(!cloudUser||cloudBusy){alert('Wait for the current sync to finish.');return}
 const c=(db.questionConflicts||[])[index],q=c&&db.questions.find(x=>x.id===c.id);
 if(!c||!q||!qEqual(q,c.local)){alert('This question changed. Sync again before choosing.');return}
 if(!confirm('Keep the '+(keepLocal?'device':'cloud')+' version of this question? Its ID and all answers will be preserved.'))return;
 // Retain the rejected copy in the private full backup; set the comparison
 // baseline to exactly the cloud copy displayed, not a later unseen edit.
 db.questionConflictArchive=[...(db.questionConflictArchive||[]),{...c,chosen:keepLocal?'local':'remote',resolvedAt:Date.now()}];
 db.questionSyncBase=Object.fromEntries(new Map([...Object.entries(db.questionSyncBase||{}),[c.id,c.remote]]));
 if(!keepLocal)db.questions=db.questions.map(x=>x.id===c.id?{...x,...c.remote}:x);
 db.questionConflicts=db.questionConflicts.filter(x=>x.id!==c.id);
 if(!save())return;
 cloudSet('Sync pending');renderQuestionConflicts();await cloudSyncClick(false);
}
const QUESTION_COLUMNS='id,kind,topic,question,options,correct,explanations,memory,example,created_at';
function cloudQuestion(q){return {...qData(q),created_at:q.created_at}}
async function updateCloudQuestion(uid,local,remote){
 // Compare every old value as well as owner and ID: never overwrite an edit
 // made by another device between our SELECT and UPDATE.
 const values=qData(local);delete values.id;
 let query=cloudClient.from('questions').update(values).eq('user_id',uid).eq('id',remote.id);
 for(const [name,value] of Object.entries(qData(remote)))if(name!=='id')query=query.eq(name,Array.isArray(value)?JSON.stringify(value):value);
 const {data,error}=await query.select(QUESTION_COLUMNS);
 if(error)throw error;
 if(!data||data.length!==1||!qEqual(data[0],local))throw Error('Question changed during sync; retry to compare both copies.');
 return cloudQuestion(data[0]);
}
async function insertCloudQuestions(uid,questions){
 const {data,error}=await cloudClient.from('questions').upsert(questions.map(q=>({...qData(q),user_id:uid})),{onConflict:'user_id,id',ignoreDuplicates:true}).select(QUESTION_COLUMNS);
 if(error)throw error;
 return (data||[]).map(cloudQuestion);
}

async function legacyAttemptId(h,n){let bytes=new TextEncoder().encode(JSON.stringify([h.id,h.time,h.selected,h.ok,n]));let digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));digest[6]=(digest[6]&15)|80;digest[8]=(digest[8]&63)|128;let hex=Array.from(digest.slice(0,16),b=>b.toString(16).padStart(2,'0')).join('');return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20,32)].join('-')}
async function normalizeHistory(hs){let count=new Map(),out=[];for(let h of hs){if(typeof h.id!=='string'||!Number.isInteger(h.selected)||h.selected<0||typeof h.ok!=='boolean'||!Number.isFinite(h.time))throw Error('Invalid historical answer. Export your backup before changing it.');let tuple=JSON.stringify([h.id,h.time,h.selected,h.ok]),n=count.get(tuple)||0;count.set(tuple,n+1);let id=h.attemptId||await legacyAttemptId(h,n);if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id))throw Error('Invalid attempt ID');out.push({...h,attemptId:id})}return out}
function mergeHistory(a,b){
 let m=new Map();
 for(const h of [...a,...b]){
  let old=m.get(h.attemptId);
  if(old&&JSON.stringify([old.id,old.selected,old.ok,old.time])!==JSON.stringify([h.id,h.selected,h.ok,h.time]))throw Error('Answer history conflict. Your local history has been retained.');
  // A stale NULL or false cloud copy must never clear a marked guess.
  m.set(h.attemptId,{...old,...h,guessed:old?.guessed===true||h.guessed===true});
 }
 return [...m.values()].sort((a,b)=>a.time-b.time||a.attemptId.localeCompare(b.attemptId))
}
function studyDayStart(time){
 const d=new Date(time);
 if(d.getHours()<4)d.setDate(d.getDate()-1);
 d.setHours(4,0,0,0);return d.getTime()
}
function addStudyDays(day,n){const d=new Date(day);d.setDate(d.getDate()+n);d.setHours(4,0,0,0);return d.getTime()}
function advanceReview(previous,h,firstOfDay){
 const day=studyDayStart(h.time);
 if(!h.ok||h.guessed===true)return {stage:0,due:addStudyDays(day,1)};
 if(!firstOfDay&&previous)return previous;
 const stage=Math.min((previous?.stage??0)+1,3);
 return {stage,due:addStudyDays(day,[1,3,7,14][stage])}
}
function examDay(date){
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return NaN;
 const [y,m,d]=date.split('-').map(Number),local=new Date(y,m-1,d,4,0,0,0);
 return local.getFullYear()===y&&local.getMonth()===m-1&&local.getDate()===d?local.getTime():NaN
}
function spreadExamReviews(out,date,now=Date.now()){
 const exam=examDay(date),today=studyDayStart(now);
 if(!Number.isFinite(exam)||exam<=today)return out;
 const days=[];
 for(let d=Math.max(today,addStudyDays(exam,-7));d<exam;d=addStudyDays(d,1))days.push(d);
 if(!days.length)return out;
 const eligible=Object.entries(out).filter(([,r])=>r.due>exam).sort((a,b)=>a[1].due-b[1].due||a[0].localeCompare(b[0]));
 eligible.forEach(([id,r],i)=>{const j=eligible.length===1?days.length-1:eligible.length>=days.length?Math.floor(i*days.length/eligible.length):Math.round(i*(days.length-1)/(eligible.length-1));out[id]={...r,due:days[j]}});
 return out
}
function rebuildReview(history,previous={},examDate=null,now=Date.now()){
 const out={...previous},lastDay=new Map(),ordered=[...history].sort((a,b)=>a.time-b.time||String(a.attemptId??'').localeCompare(String(b.attemptId??'')));
 for(const h of ordered){
  const day=studyDayStart(h.time),seen=lastDay.has(h.id),first=!seen||lastDay.get(h.id)!==day;
  out[h.id]=advanceReview(seen?out[h.id]:null,h,first);lastDay.set(h.id,day)
 }
 return spreadExamReviews(out,examDate,now)
}
function setExamDate(value){
 if(value&&!Number.isFinite(examDay(value))){alert('Enter a valid exam date.');return}
 db.examDate=value||null;db.review=rebuildReview(db.history,db.review,db.examDate);save();home()
}
function persistCloudLocal(){localStorage.setItem(key,JSON.stringify(db))}
function hasGuestData(g){return g.questions.some(q=>q.kind==='Original')||g.history.length>0||g.questions.some(q=>q.kind==='Practice'&&!/^\d+$/.test(q.id))}
async function cloudActivate(u){
 if(!u?.id)throw Error('User identity not verified');
 const newKey=guestKey+'.account.'+u.id;
 const account=readLocal(newKey);
 offlineOwner=null;
 try{const marker=storageJSON(OFFLINE_KEY);if(marker&&marker.uid!==u.id)clearOfflineConsent();else renewOfflineConsent(u.id)}catch(e){}
 cloudUser=u;key=newKey;db=account;db.review=rebuildReview(db.history,db.review,db.examDate);stopExamTimer();session=null;cloudReady=true;cloudSet('Not synced yet');
}
async function cloudMigrate(){
 if(!cloudUser||cloudBusy)return;
 let g=readLocal(guestKey);if(!hasGuestData(g)){alert('No unmerged local course or answers on this device.');return}
 if(!confirm('Merge the local course and answers into this signed-in account? Existing cloud answers will not be deleted.'))return;
 cloudBusy=true;
 try{
 let questions=mergeQuestions(db.questions,g.questions),history=mergeHistory(await normalizeHistory(db.history),await normalizeHistory(g.history));
 let nextDb={...db,questions,history,links:mergeLinks(questions,db.links,g.links),review:rebuildReview(history,{...g.review,...db.review},db.examDate)};
 localStorage.setItem(key,JSON.stringify(nextDb));db=nextDb;
 // Retain a recovery copy under the account, never expose it in the signed-out guest view.
 localStorage.setItem(key+'.migration-backup',JSON.stringify(g));localStorage.removeItem(guestKey);
 cloudSet('Local course merged; sync pending');
 }catch(e){cloudSet(e.message);alert(e.message);return}finally{cloudBusy=false}
 await cloudSyncClick();
}
async function cloudLogin(){
 if(cloudBusy||offlineOwner)return;if(offlineNetwork()){alert('Connect to the internet to sign in.');return}cloudBusy=true;
 let email=$('cloud-email').value.trim(),password=$('cloud-password').value;$('cloud-password').value='';
 cloudSet('Signing in...');
 try{let c=await cloudGetClient();let {data,error}=await c.auth.signInWithPassword({email,password});password='';if(error)throw error;
 let verified=await c.auth.getUser();if(verified.error||!verified.data.user||verified.data.user.id!==data.user?.id)throw Error('Could not verify account');
 await cloudActivate(verified.data.user);home();cloudPage();
 }catch(e){cloudSet(e.message||'Sign-in failed');return}finally{password='';cloudBusy=false}
 await cloudSyncClick();
 if(cloudUser&&hasGuestData(readLocal(guestKey)))await cloudMigrate();
}

function mergeLinks(questions,...sets){
 const byId=new Map(questions.map(q=>[q.id,q])),out=new Map();
 for(const arr of sets){if(!Array.isArray(arr))continue;for(const l of arr){if(!l||byId.get(l.original_id)?.kind!=='Original'||byId.get(l.practice_id)?.kind!=='Practice')continue;const row={original_id:l.original_id,practice_id:l.practice_id};out.set(JSON.stringify([row.original_id,row.practice_id]),row)}}
 return [...out.values()];
}
function packageKey(q){return JSON.stringify([q.question.trim().replace(/\s+/g,' ').toLowerCase(),q.options.map(x=>x.trim().replace(/\s+/g,' ').toLowerCase()).sort()])}
function mergeChatPackage(base,p){
 if(!p||p.format!=='study-lab-package-v1'||!Array.isArray(p.questions)||!p.questions.length||p.questions.length>100||!Array.isArray(p.links)||p.links.length>500)throw Error('Expected a Study Lab package with questions and links.');
 const qs=[...base.questions],ids=new Map(qs.map(q=>[q.id,q])),content=new Map(qs.map(q=>[packageKey(q),q])),seenIds=new Set();
 let added=0,duplicates=0;
 for(const raw of p.questions){
  if(!valid(raw)||typeof raw.id!=='string'||!/^[-A-Za-z0-9_]{1,100}$/.test(raw.id)||seenIds.has(raw.id)||typeof raw.example!=='string'||!raw.example.trim()||!raw.memory.trim())throw Error('Invalid question, repeated ID or missing explanation/example.');
  seenIds.add(raw.id);
  if(raw.kind!=='Original')continue;
  const q=qData(raw),idMatch=ids.get(q.id),match=content.get(packageKey(q));
  if(idMatch&&(!match||idMatch.id!==match.id))throw Error('Question ID conflicts with existing content: '+q.id);
  if(match){if(match.kind!==q.kind||match.options[match.correct].trim().replace(/\s+/g,' ').toLowerCase()!==q.options[q.correct].trim().replace(/\s+/g,' ').toLowerCase())throw Error('Existing question has a different answer or type. No changes made.');duplicates++;continue}
  qs.push(q);ids.set(q.id,q);content.set(packageKey(q),q);added++;
 }
 if(!added&&!duplicates)throw Error('The package contains no original course questions.');
 const links=mergeLinks(qs,base.links);
 return {data:{...base,questions:qs,links},added,duplicates};
}
async function importChatPackage(){
 const box=$('chat-package'),status=$('chat-package-status');
 if(!cloudUser||!cloudReady){status.textContent='Sign in first to save to your private cloud account.';return}
 if(cloudBusy){status.textContent='Sync is running. Try again after it finishes.';return}
 try{
  if(box.value.length>1000000)throw Error('Package too large.');
  const result=mergeChatPackage(db,JSON.parse(box.value));
  if(!confirm('Add '+result.added+' new questions and keep '+result.duplicates+' existing matches?'))return;
  localStorage.setItem(key,JSON.stringify(result.data));db=result.data;box.value='';
  status.textContent=result.added+' questions added, '+result.duplicates+' duplicates skipped. Syncing…';
  await cloudSyncClick(false);
  status.textContent=result.added+' questions added, '+result.duplicates+' duplicates skipped. '+cloudStatus;
 }catch(e){status.textContent=e.message||'Import failed.'}
}

async function cloudRead(table,columns,order,secondary){
 let all=[];for(let offset=0;;offset+=500){let query=cloudClient.from(table).select(columns).eq('user_id',cloudUser.id).order(order,{ascending:true});if(secondary)query=query.order(secondary,{ascending:true});let {data,error}=await query.range(offset,offset+499);if(error)throw error;all.push(...data);if(data.length<500)return all}
}
async function cloudWrite(table,rows,onConflict,ignoreDuplicates=true){
 for(let i=0;i<rows.length;i+=100){let {error}=await cloudClient.from(table).upsert(rows.slice(i,i+100),{onConflict,ignoreDuplicates});if(error)throw error}
}
function cloudQueue(){
 if(offlineOwner){cloudSet('Offline · answers saved locally');return}
 if(!cloudUser||!cloudReady)return;
 if(offlineNetwork()){cloudSet('Offline · sync pending');return}cloudAgain=true;clearTimeout(cloudTimer);
 if(!cloudBusy)cloudTimer=setTimeout(()=>cloudSyncClick(false),1200);
}
async function cloudSyncClick(refresh=true){
 if(offlineOwner)return reconnectOfflineAccount();
 if(!cloudUser||!cloudReady)return;
 if(offlineNetwork()){cloudSet('Offline · sync pending');return}if(cloudBusy){cloudAgain=true;return}
 cloudBusy=true;cloudAgain=false;clearTimeout(cloudTimer);cloudSet('Syncing…');
 const uid=cloudUser.id,accountKey=key;
 try{
 let auth=await cloudClient.auth.getUser();if(auth.error||auth.data.user?.id!==uid)throw Error('Account verification failed. Sign in again before syncing.');
 renewOfflineConsent(uid);
 let remoteQ=(await cloudRead('questions',QUESTION_COLUMNS,'id')).map(cloudQuestion);
 let remoteA=(await cloudRead('attempts','id,question_id,selected,is_correct,answered_at,guessed','id')).map(h=>({id:h.question_id,selected:h.selected,ok:h.is_correct,time:Date.parse(h.answered_at),attemptId:h.id,guessed:h.guessed===true}));
 let remoteR=await cloudRead('review_schedule','question_id,stage,next_review','question_id');
 let remoteL=await cloudRead('question_links','original_id,practice_id','original_id','practice_id');
 let history=mergeHistory(await normalizeHistory(db.history),await normalizeHistory(remoteA));
 history=mergeHistory(await normalizeHistory(db.history),history);
 if(key!==accountKey||cloudUser.id!==uid)throw Error('Account changed');
 let plan=planQuestionSync(db.questions,remoteQ,db.questionSyncBase);
 applyQuestionPlan(plan);db.history=mergeHistory(db.history.filter(h=>h.attemptId),history);
 db.links=mergeLinks(db.questions,db.links,remoteL);
 let reviews={...Object.fromEntries(remoteR.map(x=>[x.question_id,{stage:x.stage,due:Date.parse(x.next_review)}])),...db.review};
 db.review=rebuildReview(db.history,reviews,db.examDate);persistCloudLocal();
 const confirmed=new Map(remoteQ.map(q=>[q.id,q])),base=new Map(Object.entries(plan.base)),problems=[];
 function accept(row){confirmed.set(row.id,row);base.set(row.id,qData(row))}
 // A bad question must not prevent other questions or historical answers
 // from reaching the cloud. Try batches first, isolate failures per row.
 for(let i=0;i<plan.inserts.length;i+=100){
  const batch=plan.inserts.slice(i,i+100);
  try{for(const row of await insertCloudQuestions(uid,batch))accept(row)}
  catch(e){
   for(const q of batch)try{for(const row of await insertCloudQuestions(uid,[q]))accept(row)}
   catch(e){problems.push('Question insert failed: '+q.id)}
  }
 }
 for(const change of plan.updates){
  try{accept(await updateCloudQuestion(uid,change.local,change.remote))}
  catch(e){problems.push('Question update pending: '+change.local.id)}
 }
 // Ignored duplicate inserts and compare-and-swap misses need a fresh cloud
 // snapshot before we decide whether either version can safely be used.
 if(plan.inserts.some(q=>!confirmed.has(q.id))||problems.length){
  try{for(const row of (await cloudRead('questions',QUESTION_COLUMNS,'id')).map(cloudQuestion))confirmed.set(row.id,row)}
  catch(e){problems.push('Question verification pending')}
 }
 plan=planQuestionSync(db.questions,[...confirmed.values()],Object.fromEntries(base));
 applyQuestionPlan(plan);
 // Re-read answers after the question writes: answers made while awaiting
 // network requests remain local and are included rather than overwritten.
 const normalized=await normalizeHistory(db.history);db.history=mergeHistory(db.history.filter(h=>h.attemptId),mergeHistory(normalized,history));
 db.review=rebuildReview(db.history,db.review,db.examDate);
 db.links=mergeLinks(db.questions,db.links,remoteL);persistCloudLocal();
 const qIds=new Set(confirmed.keys()),ra=new Set(remoteA.map(h=>h.attemptId));
 const currentHistory=[...db.history],currentQuestions=[...db.questions],currentReview=rebuildReview(currentHistory,db.review);
 if(currentHistory.some(h=>!qIds.has(h.id)))problems.push('Some answers await their question upload');
 // Upload independent attempts before links and review metadata.
 await cloudWrite('attempts',currentHistory.filter(h=>qIds.has(h.id)&&!ra.has(h.attemptId)).map(h=>({user_id:uid,id:h.attemptId,question_id:h.id,selected:h.selected,is_correct:h.ok,answered_at:new Date(h.time).toISOString(),guessed:h.guessed===true?true:null})),'user_id,id');
 // Update only the new guess flag, never the original historical answer.
 const remoteAttempts=new Map(remoteA.map(h=>[h.attemptId,h]));
 for(const h of currentHistory.filter(h=>qIds.has(h.id)&&h.guessed===true&&remoteAttempts.get(h.attemptId)?.guessed!==true)){
  try{const {data,error}=await cloudClient.from('attempts').update({guessed:true}).eq('user_id',uid).eq('id',h.attemptId).select('id,guessed');if(error||data?.length!==1||data[0].guessed!==true)throw Error('Guess update not confirmed')}
  catch(e){problems.push('Guess update pending: '+h.attemptId)}
 }
 let links=mergeLinks(currentQuestions,db.links,Object.entries(linksByCourseId).flatMap(([original_id,ids])=>ids.map(practice_id=>({original_id,practice_id}))));
 let remoteLinkKeys=new Set(remoteL.map(l=>JSON.stringify([l.original_id,l.practice_id])));
 await cloudWrite('question_links',links.filter(l=>qIds.has(l.original_id)&&qIds.has(l.practice_id)&&!remoteLinkKeys.has(JSON.stringify([l.original_id,l.practice_id]))).map(l=>({...l,user_id:uid})),'user_id,original_id,practice_id');
 let byR=new Map(remoteR.map(r=>[r.question_id,r]));
 await cloudWrite('review_schedule',Object.entries(currentReview).filter(([id,r])=>qIds.has(id)&&Number.isFinite(r.due)&&(!byR.has(id)||byR.get(id).stage!==r.stage||Date.parse(byR.get(id).next_review)!==r.due)).map(([id,r])=>({user_id:uid,question_id:id,stage:r.stage,next_review:new Date(r.due).toISOString()})),'user_id,question_id',false);
 const messages=[];
 if(plan.conflicts.length)messages.push(plan.conflicts.length+' question conflict(s) — open Cloud account');
 if(plan.blocked.length)messages.push(plan.blocked.length+' duplicate question ID(s) need attention');
 if(problems.some(p=>p.startsWith('Guess update pending:')))messages.push('guess upload pending');
 if(plan.inserts.length||plan.updates.length||problems.length||cloudAgain)messages.push('changes pending');
 cloudSet(messages.length?'Sync pending: '+messages.join('; '):'Synced');
 renderQuestionConflicts();
 if(refresh&&!session){if(page==='Home')home();else if(page==='Cloud')cloudPage();else if(page==='Mistakes')mistakes();else if(page==='Bank')bank()}
 if(!session&&page==='New')newQuestions();
 }catch(e){cloudSet('Sync pending: '+(e.message||'Connection failed'));renderQuestionConflicts();if(refresh)alert(cloudStatus)}
 finally{cloudBusy=false;if(cloudAgain){clearTimeout(cloudTimer);cloudTimer=setTimeout(()=>cloudSyncClick(false),1500)}}
}
async function cloudLogout(){
 if(offlineNetwork()){alert('Connect to the internet to sign out. You can disable future offline startup in Offline study settings.');return}
 if(cloudBusy){alert('Sync is in progress. Try signing out again when it finishes.');return}
 if(!cloudUser)return;
 await cloudSyncClick(false);
 if(cloudStatus!=='Synced'&&!confirm('Some data may not have synced. Sign out anyway? Your account cache will stay on this device.'))return;
 cloudBusy=true;try{let {error}=await cloudClient.auth.signOut({scope:'local'});if(error)throw error;try{clearOfflineConsent()}catch(e){}clearTimeout(cloudTimer);cloudAgain=false;cloudUser=null;cloudReady=false;key=guestKey;db=readLocal(key);stopExamTimer();session=null;cloudSet('Local mode');home()}catch(e){cloudSet(e.message);alert(e.message)}finally{cloudBusy=false}
}
async function cloudBoot(){
 if(offlineNetwork()){
  if(!restoreOfflineAccount())cloudSet('Offline · guest mode');
  db.review=rebuildReview(db.history,db.review,db.examDate);home();cloudHeader();return
 }
 // Online failures never unlock the local account cache automatically.
 try{if(localStorage.getItem(AUTH_KEY)){let c=await cloudGetClient();let {data,error}=await c.auth.getUser();if(!error&&data.user)await cloudActivate(data.user)}}catch(e){cloudSet('Local mode')}
 db.review=rebuildReview(db.history,db.review,db.examDate);home();cloudHeader();if(cloudUser)await cloudSyncClick();
}
window.addEventListener('online',()=>{if(offlineOwner)reconnectOfflineAccount();else if(cloudUser)cloudSyncClick(false)});
window.addEventListener('offline',()=>{if(cloudUser||offlineOwner)cloudSet('Offline · sync pending')});
window.addEventListener('storage',e=>{
 if(!offlineOwner||e.key!==AUTH_KEY&&e.key!==OFFLINE_KEY&&e.key!==null)return;
 if(!offlineConsent(offlineOwner))leaveOfflineAccount('Offline cache locked. Sign in online.');
});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){
 if(offlineOwner&&!offlineConsent(offlineOwner)){leaveOfflineAccount('Offline access expired. Sign in online.');return}
 if(session?.mode==='Exam')tickExam();
 if(offlineOwner&&!offlineNetwork())reconnectOfflineAccount();else if(cloudUser&&!session)cloudSyncClick(false)
}});

cloudBoot();
if('serviceWorker' in navigator && location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(console.warn);
