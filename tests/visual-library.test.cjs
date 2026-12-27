// Synthetic local data only. Run: node tests/visual-library.test.cjs
async function run(lib,templates,calc,source,index,sw){
 const passed=[],assert=(ok,label)=>{if(!ok)throw Error(label);passed.push(label)};
 assert(lib.catalog.length===22,'22 independent library examples');
 assert(lib.groups.length===6,'Six categories');
 assert(lib.list({type:'diagram'}).length===15,'15 concept diagrams');
 assert(lib.list({type:'calculator'}).length===7,'All seven calculators');
 assert(new Set(lib.catalog.map(x=>x.type+':'+x.id)).size===22,'No duplicate catalog keys');
 assert(lib.groups.every(([id])=>lib.list({category:id}).length>0),'Each category has content');
 const frame=figure=>'<div class="demo-frame">'+figure+'</div>';
 for(const x of lib.list({type:'diagram'})){
  const figure=templates.renderConcept(x.id);
  assert(figure?.includes('data-visual-concept="'+x.id+'"')&&figure.includes('role="img"'),x.id+' diagram renders');
 }
 assert(templates.renderConcept('unknown')===null&&templates.renderConcept('__proto__')===null,'Unknown concepts fail closed');
 for(const id of calc.keys)assert(lib.results({type:'calculator',search:id==='actual-cash-value'?'ACV':id.replace(/-/g,' ')},frame).html.includes('data-calculator="'+id+'"'),id+' calculator searchable');
 assert(lib.list({search:'  ACV  '}).length===2,'Case insensitive and whitespace trimmed alias search');
 assert(lib.list({search:'depreciation',category:'property',type:'calculator'}).some(x=>x.id==='actual-cash-value'),'Combined filters');
 assert(lib.list({search:'umbrella',type:'diagram'}).length===0,'Type filter excludes calculator');
 assert(lib.list({search:'policy documents'}).some(x=>x.id==='binder'),'Search category words');
 assert(lib.list({search:'per person accident'}).some(x=>x.id==='split-limits'),'Multiword search');
 const no=lib.results({search:'<script>alert(1)</script>'},frame);
 assert(no.count===0&&no.html.includes('No examples match')&&!no.html.includes('<script>'),'No results and untrusted search not echoed');
 assert(lib.results({},frame).count===22,'Reset to full catalog');
 assert(lib.results({},frame).html.includes('$180,000'),'Independent coinsurance illustration');
 assert(lib.controls().includes('id="visual-library-search"')&&lib.controls().includes('id="visual-library-category"')&&lib.controls().includes('id="visual-library-type"'),'Labeled filter controls');
 const checks=function(){
  db={questions:[{id:'invented',kind:'Original',topic:'Mock',question:'Private synthetic marker',options:['Square','Circle'],correct:0,explanations:['A','B'],memory:'Mock'}],history:[{id:'invented',selected:0,ok:true,time:1}],review:{invented:{stage:2,due:123}},links:[],courseSession:{mode:'Practice',i:0}};
  const snapshot=JSON.stringify(db);
  visualLibraryPage();
  assert(page==='Visual'&&$('view').innerHTML.includes('Visual Learning'),'Separate library page');
  assert($('view').innerHTML.includes('22 examples')&&$('view').innerHTML.includes('15</b> diagrams')&&$('view').innerHTML.includes('7</b> calculators'),'Visible catalog counts');
  assert(!$('view').innerHTML.includes('Private synthetic marker'),'No private question content in catalog');
  assert($('view').innerHTML.includes('onclick="openStudyVisual(this)"'),'Diagrams support fullscreen');
  assert($('view').innerHTML.includes('data-calculator="umbrella"'),'Calculators available without question matching');
  $('visual-library-search').value='umbrella';$('visual-library-category').value='liability';$('visual-library-type').value='calculator';
  const screen=$('view').innerHTML;
  filterVisualLibrary();
  assert($('visual-library-count').textContent==='1 example'&&$('visual-library-results').innerHTML.includes('data-calculator="umbrella"'),'Search and filters update visible results');
  assert($('view').innerHTML===screen,'Filtering does not replace search input or whole page');
  resetVisualLibrary();
  assert($('visual-library-search').value===''&&$('visual-library-category').value==='all'&&$('visual-library-type').value==='all'&&$('visual-library-count').textContent==='22 examples','Reset clears all filters');
  updateStudyCalculator(trigger);
  assert(output.innerHTML.includes('$1,000.00'),'Calculator event works on library page');
  assert(JSON.stringify(db)===snapshot,'Library viewing, search, reset and calculation preserve questions, history, review and checkpoint');
  assert(writes.length===0,'Library performs no storage writes');
  db.examSession={mode:'Exam',finishedAt:null};
  visualLibraryPage();
  assert($('view').innerHTML.includes('Finish your current exam')&&!$('view').innerHTML.includes('data-calculator')&&!$('view').innerHTML.includes('study-visual-frame'),'Paused exam blocks library');
  $('visual-library-results').innerHTML='untouched';filterVisualLibrary();assert($('visual-library-results').innerHTML==='untouched','Filter cannot expose content during exam');
  db.examSession.finishedAt=1;visualLibraryPage();
  assert($('view').innerHTML.includes('data-calculator="umbrella"'),'Completed exam allows library');
  db={questions:[],history:[],review:{},links:[]};
  visualLibraryPage();assert($('view').innerHTML.includes('22 examples'),'Library available in empty guest account');
  const saved=StudyLabVisualLibrary;StudyLabVisualLibrary=undefined;visualLibraryPage();assert($('view').innerHTML.includes('Visual library unavailable'),'Missing library degrades safely');StudyLabVisualLibrary=saved;
  assert(APP_VERSION==='4.3.3','Version updated');
 };
 const nodes=new Map(),writes=[];
 const localStorage={getItem:()=>null,setItem:(...x)=>writes.push(x),removeItem:(...x)=>writes.push(x)};
 const document={querySelector:()=>null,getElementById:id=>{if(!nodes.has(id))nodes.set(id,{value:'',innerHTML:'',textContent:''});return nodes.get(id)},addEventListener(){}},window={addEventListener(){},scrollTo(){}};
 const output={innerHTML:''};
 const trigger={isConnected:true,closest(){return {dataset:{calculator:'deductible'},querySelectorAll(){return [{dataset:{calcField:'loss'},value:'2000'},{dataset:{calcField:'deductible'},value:'1000'}]},querySelector(){return output}}}};
 const fn=new Function('localStorage','document','window','navigator','StudyLabVisualTemplates','StudyLabVisualCalculators','StudyLabVisualLibrary','assert','writes','trigger','output',source.replace(/\ncloudBoot\(\);/,'\n')+'\nreturn ('+checks.toString()+')();');
 fn(localStorage,document,window,{},templates,calc,lib,assert,writes,trigger,output);
 assert(source.includes("go('Visual')")&&source.includes('Visual:visualLibraryPage'),'Home navigation is wired');
 assert(index.indexOf('visual-calculators.js?v=4.3.3')<index.indexOf('visual-library.js?v=4.3.3')&&index.indexOf('visual-library.js?v=4.3.3')<index.indexOf('app.js?v=4.3.3')&&index.includes('visual-library.js?v=4.3.3'),'Library script dependency order');
 assert(sw.includes('study-lab-v4-3-3')&&sw.includes('visual-library.js?v=4.3.3'),'Library included in versioned shell cache');
 return passed;
}
if(typeof module!=='undefined'&&typeof require==='function'){
 const fs=require('node:fs'),path=require('node:path'),read=p=>fs.readFileSync(path.join(__dirname,'../',p),'utf8');
 run(require('../visual-library.js'),require('../visual-templates.js'),require('../visual-calculators.js'),read('app.js'),read('index.html'),read('sw.js')).then(p=>{for(const label of p)console.log('PASS '+label);console.log(p.length+' assertions passed')}).catch(e=>{console.error(e);process.exitCode=1});
}
