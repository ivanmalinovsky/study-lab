
const APP_VERSION='4.2.2';
const seed=[];

const guestKey='insuranceTrainer.v1';let key=guestKey;let db;try{db=JSON.parse(localStorage.getItem(key))}catch(e){}if(!db||!Array.isArray(db.questions))db={questions:seed,history:[],review:{}};db.history??=[];db.review??={};db.links??=[];let session=null,page='Home';const $=id=>document.getElementById(id);const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={home:'<path d="m3 10 9-7 9 7v10H3zM9 20v-7h6v7"/>',book:'<path d="M12 5v15M3 4h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5v15h-5a4 4 0 0 0-4 2 4 4 0 0 0-4-2H3z"/>',plus:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',backup:'<path d="M4 7h16v14H4zM3 3h18v4H3zM9 12h6"/>',exam:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v4H9zM9 11h6M9 15h6"/>',retry:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',arrow:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m6 9 6 6 6-6"/>',check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',x:'<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',chart:'<path d="M4 20V4M4 20h16M8 16l4-6 4 3 4-7"/>'};const icon=n=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[n]||''}</svg>`;
function save(){try{localStorage.setItem(key,JSON.stringify(db));cloudQueue();return true}catch(e){alert('Local storage unavailable. Export your backup before closing.');return false}}function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}function latest(id){return db.history.filter(h=>h.id===id).at(-1)}function due(q){return !db.review[q.id]||db.review[q.id].due<=Date.now()}function stats(){return {total:db.questions.length,attempts:db.history.length,correct:db.history.filter(h=>h.ok).length,wrong:db.questions.filter(q=>latest(q.id)?.ok===false).length,due:db.questions.filter(due).length}}function setPage(p){page=p;$('nav').innerHTML=[['Home','home','Study'],['Mistakes','retry','Mistakes'],['Bank','book','Library'],['Backup','backup','Backup']].map(([n,i,l])=>`<button class="${p===n?'active':''}" onclick="go('${n}')" ${p===n?'aria-current="page"':''}>${icon(i)}<span>${l}</span></button>`).join('')}function go(p){if(session&&session.i<session.items.length&&!confirm('Leave this session? Completed practice answers are saved. Unfinished exam answers are discarded.'))return;session=null;({Home:home,Mistakes:mistakes,Bank:bank,New:newQuestions,Add:()=>edit(),Backup:backup,Cloud:cloudPage}[p])();window.scrollTo(0,0)}
function courseQuestions(){return db.questions.filter(q=>q.kind==='Original')}
function pendingCourse(){return courseQuestions().filter(q=>latest(q.id)?.ok===false)}
function courseStats(){let ids=new Set(courseQuestions().map(q=>q.id)),h=db.history.filter(x=>ids.has(x.id));return {total:ids.size,answered:courseQuestions().filter(q=>latest(q.id)).length,attempts:h.length,correct:h.filter(x=>x.ok).length,wrong:pendingCourse().length}}
const linksByCourseId={'1':['46'],'2':['47','45'],'3':['33','28'],'4':['35','48'],'5':['48','35'],'6':['29','30'],'7':['27','33'],'8':['34'],'9':['49','44'],'10':['45','47'],'11':['50','39'],'12':['49','44'],'13':['42','51'],'14':['31','32'],'15':['35','48'],'16':['49','44','40'],'17':['45','47'],'18':['48','43'],'19':['27','28','33'],'20':['47','45'],'21':['36','52'],'22':['49','44'],'23':['36','52'],'24':['47','45'],'25':['49','44'],'26':['51','42']};
function related(q){let pool=db.questions.filter(x=>x.kind==='Practice');let ids=[...(linksByCourseId[q.id]||[]),...(db.links||[]).filter(l=>l.original_id===q.id).map(l=>l.practice_id)];let direct=pool.filter(x=>ids.includes(x.id));return direct.length?direct:pool.filter(x=>x.topic===q.topic)}
function home(){setPage('Home');let s=courseStats(),extra=db.questions.filter(q=>q.kind==='Practice').length;let dueCount=courseQuestions().filter(q=>latest(q.id)&&due(q)).length;let practiceCount=new Set(pendingCourse().flatMap(q=>related(q).map(x=>x.id))).size;$('view').innerHTML=`<section class="hero"><div><div class="eyebrow">YOUR OFFICIAL COURSE QUESTIONS</div><h1>Learn it.<br>Own it.</h1><p>Tap an answer to see the result and explanation immediately. Use Exam mode for a test without hints.</p><button class="primary" onclick="${s.total?'start(\'Practice\')':'go(\'Backup\')'}">${s.total?'Start course test':'Import course questions'} ${icon('arrow')}</button></div><div class="hero-art" aria-hidden="true"><svg viewBox="0 0 200 180" fill="none"><rect x="40" y="15" width="130" height="150" rx="22" transform="rotate(9 40 15)" fill="#bca9ff"/><rect x="25" y="20" width="130" height="150" rx="22" fill="#fff"/><path d="M48 52h75M48 69h45" stroke="#b8a9e4" stroke-width="7" stroke-linecap="round"/><rect x="48" y="89" width="85" height="25" rx="9" fill="#e7e0ff"/><path d="m60 101 6 6 11-13" stroke="#6846e9" stroke-width="4" stroke-linecap="round"/><rect x="48" y="124" width="85" height="25" rx="9" fill="#ddf6e9"/></svg></div></section>
${!s.total?`<div class="panel import-callout"><h3>Your course isn't imported yet</h3><p>The online starter bank has ${extra} extra questions. Import your personal course JSON once on this device to unlock the mandatory test. Your original course stays private.</p><button class="primary wide" onclick="go('Backup')">Import original questions</button></div>`:''}
<div class="stats">${[['book','Course questions',s.total],['target','Course accuracy',s.attempts?Math.round(100*s.correct/s.attempts)+'%':'—'],['check','Covered',s.answered+'/'+s.total]].map(([i,a,b])=>`<div class="stat"><div class="stat-icon">${icon(i)}</div><strong>${b}</strong><small>${a}</small></div>`).join('')}</div>
<div class="panel">
<h2>New Questions</h2>
<p class="muted">Find recently added questions and unanswered course questions.</p>
<button onclick="go('New')">Open New Questions ${icon('arrow')}</button>
</div>
<div class="sectionhead"><h2>Learn from mistakes</h2><small>${s.wrong} to fix</small></div><div class="modegrid">
<button class="mode" onclick="go('Mistakes')"><span class="tileicon">${icon('retry')}</span><span><strong>My mistakes</strong><small>${s.wrong} original questions to fix</small></span><span class="arrow">${icon('arrow')}</span></button>
<button class="mode" onclick="start('Targeted')"><span class="tileicon">${icon('bolt')}</span><span><strong>Train weak topics</strong><small>${practiceCount} related questions · extra practice</small></span><span class="arrow">${icon('arrow')}</span></button>
<button class="mode" onclick="start('Due')"><span class="tileicon">${icon('clock')}</span><span><strong>Daily review</strong><small>${dueCount} course questions due</small></span><span class="arrow">${icon('arrow')}</span></button>
<button class="mode" onclick="start('Exam')"><span class="tileicon">${icon('exam')}</span><span><strong>Exam mode</strong><small>No hints · explanations after the exam</small></span><span class="arrow">${icon('arrow')}</span></button></div>
<details class="panel filters"><summary>Answer settings ${icon('down')}</summary><label><input type="checkbox" id="mix" checked> Shuffle answer choices</label><p class="muted">Start course test shows explanations after every answer. Exam mode shows them at the end. Both use all original questions; extra questions never count toward your course score.</p></details>
<div class="sectionhead"><h2>Course progress</h2><small>By topic</small></div><div class="panel">${[...new Set(courseQuestions().map(q=>q.topic))].sort().map(t=>{let qs=courseQuestions().filter(q=>q.topic===t),done=qs.filter(q=>latest(q.id)?.ok===true).length,pct=Math.round(100*done/qs.length);return `<div class="topicrow"><div>${esc(t)}<span class="sub">${done} / ${qs.length} currently correct</span></div><div class="track"><i style="width:${pct}%"></i></div><b>${pct}%</b></div>`}).join('')||'<p class="muted">Import your course to get started.</p>'}</div>
<div class="note">${cloudUser?'Cloud account connected. Sync status: '+esc(cloudStatus):'Progress is local until you sign in.'} Extra practice is separate from your course results.</div>`}
function runSession(list,mode){if(!list.length){alert(mode==='Targeted'?'No related practice is available for your current mistakes.':'No questions available for this session. Import the course or complete a test first.');return}let mix=$('mix')?.checked??true;session={mode,i:0,items:list.map(q=>({q,order:mix?shuffle(q.options.map((_,i)=>i)):q.options.map((_,i)=>i),selected:null})),locked:false,recorded:false};setPage(mode==='Mistakes'?'Mistakes':'Home');render();window.scrollTo(0,0)}
function start(mode){let qs=courseQuestions();if(mode==='Targeted'){let ids=new Set(pendingCourse().flatMap(q=>related(q).map(x=>x.id)));return runSession(shuffle(db.questions.filter(q=>q.kind==='Practice'&&ids.has(q.id))),mode)}if(mode==='Mistakes')qs=pendingCourse();if(mode==='Due')qs=qs.filter(q=>latest(q.id)&&due(q));if(mode==='Negative')qs=qs.filter(q=>/\b(EXCEPT|NOT|FALSE)\b/i.test(q.question));if(!qs.length&&['Exam','Practice'].includes(mode)){backup();return}runSession(qs,mode)}
function mistakes(){setPage('Mistakes');let qs=pendingCourse(),past=courseQuestions().filter(q=>db.history.some(h=>h.id===q.id&&!h.ok)&&latest(q.id)?.ok===true);$('view').innerHTML=`<div class="panel"><div class="eyebrow">PERSONAL ERROR BANK</div><h2>My mistakes</h2><p>${qs.length} unresolved course questions. Review the explanation or retake them. Corrected mistakes stay in your history.</p><div class="row"><button class="primary" ${qs.length?'':'disabled'} onclick="start('Mistakes')">Retake mistakes</button><button ${qs.some(q=>related(q).length)?'':'disabled'} onclick="start('Targeted')">Train weak topics</button></div></div><div class="panel resultlist"><h2>Needs review</h2>${qs.map(q=>reviewItem(q,latest(q.id)?.selected)).join('')||'<p class="muted">No unresolved course mistakes.</p>'}</div>${past.length?`<div class="panel resultlist"><h2>Corrected mistakes · ${past.length}</h2>${past.map(q=>reviewItem(q,db.history.filter(h=>h.id===q.id&&!h.ok).at(-1)?.selected)).join('')}</div>`:''}`;window.scrollTo(0,0)}
function reviewItem(q,selected){return `<details class="review-item"><summary>${esc(q.question)} <span class="muted">· Explanation</span></summary><p class="muted">Your answer: ${esc(q.options[selected]??'Not recorded')}</p><p><b>Correct: ${esc(q.options[q.correct])}</b></p>${explanation(q)}${q.kind==='Original'&&selected!==q.correct&&related(q).length?`<button class="primary wide" onclick="learnFor('${esc(q.id)}')">Learn this topic · ${related(q).length} extra questions</button>`:''}</details>`}
function learnFor(id){let q=db.questions.find(q=>q.id===id);if(q)runSession(shuffle(related(q)),'Targeted')}
function retryWrong(){let qs=session?.items.filter(it=>it.selected!==it.q.correct).map(it=>it.q)||[];runSession(qs,qs.every(q=>q.kind==='Original')?'Mistakes':'Targeted')}
function newAttemptId(){if(typeof crypto.randomUUID==='function')return crypto.randomUUID();let b=crypto.getRandomValues(new Uint8Array(16));b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;let s=Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');return [s.slice(0,8),s.slice(8,12),s.slice(12,16),s.slice(16,20),s.slice(20)].join('-')}
function record(q,selected){let ok=selected===q.correct;db.history.push({id:q.id,ok,selected,time:Date.now(),attemptId:newAttemptId()});let r=db.review[q.id]||{stage:0};let stage=ok?Math.min(r.stage+1,3):0;let days=ok?[1,1,3,7][stage]:1;db.review[q.id]={stage,due:Date.now()+days*86400000};save()}
function explanation(q){return `<h3>Why each answer?</h3>${q.options.map((a,i)=>`<div class="feedback ${i===q.correct?'good':''}"><strong>${i===q.correct?'✓ Correct · ':'Incorrect · '}${esc(a)}</strong>${esc(q.explanations[i])}</div>`).join('')}<div class="memory"><div class="eyebrow">REMEMBER THIS</div><p>${esc(q.memory)}</p></div>${q.example?`<p><strong>Example:</strong> ${esc(q.example)}</p>`:''}`}
function render(){let s=session;if(s.i>=s.items.length){finish();return}let it=s.items[s.i],q=it.q,exam=s.mode==='Exam';$('view').innerHTML=`<div class="quiz"><div class="quiztop"><button aria-label="Leave session" onclick="go('Home')">×</button><progress max="${s.items.length}" value="${s.i+(s.locked?1:0)}"></progress><small>${s.i+1} / ${s.items.length}</small></div><div class="panel"><div class="chips"><span class="chip">${esc(s.mode==='Practice'?'Course test · '+APP_VERSION:s.mode)}</span><span class="chip neutral">${esc(q.topic)}</span><span class="chip neutral">${esc(q.kind)}</span></div><h2 class="question">${esc(q.question)}</h2>${!exam&&!s.locked?'<p class="muted">Tap an answer for immediate feedback.</p>':''}<div class="options">${it.order.map((i,j)=>`<button class="option ${it.selected===i?'selected':''} ${s.locked?(i===q.correct?'good':it.selected===i?'bad':''):''}" ${s.locked?'disabled':''} aria-pressed="${it.selected===i}" onclick="choose(${i})"><span class="letter">${String.fromCharCode(65+j)}</span><span>${esc(q.options[i])}</span></button>`).join('')}</div>${s.locked?`<div id="answer-feedback" class="verdict ${it.selected===q.correct?'':'wrong'}">${icon(it.selected===q.correct?'check':'x')}<div><b>${it.selected===q.correct?'Nice work!':'Not quite.'}</b><small>${'Correct answer: '+esc(q.options[q.correct])}</small></div></div>${s.feedbackSaveError?'<p role="alert">This answer could not be saved. Export a backup and report this issue.</p>':''}${explanation(q)}<button class="primary wide" onclick="next()">Continue ${icon('arrow')}</button>`:`<button class="primary wide" ${it.selected===null?'disabled':''} onclick="submit()">${exam?(s.i===s.items.length-1?'Finish exam':'Next question'):'Check answer'}</button>`}</div></div>`}function choose(i){let s=session;if(!s||s.locked||s.i>=s.items.length)return;let it=s.items[s.i];if(!Number.isInteger(i)||i<0||i>=it.q.options.length)return;it.selected=i;if(s.mode==='Exam')render();else submit()}function submit(){let s=session,it=s.items[s.i];if(it.selected===null||s.locked)return;if(s.mode==='Exam'){next();return}s.locked=true;try{record(it.q,it.selected)}catch(e){s.feedbackSaveError=true;console.error('Answer could not be recorded',e)}render();$('answer-feedback')?.scrollIntoView?.({block:'start',behavior:'auto'})}function next(){session.i++;session.locked=false;session.feedbackSaveError=false;render();window.scrollTo(0,0)}function finish(){let s=session;if(s.mode==='Exam'&&!s.recorded){s.items.forEach(it=>record(it.q,it.selected));s.recorded=true}let wrong=s.items.filter(it=>it.selected!==it.q.correct),good=s.items.length-wrong.length,pct=Math.round(100*good/s.items.length),isCourse=s.items.every(it=>it.q.kind==='Original');$('view').innerHTML=`<div class="quiz"><div class="panel finish"><div class="eyebrow">${isCourse?'COURSE RESULTS':'EXTRA PRACTICE RESULTS'}</div><h2>${pct>=80?'Session complete.':'Review and try again.'}</h2><div class="score-ring" style="--score:${pct}"><div>${pct}%<small>accuracy</small></div></div><p>${good} correct · ${wrong.length} incorrect · ${s.items.length} total</p>${wrong.length?`<button class="primary wide" onclick="retryWrong()">Retake ${wrong.length} missed questions</button>`:''}<p><button class="wide" onclick="retry()">Repeat full session</button></p><p><button class="wide" onclick="session=null;home();window.scrollTo(0,0)">Back to study</button></p></div>${wrong.length?`<div class="panel resultlist"><h2>What went wrong</h2><p class="muted">Open a missed question to see why every answer is right or wrong, an example and a memory rule.</p>${wrong.map(it=>reviewItem(it.q,it.selected)).join('')}</div>`:''}<div class="panel resultlist"><h2>Correct answers · ${good}</h2>${s.items.filter(it=>it.selected===it.q.correct).map(it=>reviewItem(it.q,it.selected)).join('')||'<p class="muted">None this time.</p>'}</div></div>`;window.scrollTo(0,0)}
function retry(){let s=session;session={mode:s.mode,i:0,locked:false,items:shuffle(s.items).map(it=>({q:it.q,order:shuffle(it.order),selected:null}))};render();window.scrollTo(0,0)}
const NEW_QUESTION_WINDOW_MS = 14 * 86400000;

function recentQuestions() {
  return db.questions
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
  return related(q).filter(item => item.id !== q.id);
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
    <small>${esc(q.topic)} · ${esc(q.kind)}${date}</small></span>${icon('down')}</summary>
    <div class="inside">${explanation(q)}
      <button onclick="studyQuestion(${id})">Study Question</button>
      <button onclick="practiceTopic(${id})" ${practice.length ? '' : 'disabled'}>Practice This Topic</button>
      ${showDate || page !== 'Bank' ? '' : `<button onclick="edit(${id})">Edit question</button>`}
    </div></details>`;
}

function bank(){setPage('Bank');$('view').innerHTML=`<div class="panel"><div class="eyebrow">YOUR COLLECTION</div><h2>Question library</h2><p class="muted">Browse your questions, revisit explanations, or add new material.</p><button class="primary" onclick="edit()">${icon('plus')} Add question</button><div class="searchwrap"><input id="search" aria-label="Search questions" placeholder="Search questions or topics" oninput="listBank()"><select id="bankkind" aria-label="Source" onchange="listBank()"><option value="Original" selected>Course questions</option><option value="Practice">Extra practice</option><option value="">All sources</option></select></div><small id="bankcount"></small><div id="list"></div></div>`;listBank()}function listBank(){let term=$('search').value.toLowerCase(),kind=$('bankkind').value,qs=db.questions.filter(q=>(q.question+' '+q.topic).toLowerCase().includes(term)&&(!kind||q.kind===kind));$('bankcount').textContent=qs.length+' questions';$('list').innerHTML=qs.length?qs.map(q=>questionCard(q)).join(''):'<div class="empty">No questions match your search.</div>'}
function edit(id){setPage('Add');let q=db.questions.find(q=>q.id===id)||{topic:'Risk',question:'',options:['','','',''],correct:0,explanations:['','','',''],memory:'',example:'',kind:'Original'};$('view').innerHTML=`<div class="panel"><div class="eyebrow">YOUR COLLECTION</div><h2>${id?'Edit':'Add'} question</h2><p class="muted">Build your personal study library, one question at a time.</p><label>Topic <input id="et" value="${esc(q.topic)}"></label><label>Source <select id="ek"><option ${q.kind==='Original'?'selected':''}>Original</option><option ${q.kind==='Practice'?'selected':''}>Practice</option></select></label><label>Question<textarea id="eq">${esc(q.question)}</textarea></label><label>Options (one per line)<textarea id="eo">${esc(q.options.join('\n'))}</textarea></label><label>Correct option number (1–4) <input type="number" min="1" max="4" id="ec" value="${q.correct+1}"></label><label>Explanations (one per option, same order)<textarea id="ee">${esc(q.explanations.join('\n'))}</textarea></label><label>Memory rule<textarea id="em">${esc(q.memory)}</textarea></label><label>Example (optional)<textarea id="ex">${esc(q.example||'')}</textarea></label><button class="primary" onclick="storeEdit('${id||''}')">Save question</button></div>`}function valid(q){return q&&typeof q.question==='string'&&q.question.trim()&&typeof q.topic==='string'&&q.topic.trim()&&Array.isArray(q.options)&&q.options.length>=2&&q.options.length<=4&&q.options.every(x=>typeof x==='string'&&x.trim())&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.options.length&&Array.isArray(q.explanations)&&q.explanations.length===q.options.length&&q.explanations.every(x=>typeof x==='string'&&x.trim())&&typeof q.memory==='string'&&['Original','Practice'].includes(q.kind)}function storeEdit(id){let q={id:id||'q'+Date.now(),topic:$('et').value.trim(),kind:$('ek').value,question:$('eq').value.trim(),options:$('eo').value.split('\n').map(x=>x.trim()).filter(Boolean),correct:+$('ec').value-1,explanations:$('ee').value.split('\n').map(x=>x.trim()).filter(Boolean),memory:$('em').value,example:$('ex').value};if(!valid(q)){alert('Enter 2–4 options, matching explanations, and a valid answer number.');return}let i=db.questions.findIndex(x=>x.id===id);if(i<0)db.questions.push(q);else db.questions[i]={...db.questions[i],...q};save();bank()}
function backup(){setPage('Backup');$('view').innerHTML=`<div class="panel"><div class="eyebrow">YOUR DATA</div><h2>Backup & import</h2><p>Import your original course JSON using Merge questions. This unlocks the mandatory course test. Your course and progress are private on this device; export a full backup to move them to another device.</p><div class="row"><button onclick="download(false)">Export full backup</button><button onclick="download(true)">Export question bank</button></div><h3>Import from ChatGPT</h3><p>Paste a private Study Lab question package. Existing questions and answers will be kept.</p><textarea id="chat-package" placeholder="Paste JSON package here" autocomplete="off" spellcheck="false"></textarea><p><button class="primary wide" onclick="importChatPackage()">Add questions from ChatGPT</button></p><p id="chat-package-status" role="status" class="muted"></p><h3>Import file</h3><input type="file" id="file" accept=".json,application/json"><p><button onclick="importFile(false)">Merge questions</button> <button onclick="importFile(true)">Restore full backup</button></p><details><summary>JSON question format</summary><pre style="white-space:pre-wrap">${esc(JSON.stringify({topic:'Risk',kind:'Original',question:'Question text',options:['Choice A','Choice B'],correct:0,explanations:['Why A','Why B'],memory:'Memory rule',example:'Example'},null,2))}</pre><p>Correct uses zero-based numbering: 0 = first option.</p></details></div>`}function download(bankOnly){let blob=new Blob([JSON.stringify(bankOnly?db.questions:db,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=bankOnly?'insurance_questions.json':'insurance_backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}async function importFile(restore){try{let f=$('file').files[0];if(!f)throw Error('Select a JSON file.');let data=JSON.parse(await f.text()),qs=Array.isArray(data)?data:data.questions;if(!Array.isArray(qs)||!qs.every(valid))throw Error('Invalid question format.');if(restore){if(!Array.isArray(data.history)||!data.review||!qs.every(q=>typeof q.id==='string'&&/^[a-zA-Z0-9_-]+$/.test(q.id))||new Set(qs.map(q=>q.id)).size!==qs.length)throw Error('Full backup required.');if(!data.history.every(h=>h&&typeof h.id==='string'&&typeof h.ok==='boolean'&&Number.isFinite(h.time)))throw Error('Invalid history.');if(cloudUser){throw Error('Full replacement is disabled in cloud mode. Sign out first or merge questions instead.')}if(!confirm('Replace current questions and progress?'))return;db=data}else{for(let q of qs){if(db.questions.some(x=>x.question===q.question&&JSON.stringify(x.options)===JSON.stringify(q.options)))continue;db.questions.push({...q,id:typeof q.id==='string'&&/^[a-zA-Z0-9_-]+$/.test(q.id)&&!db.questions.some(x=>x.id===q.id)?q.id:'q'+Date.now()+'_'+db.questions.length})}}save();await loadSharedBank()}catch(e){alert(e.message)}}
async function loadSharedBank(){
 try {
 const response=await fetch('./questions.json',{cache:'no-cache'});
 if(!response.ok) throw Error('Question bank unavailable');
 const questions=await response.json();
 if(!Array.isArray(questions)||!questions.every(q=>valid(q)&&typeof q.id==='string'&&/^[a-zA-Z0-9_-]+$/.test(q.id))) throw Error('Invalid shared bank');
 let changed=false;
 for(const q of questions){
   if(db.questions.some(x=>x.id===q.id||x.question===q.question&&JSON.stringify(x.options)===JSON.stringify(q.options))) continue;
   db.questions.push(q);changed=true;
 }
 if(changed)save();
 }catch(e){console.warn('Shared bank unavailable. Using saved questions.',e)}
 home();
}

const SB_URL='https://sbimcawdabwyphxkihpe.supabase.co';
const SB_KEY='sb_publishable_L_-a9zz2QvYEUZzAQwPS8g_7rrxkF5v';
const AUTH_KEY='study-lab-auth-v4';
let cloudClient=null,cloudUser=null,cloudStatus='Local mode',cloudBusy=false,cloudTimer=null,cloudAgain=false,cloudReady=false,cloudSDK=null;
function cloudHeader(){let v=document.querySelector?.('.brand small');if(v)v.textContent='WASHINGTON P&C · v'+APP_VERSION;let b=$('cloud-account');if(b)b.textContent=cloudUser?'Cloud · '+cloudStatus:'Sign in';}
function cloudSet(s){cloudStatus=s;cloudHeader();let el=$('cloud-status');if(el)el.textContent=s}
function readLocal(k){try{let d=JSON.parse(localStorage.getItem(k));if(d&&Array.isArray(d.questions)&&Array.isArray(d.history)){d.review??={};d.links??=[];return d}}catch(e){}return {questions:[],history:[],review:{}}}
function cloudPage(){
 setPage('Cloud');$('view').innerHTML='<div class="panel"><div class="eyebrow">STUDY LAB '+APP_VERSION+'</div><h2>Cloud account</h2><p id="cloud-status" role="status">'+esc(cloudStatus)+'</p>'+
 (cloudUser?'<p>Signed in as '+esc(cloudUser.email||'your account')+'.</p><p>Questions and completed answers are merged, not replaced. Your cloud library is private to your account. On a shared device, sign out when finished.</p><div class="row"><button class="primary" onclick="cloudSyncClick()">Sync now</button><button onclick="cloudMigrate()">Merge this device’s local course</button><button onclick="cloudLogout()">Sign out</button></div>':
 '<p>Sign in with the email and password you created in Study Lab. Your existing local data stays on this device until you approve a merge.</p><form id="cloud-form"><label>Email<input id="cloud-email" type="email" autocomplete="username" required></label><label>Password<input id="cloud-password" type="password" autocomplete="current-password" required></label><button class="primary wide" type="submit">Sign in</button></form><p><a href="./reset.html">Forgot password?</a></p>')+
 '<p class="muted">Cloud access needs an internet connection. Keep a full backup until you have verified your course and results on both devices.</p></div>';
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
function mergeQuestions(a,b){let out=[...a],byId=new Map(a.map(q=>[q.id,q])),byText=new Map(a.map(q=>[qTextKey(q),q]));for(const q of b){if(!valid(q)||typeof q.id!=='string'||!/^[a-zA-Z0-9_-]+$/.test(q.id))throw Error('Invalid question data');let old=byId.get(q.id);if(old){if(!qEqual(old,q))throw Error('Question '+q.id+' differs between copies. Back up both copies before resolving the conflict.');if(Number.isFinite(Date.parse(q.created_at))&&q.created_at!==old.created_at)out[out.indexOf(old)]={...old,created_at:q.created_at};continue}if(byText.has(qTextKey(q)))throw Error('Duplicate question has different IDs. Back up both copies; no data was overwritten.');out.push(q);byId.set(q.id,q);byText.set(qTextKey(q),q)}return out}
async function legacyAttemptId(h,n){let bytes=new TextEncoder().encode(JSON.stringify([h.id,h.time,h.selected,h.ok,n]));let digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));digest[6]=(digest[6]&15)|80;digest[8]=(digest[8]&63)|128;let hex=Array.from(digest.slice(0,16),b=>b.toString(16).padStart(2,'0')).join('');return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20,32)].join('-')}
async function normalizeHistory(hs){let count=new Map(),out=[];for(let h of hs){if(typeof h.id!=='string'||!Number.isInteger(h.selected)||h.selected<0||typeof h.ok!=='boolean'||!Number.isFinite(h.time))throw Error('Invalid historical answer. Export your backup before changing it.');let tuple=JSON.stringify([h.id,h.time,h.selected,h.ok]),n=count.get(tuple)||0;count.set(tuple,n+1);let id=h.attemptId||await legacyAttemptId(h,n);if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id))throw Error('Invalid attempt ID');out.push({...h,attemptId:id})}return out}
function mergeHistory(a,b){let m=new Map();for(const h of [...a,...b]){let old=m.get(h.attemptId);if(old&&JSON.stringify([old.id,old.selected,old.ok,old.time])!==JSON.stringify([h.id,h.selected,h.ok,h.time]))throw Error('Answer history conflict. Your local history has been retained.');m.set(h.attemptId,h)}return [...m.values()].sort((a,b)=>a.time-b.time||a.attemptId.localeCompare(b.attemptId))}
function rebuildReview(history,previous={}){let out={...previous},seen=new Set();for(let h of history){let stage=h.ok?Math.min((seen.has(h.id)?out[h.id].stage:0)+1,3):0;seen.add(h.id);out[h.id]={stage,due:h.time+(h.ok?[1,1,3,7][stage]:1)*86400000}}return out}
function persistCloudLocal(){localStorage.setItem(key,JSON.stringify(db))}
function hasGuestData(g){return g.questions.some(q=>q.kind==='Original')||g.history.length>0||g.questions.some(q=>q.kind==='Practice'&&!/^\d+$/.test(q.id))}
async function cloudActivate(u){
 if(!u?.id)throw Error('User identity not verified');
 const newKey=guestKey+'.account.'+u.id;
 const account=readLocal(newKey);
 cloudUser=u;key=newKey;db=account;cloudReady=true;cloudSet('Not synced yet');
}
async function cloudMigrate(){
 if(!cloudUser||cloudBusy)return;
 let g=readLocal(guestKey);if(!hasGuestData(g)){alert('No unmerged local course or answers on this device.');return}
 if(!confirm('Merge the local course and answers into this signed-in account? Existing cloud answers will not be deleted.'))return;
 cloudBusy=true;
 try{
 let questions=mergeQuestions(db.questions,g.questions),history=mergeHistory(await normalizeHistory(db.history),await normalizeHistory(g.history));
 let nextDb={...db,questions,history,links:mergeLinks(questions,db.links,g.links),review:rebuildReview(history,{...g.review,...db.review})};
 localStorage.setItem(key,JSON.stringify(nextDb));db=nextDb;
 // Retain a recovery copy under the account, never expose it in the signed-out guest view.
 localStorage.setItem(key+'.migration-backup',JSON.stringify(g));localStorage.removeItem(guestKey);
 cloudSet('Local course merged; sync pending');
 }catch(e){cloudSet(e.message);alert(e.message);return}finally{cloudBusy=false}
 await cloudSyncClick();
}
async function cloudLogin(){
 if(cloudBusy)return;cloudBusy=true;
 let email=$('cloud-email').value.trim(),password=$('cloud-password').value;$('cloud-password').value='';
 cloudSet('Signing in...');
 try{let c=await cloudGetClient();let {data,error}=await c.auth.signInWithPassword({email,password});password='';if(error)throw error;
 let verified=await c.auth.getUser();if(verified.error||!verified.data.user||verified.data.user.id!==data.user?.id)throw Error('Could not verify account');
 await cloudActivate(verified.data.user);await loadSharedBank();cloudPage();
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
 const qs=[...base.questions],ids=new Map(qs.map(q=>[q.id,q])),content=new Map(qs.map(q=>[packageKey(q),q])),aliases=new Map();
 let added=0,duplicates=0;
 for(const raw of p.questions){
  if(!valid(raw)||typeof raw.id!=='string'||!/^[-A-Za-z0-9_]{1,100}$/.test(raw.id)||aliases.has(raw.id)||typeof raw.example!=='string'||!raw.example.trim()||!raw.memory.trim())throw Error('Invalid question, repeated ID or missing explanation/example.');
  const q=qData(raw),idMatch=ids.get(q.id),match=content.get(packageKey(q));
  if(idMatch&&(!match||idMatch.id!==match.id))throw Error('Question ID conflicts with existing content: '+q.id);
  if(match){if(match.kind!==q.kind||match.options[match.correct].trim().replace(/\s+/g,' ').toLowerCase()!==q.options[q.correct].trim().replace(/\s+/g,' ').toLowerCase())throw Error('Existing question has a different answer or type. No changes made.');aliases.set(q.id,match.id);duplicates++;continue}
  qs.push(q);ids.set(q.id,q);content.set(packageKey(q),q);aliases.set(q.id,q.id);added++;
 }
 const incoming=p.links.map(l=>{
  if(!l||typeof l.original_id!=='string'||typeof l.practice_id!=='string')throw Error('Invalid practice link');
  const original_id=aliases.get(l.original_id)||l.original_id,practice_id=aliases.get(l.practice_id)||l.practice_id;
  if(ids.get(original_id)?.kind!=='Original'||ids.get(practice_id)?.kind!=='Practice')throw Error('A link must connect an original question to a practice question.');
  return {original_id,practice_id};
 });
 for(const q of p.questions.filter(q=>q.kind==='Practice'))if(!incoming.some(l=>l.practice_id===aliases.get(q.id)))throw Error('Every new practice question must be linked to an original.');
 const links=mergeLinks(qs,base.links,incoming);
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
 if(!cloudUser||!cloudReady)return;cloudAgain=true;clearTimeout(cloudTimer);
 if(!cloudBusy)cloudTimer=setTimeout(()=>cloudSyncClick(false),1200);
}
async function cloudSyncClick(refresh=true){
 if(!cloudUser||!cloudReady)return;if(cloudBusy){cloudAgain=true;return}
 cloudBusy=true;cloudAgain=false;clearTimeout(cloudTimer);cloudSet('Syncing…');
 const uid=cloudUser.id,accountKey=key;
 try{
 let auth=await cloudClient.auth.getUser();if(auth.error||auth.data.user?.id!==uid)throw Error('Account verification failed. Sign in again before syncing.');
 let remoteQ=(await cloudRead('questions','id,kind,topic,question,options,correct,explanations,memory,example,created_at','id')).map(q=>({...qData(q),created_at:q.created_at}));
 let remoteA=(await cloudRead('attempts','id,question_id,selected,is_correct,answered_at','id')).map(h=>({id:h.question_id,selected:h.selected,ok:h.is_correct,time:Date.parse(h.answered_at),attemptId:h.id}));
 let remoteR=await cloudRead('review_schedule','question_id,stage,next_review','question_id');
 let remoteL=await cloudRead('question_links','original_id,practice_id','original_id','practice_id');
 let history=mergeHistory(await normalizeHistory(db.history),await normalizeHistory(remoteA));let questions=mergeQuestions(db.questions,remoteQ);
 // No remote writes until identity, IDs and merged history have been checked.
 let qIds=new Set(questions.map(q=>q.id));if(history.some(h=>!qIds.has(h.id)))throw Error('A historical answer refers to a missing question. Restore its question first.');
 if(key!==accountKey||cloudUser.id!==uid)throw Error('Account changed');
 let currentLocalHistory=await normalizeHistory(db.history);db.questions=mergeQuestions(db.questions,questions);db.history=mergeHistory(currentLocalHistory,history);
 db.links=mergeLinks(db.questions,db.links,remoteL);
 let reviews={...Object.fromEntries(remoteR.map(x=>[x.question_id,{stage:x.stage,due:Date.parse(x.next_review)}])),...db.review};
 db.review=rebuildReview(db.history,reviews);persistCloudLocal();
 let rq=new Set(remoteQ.map(q=>q.id)),ra=new Set(remoteA.map(h=>h.attemptId));
 let currentHistory=[...db.history],currentQuestions=[...db.questions],currentReview={...db.review};
 const newRows=currentQuestions.filter(q=>!rq.has(q.id)).map(q=>({...qData(q),user_id:uid}));
 await cloudWrite('questions',newRows,'user_id,id');
 if(newRows.length){
   const dates=new Map((await cloudRead('questions','id,created_at','id')).map(q=>[q.id,q.created_at]));
   db.questions=db.questions.map(q=>dates.has(q.id)?{...q,created_at:dates.get(q.id)}:q);
   persistCloudLocal();
 }
 let links=mergeLinks(currentQuestions,db.links,Object.entries(linksByCourseId).flatMap(([original_id,ids])=>ids.map(practice_id=>({original_id,practice_id}))));
 let remoteLinkKeys=new Set(remoteL.map(l=>JSON.stringify([l.original_id,l.practice_id])));
 await cloudWrite('question_links',links.filter(l=>!remoteLinkKeys.has(JSON.stringify([l.original_id,l.practice_id]))).map(l=>({...l,user_id:uid})),'user_id,original_id,practice_id');
 await cloudWrite('attempts',currentHistory.filter(h=>!ra.has(h.attemptId)).map(h=>({user_id:uid,id:h.attemptId,question_id:h.id,selected:h.selected,is_correct:h.ok,answered_at:new Date(h.time).toISOString()})),'user_id,id');
 let byR=new Map(remoteR.map(r=>[r.question_id,r]));
 await cloudWrite('review_schedule',Object.entries(currentReview).filter(([id,r])=>qIds.has(id)&&Number.isFinite(r.due)&&(!byR.has(id)||byR.get(id).stage!==r.stage||Date.parse(byR.get(id).next_review)!==r.due)).map(([id,r])=>({user_id:uid,question_id:id,stage:r.stage,next_review:new Date(r.due).toISOString()})),'user_id,question_id',false);
 cloudSet('Synced');
 if(refresh&&!session){if(page==='Home')home();else if(page==='Cloud')cloudPage();else if(page==='Mistakes')mistakes();else if(page==='Bank')bank()}
 if(!session&&page==='New')newQuestions();
 }catch(e){cloudSet('Sync pending: '+(e.message||'Connection failed'));if(refresh)alert(cloudStatus)}
 finally{cloudBusy=false;if(cloudAgain){clearTimeout(cloudTimer);cloudTimer=setTimeout(()=>cloudSyncClick(false),1500)}}
}
async function cloudLogout(){
 if(cloudBusy){alert('Sync is in progress. Try signing out again when it finishes.');return}
 if(!cloudUser)return;
 await cloudSyncClick(false);
 if(cloudStatus!=='Synced'&&!confirm('Some data may not have synced. Sign out anyway? Your account cache will stay on this device.'))return;
 cloudBusy=true;try{let {error}=await cloudClient.auth.signOut({scope:'local'});if(error)throw error;clearTimeout(cloudTimer);cloudAgain=false;cloudUser=null;cloudReady=false;key=guestKey;db=readLocal(key);session=null;cloudSet('Local mode');await loadSharedBank()}catch(e){cloudSet(e.message);alert(e.message)}finally{cloudBusy=false}
}
async function cloudBoot(){
 // Only restore a verified signed-in account. Otherwise the guest view remains separate.
 try{if(localStorage.getItem(AUTH_KEY)){let c=await cloudGetClient();let {data,error}=await c.auth.getUser();if(!error&&data.user)await cloudActivate(data.user)}}catch(e){cloudSet('Local mode')}
 await loadSharedBank();cloudHeader();if(cloudUser)await cloudSyncClick();
}
window.addEventListener('online',()=>{if(cloudUser)cloudSyncClick(false)});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&cloudUser&&!session)cloudSyncClick(false)});

cloudBoot();
if('serviceWorker' in navigator && location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(console.warn);
