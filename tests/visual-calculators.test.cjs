// Synthetic examples only. Run: node tests/visual-calculators.test.cjs
async function run(calc,source,templates,index,sw){
 const passed=[],assert=(ok,label)=>{if(!ok)throw Error(label);passed.push(label)};
 const pay=(id,v,expected,label)=>assert(calc.calculate(id,v).payment===Math.round(expected*100),label);
 const reject=(id,v,label)=>{let threw=false;try{calc.calculate(id,v)}catch(e){threw=true}assert(threw,label)};
 const d={loss:6000,deductible:1500},c={value:240000,percent:80,carried:144000,loss:40000,deductible:1000},a={replacement:4000,depreciation:1500,deductible:500,limit:10000},r={replacement:4000,spent:4000,deductible:500,limit:10000},l={loss:850000,occurrence:1000000,aggregate:650000},u={loss:1800000,primary:1000000,umbrella:2000000},s={person:50000,accident:100000,property:25000,injury1:70000,injury2:45000,injury3:30000,damage:40000};
 assert(calc.keys.length===7,'Seven calculator definitions');
 pay('deductible',d,4500,'Fixed deductible');
 pay('deductible',{loss:100,deductible:200},0,'Deductible exceeds loss');
 pay('deductible',{loss:0,deductible:0},0,'Zero loss');
 pay('deductible',{loss:10.23,deductible:0.11},10.12,'Cent precision');
 pay('coinsurance',c,29000,'Underinsured ratio then deductible');
 pay('coinsurance',{...c,carried:192000},39000,'Exactly insured to required value');
 pay('coinsurance',{...c,carried:250000},39000,'Overinsured ratio capped at one');
 pay('coinsurance',{...c,carried:0},0,'No insurance');
 pay('coinsurance',{...c,loss:240000,carried:100000,deductible:0},100000,'Policy limit caps total loss');
 pay('coinsurance',{...c,loss:240000,carried:100000,deductible:1000},100000,'Deductible before limit, not after');
 pay('coinsurance',{...c,deductible:40000},0,'Deductible exceeds adjusted loss');
 pay('coinsurance',{value:3,percent:100,carried:1,loss:1,deductible:0},0.33,'Fraction rounded to cent');
 pay('coinsurance',{value:100,percent:75.5,carried:75.5,loss:10,deductible:0},10,'Fractional percentage');
 pay('coinsurance',{value:1000000000,percent:80,carried:400000000,loss:1000000000,deductible:0},400000000,'Large integer ratio and limit');
 reject('coinsurance',{...c,percent:0},'Reject zero percent');
 reject('coinsurance',{...c,percent:101},'Reject percentage over 100');
 reject('coinsurance',{...c,value:0},'Reject zero property value');
 reject('coinsurance',{...c,loss:240001},'Reject loss above modeled value');
 pay('actual-cash-value',a,2000,'ACV minus depreciation and deductible');
 pay('actual-cash-value',{...a,depreciation:4000},0,'Fully depreciated property');
 pay('actual-cash-value',{...a,limit:1000},1000,'ACV cap');
 reject('actual-cash-value',{...a,depreciation:4001},'Reject depreciation above replacement');
 pay('replacement-cost',r,3500,'RC no depreciation');
 pay('replacement-cost',{...r,spent:3000},2500,'Actual expenditure cap');
 pay('replacement-cost',{...r,spent:5000},3500,'Comparable replacement cap');
 pay('replacement-cost',{...r,spent:0},0,'No eligible expense');
 pay('replacement-cost',{...r,limit:1000},1000,'RC policy cap');
 pay('policy-limits',l,650000,'Remaining aggregate cap');
 pay('policy-limits',{...l,occurrence:500000},500000,'Occurrence cap');
 pay('policy-limits',{...l,aggregate:0},0,'Aggregate exhausted');
 pay('umbrella',u,1800000,'Primary and umbrella total');
 assert(calc.calculate('umbrella',u).rows[1].cents===80000000,'Umbrella pays excess only');
 pay('umbrella',{...u,loss:500000},500000,'Below attachment');
 assert(calc.calculate('umbrella',{...u,loss:1000000}).rows[1].cents===0,'At attachment, umbrella zero');
 pay('umbrella',{...u,loss:4000000},3000000,'Both layers exhausted');
 pay('split-limits',s,125000,'BI per-accident and PD caps');
 assert(calc.calculate('split-limits',s).rows[0].cents===5000000,'Individual BI cap');
 pay('split-limits',{...s,accident:200000},150000,'Separate per-person caps and PD cap');
 pay('split-limits',{...s,injury1:0,injury2:0,injury3:0},25000,'PD only');
 pay('split-limits',{...s,damage:0},100000,'BI only');
 reject('split-limits',{...s,person:100001},'Invalid BI limit hierarchy');
 for(const raw of [-1,NaN,Infinity,'','1.001','1e4','<script>',1000000001,null])reject('deductible',{...d,loss:raw},'Reject invalid input '+String(raw));
 for(const [id,values] of Object.entries({deductible:d,coinsurance:c,'actual-cash-value':a,'replacement-cost':r,'policy-limits':l,umbrella:u,'split-limits':s})){
  const frozen=Object.freeze(values),snapshot=JSON.stringify(values),result=calc.calculate(id,frozen);
  assert(result.payment>=0&&result.unpaid>=0&&result.total===result.payment+result.unpaid,id+' nonnegative accounting identity');
  assert(JSON.stringify(frozen)===snapshot,id+' no mutation');
  assert(calc.render(id).includes('aria-live="polite"')&&calc.render(id).includes('oninput="updateStudyCalculator(this)"'),id+' interactive accessible markup');
 }
 const q=(topic,question,answer,other='Other')=>({id:'synthetic',kind:'Original',topic,question,options:[answer,other],correct:0,explanations:['Invented correct explanation','Invented alternative'],memory:'Mock rule',example:'Mock example'});
 const samples=[
  ['deductible',q('Deductibles','What amount of a covered loss must the insured bear?','Deductible')],
  ['coinsurance',q('Policy Limits and Coinsurance','A building is valued at $240,000 and has a 75% coinsurance requirement. What is the minimum insurance?','$180,000','$60,000')],
  ['actual-cash-value',q('Property Insurance','Which valuation is replacement cost less depreciation for a fictional radio?','Actual cash value')],
  ['replacement-cost',q('Property Insurance','Which valuation replaces an invented radio without deducting depreciation?','Replacement cost')],
  ['policy-limits',q('Liability','What is the maximum amount a policy can pay for a fictional liability claim?','Limit of liability')],
  ['umbrella',q('Liability','What coverage applies above the underlying liability limits for a fictional business?','Umbrella')],
  ['split-limits',q('Auto Insurance','Which liability limits specify bodily injury per person, per accident and separate property damage?','Split limits')]
 ];
 for(const [id,question] of samples){
  assert(calc.select(question)===id,id+' question routing');
  assert(calc.select({...question,correct:1})===null,id+' inconsistent answer rejected');
  assert(calc.select({...question,options:[question.options[1],question.options[0]],correct:1})===id,id+' shuffled options');
 }
 assert(calc.select(q('Liability','Which coverage is NOT above the underlying limits?','Umbrella'))===null,'Inverse question rejected');
 assert(calc.select(q('Made up','Which toy is this?','Umbrella'))===null,'Unknown concept rejected');
 let output={innerHTML:''};
 const box={dataset:{calculator:'deductible'},querySelectorAll(){return [{dataset:{calcField:'loss'},value:'9000'},{dataset:{calcField:'deductible'},value:'1500'}]},querySelector(){return output}};
 const trigger={isConnected:true,closest(){return box}};
 calc.update(trigger);assert(output.innerHTML.includes('$7,500.00'),'Live edit updates result');
 box.querySelectorAll=()=>[{dataset:{calcField:'loss'},value:''},{dataset:{calcField:'deductible'},value:'1500'}];calc.update(trigger);assert(output.innerHTML.includes('study-calc-error')&&!output.innerHTML.includes('$7,500.00'),'Invalid input clears stale result');
 box.querySelectorAll=()=>[{dataset:{calcField:'loss'},value:'2000'},{dataset:{calcField:'deductible'},value:'1500'}];
 const localStorage={getItem:()=>null,setItem(){throw Error('Unexpected persistence during calculation')}};
 const document={getElementById:()=>null,querySelector:()=>null,addEventListener(){}},window={addEventListener(){}};
 const code=source.replace(/\ncloudBoot\(\);/,'\n')+'\nreturn '+(function(){
  db={questions:samples.map(x=>x[1]),history:[{id:'synthetic',ok:true}],review:{synthetic:{stage:2}},links:[]};
  const before=JSON.stringify(db);
  for(const [id,question] of samples)assert(explanation(question).includes('data-calculator="'+id+'"'),id+' rendered automatically in explanation');
  assert(explanation(samples[5][1]).includes('data-calculator="umbrella"'),'Calculator works without static diagram');
  updateStudyCalculator(trigger);
  assert(output.innerHTML.includes('$500.00'),'App event updates calculator');
  assert(JSON.stringify(db)===before,'Rendering and editing preserve all progress and question data');
  session={mode:'Exam',finishedAt:null};
  assert(!explanation(samples[0][1]).includes('study-calculator'),'Exam hides calculators');
  output.innerHTML='untouched';updateStudyCalculator(trigger);assert(output.innerHTML==='untouched','Exam blocks calculator updates');
  session=null;db.examSession={mode:'Exam',finishedAt:null};
  assert(!explanation(samples[5][1]).includes('study-calculator'),'Paused exam hides calculator-only example');
  db.examSession.finishedAt=1;
  assert(explanation(samples[5][1]).includes('study-calculator'),'Finished exam allows calculator');
 }).toString().replace(/^function\(\)/,'function()')+';';
 const fn=new Function('localStorage','document','window','navigator','StudyLabVisualTemplates','StudyLabVisualCalculators','samples','assert','trigger','output',code);
 fn(localStorage,document,window,{},templates,calc,samples,assert,trigger,output)();
 assert(index.includes('visual-calculators.js?v=4.3.2')&&index.indexOf('visual-calculators.js?v=4.3.2')<index.indexOf('app.js?v=4.3.2'),'Calculator loaded before app');
 assert(sw.includes('study-lab-v4-3-2')&&sw.includes('visual-calculators.js?v=4.3.2'),'Calculator included in versioned shell cache');
 return passed;
}
if(typeof module!=='undefined'&&typeof require==='function'){
 const fs=require('node:fs'),path=require('node:path'),read=p=>fs.readFileSync(path.join(__dirname,'../',p),'utf8');
 run(require('../visual-calculators.js'),read('app.js'),require('../visual-templates.js'),read('index.html'),read('sw.js')).then(p=>{for(const label of p)console.log('PASS '+label);console.log(p.length+' assertions passed')}).catch(e=>{console.error(e);process.exitCode=1});
}
