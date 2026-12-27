/* Stage 3.3: local teaching calculators; no account data, storage or network. */
(function(root,factory){
 'use strict';
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./visual-engine.js'));
 else root.StudyLabVisualCalculators=factory(root.StudyLabVisualEngine);
})(typeof globalThis==='object'?globalThis:this,function(engine){
 'use strict';
 const MAX=1000000000;
 const field=(key,label,value,unit='$')=>Object.freeze({key,label,value,unit});
 const config={
  deductible:{title:'Deductible',fields:[field('loss','Covered loss',6000),field('deductible','Fixed deductible',1500)],note:'Illustrative fixed deductible; assumes sufficient policy limit and no other adjustments.'},
  coinsurance:{title:'Coinsurance',fields:[field('value','Property value at loss',240000),field('percent','Coinsurance requirement',80,'%'),field('carried','Insurance carried / limit',144000),field('loss','Covered loss',40000),field('deductible','Fixed deductible',1000)],note:'Commercial property model: multiply the loss by the insurance-to-value ratio (capped at 100%), subtract deductible, then cap at insurance carried. Homeowners loss settlement can use a different rule.'},
  'actual-cash-value':{title:'Actual Cash Value (ACV)',fields:[field('replacement','Replacement value',4000),field('depreciation','Depreciation amount',1500),field('deductible','Fixed deductible',500),field('limit','Policy limit',10000)],note:'Simplified replacement cost less depreciation method. ACV definitions and valuation methods vary by policy and state.'},
  'replacement-cost':{title:'Replacement Cost',fields:[field('replacement','Comparable replacement estimate',4000),field('spent','Actual eligible repair / replacement cost',4000),field('deductible','Fixed deductible',500),field('limit','Policy limit',10000)],note:'Illustrates final settlement after eligible replacement, without depreciation. Uses the lesser of comparable replacement estimate and eligible amount spent. Initial ACV payment, special limits and conditions are not modeled.'},
  'policy-limits':{title:'Policy Limits',fields:[field('loss','Covered liability claim(s) from one event',850000),field('occurrence','Per-occurrence limit',1000000),field('aggregate','Remaining applicable aggregate',650000)],note:'Assumes a liability policy with both applicable limits, no deductible and no separate defense-cost adjustments. Enter the remaining aggregate, not the original annual limit.'},
  umbrella:{title:'Umbrella',fields:[field('loss','Covered liability claim',1800000),field('primary','Available underlying limit',1000000),field('umbrella','Available umbrella limit',2000000)],note:'Assumes the same claim is covered by both layers and the required underlying limit is exhausted by payment. No gap, drop-down, self-insured retention or defense-cost adjustment is modeled.'},
  'split-limits':{title:'Split Limits',fields:[field('person','BI limit per person',50000),field('accident','BI limit per accident',100000),field('property','PD limit per accident',25000),field('injury1','Injury claim — person 1',70000),field('injury2','Injury claim — person 2',45000),field('injury3','Injury claim — person 3',30000),field('damage','Property damage claim',40000)],note:'One covered accident, three injured people. BI = bodily injury; PD = property damage. BI caps and PD cap apply separately; individual allocation when BI aggregate is exhausted is not modeled.'}
 };
 for(const c of Object.values(config)){Object.freeze(c.fields);Object.freeze(c)}
 Object.freeze(config);
 const keys=Object.freeze(Object.keys(config));
 function amount(raw,max=MAX){
  if(typeof raw!=='number'&&typeof raw!=='string')throw Error('Enter a valid number.');
  const s=String(raw).trim();
  if(!/^\d+(?:\.\d{1,2})?$/.test(s))throw Error('Use non-negative numbers with at most two decimals.');
  const n=Number(s);
  if(!Number.isFinite(n)||n>max)throw Error('Amount is outside the supported range.');
  const [whole,fraction='']=s.split('.');
  return Number(whole)*100+Number(fraction.padEnd(2,'0'));
 }
 const sub=(a,b)=>Math.max(0,a-b);
 const min=Math.min;
 const roundRatio=(num,den)=>Number((num+den/2n)/den);
 const row=(label,cents)=>({label,cents});
 function calculate(id,values){
  if(!Object.hasOwn(config,id))throw Error('Unknown calculator.');
  const v={};
  for(const f of config[id].fields)v[f.key]=amount(values?.[f.key],f.unit==='%'?100:MAX);
  let rows,payment,total;
  switch(id){
   case 'deductible':{
    total=v.loss;payment=sub(total,v.deductible);
    rows=[row('Deductible applied',min(total,v.deductible))];break;
   }
   case 'coinsurance':{
    if(v.value===0||v.percent===0)throw Error('Property value and coinsurance percentage must be greater than zero.');
    if(v.loss>v.value)throw Error('For this example, covered property loss cannot exceed property value.');
    const den=BigInt(v.value)*BigInt(v.percent);
    const required=roundRatio(den,10000n);
    if(required===0)throw Error('Required insurance must be at least one cent.');
    const carried=BigInt(v.carried)*10000n;
    const adjusted=carried>=den?v.loss:roundRatio(BigInt(v.loss)*carried,den);
    total=v.loss;payment=min(sub(adjusted,v.deductible),v.carried);
    rows=[row('Required insurance',required),row('Loss after coinsurance adjustment',adjusted),row('Coinsurance reduction',total-adjusted),row('Deductible applied',min(adjusted,v.deductible))];break;
   }
   case 'actual-cash-value':{
    if(v.depreciation>v.replacement)throw Error('Depreciation cannot exceed replacement value.');
    total=v.replacement;const acv=sub(total,v.depreciation);payment=min(sub(acv,v.deductible),v.limit);
    rows=[row('Actual cash value before deductible and limit',acv),row('Depreciation',v.depreciation),row('Deductible applied',min(acv,v.deductible))];break;
   }
   case 'replacement-cost':{
    total=min(v.replacement,v.spent);payment=min(sub(total,v.deductible),v.limit);
    rows=[row('Eligible replacement amount',total),row('Deductible applied',min(total,v.deductible)),row('Depreciation deduction',0)];break;
   }
   case 'policy-limits':{
    total=v.loss;payment=min(total,v.occurrence,v.aggregate);
    rows=[row('Available limit for this event',min(v.occurrence,v.aggregate)),row('Aggregate remaining after payment',v.aggregate-payment)];break;
   }
   case 'umbrella':{
    total=v.loss;const primary=min(total,v.primary),excess=min(sub(total,primary),v.umbrella);payment=primary+excess;
    rows=[row('Underlying insurance pays',primary),row('Umbrella pays',excess)];break;
   }
   case 'split-limits':{
    if(v.person>v.accident)throw Error('BI per-person limit cannot exceed BI per-accident limit.');
    const injury=[v.injury1,v.injury2,v.injury3],biTotal=injury.reduce((a,b)=>a+b,0);
    const capped=injury.map(x=>min(x,v.person)),bi=min(capped.reduce((a,b)=>a+b,0),v.accident),pd=min(v.damage,v.property);
    total=biTotal+v.damage;payment=bi+pd;
    rows=[...capped.map((x,i)=>row('Person '+(i+1)+' capped before BI accident limit',x)),row('Total BI payment',bi),row('Total PD payment',pd)];break;
   }
  }
  return {rows,payment,total,unpaid:total-payment};
 }
 const norm=x=>typeof x==='string'?x.trim().toLowerCase().replace(/\s+/g,' '):'';
 function select(q){
  if(!engine||!q||!Array.isArray(q.options)||q.options.length<2||q.options.length>4||!Number.isInteger(q.correct)||q.correct<0||q.correct>=q.options.length)return null;
  const opts=q.options.map(norm),answer=opts[q.correct],stem=norm(q.question),topic=norm(q.topic);
  if(!stem||!topic||opts.some(x=>!x)||new Set(opts).size!==opts.length)return null;
  const match=engine.classify(q);
  const mapped={'deductible':'deductible','coinsurance':'coinsurance','actual-cash-value':'actual-cash-value','replacement-cost':'replacement-cost','occurrence-limit':'policy-limits'};
  if(match.status==='ready'&&Object.hasOwn(mapped,match.concept))return mapped[match.concept];
  if(/\b(?:except|false|incorrect|least|never|not|cannot)\b|n['’]t\b/.test(stem))return null;
  // Conservative independent teaching examples for three additional concepts.
  if(['policy limits and coinsurance','liability','property insurance'].includes(topic)&&/^(?:the )?(?:policy limit|limit of liability|liability limit)[.]?$/.test(answer)&&/\b(?:maximum|most|cap|restricted)\b/.test(stem)&&/\b(?:pay|recover|collect|liability|exposure)\w*\b/.test(stem))return 'policy-limits';
  if(['liability','commercial liability','umbrella','umbrella insurance','commercial insurance','property and casualty insurance'].includes(topic)&&/^(?:commercial |personal )?umbrella(?: (?:insurance|policy|coverage))?[.]?$/.test(answer)&&/\b(?:above|excess|over|beyond)\b/.test(stem)&&/\b(?:underlying|primary)\b/.test(stem)&&/\blimits?\b/.test(stem))return 'umbrella';
  if(['liability','auto insurance','commercial auto','personal auto','policy limits and coinsurance','property and casualty insurance'].includes(topic)&&/^(?:split limits?|split liability limits?)[.]?$/.test(answer)&&/\bper person\b/.test(stem)&&/\bper accident\b/.test(stem)&&/\bproperty damage\b/.test(stem))return 'split-limits';
  return null;
 }
 const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
 const money=cents=>usd.format(cents/100);
 function resultMarkup(id,values){
  try{
   const r=calculate(id,values),pct=r.total===0?0:r.payment/r.total*100;
   return '<dl class="study-calc-rows">'+r.rows.map(x=>'<div><dt>'+x.label+'</dt><dd>'+money(x.cents)+'</dd></div>').join('')+'</dl><div class="study-calc-bar" aria-hidden="true"><span style="width:'+pct.toFixed(4)+'%"></span></div><dl class="study-calc-rows study-calc-total"><div><dt>Insurance pays</dt><dd>'+money(r.payment)+'</dd></div><div><dt>'+(id==='actual-cash-value'?'Replacement value not paid':'Unpaid amount in this example')+'</dt><dd>'+money(r.unpaid)+'</dd></div></dl>';
  }catch(e){return '<p class="study-calc-error">Check the inputs. Use non-negative amounts, valid limits and percentages, with no more than two decimal places.</p>'}
 }
 function render(id){
  if(!Object.hasOwn(config,id))return '';
  const c=config[id],values=Object.fromEntries(c.fields.map(f=>[f.key,f.value]));
  // All rendered strings come from static trusted config or validated numbers.
  return '<section class="study-calculator" data-calculator="'+id+'" aria-label="'+c.title+' calculator"><h4>'+c.title+' Calculator</h4><p class="muted">Independent practice example — change any amount.</p><div class="study-calc-fields">'+c.fields.map(f=>'<label>'+f.label+' ('+f.unit+')<input type="number" inputmode="decimal" step="0.01" min="0" max="'+(f.unit==='%'?100:MAX)+'" data-calc-field="'+f.key+'" value="'+f.value+'" oninput="updateStudyCalculator(this)"></label>').join('')+'</div><div class="study-calc-result" aria-live="polite" aria-atomic="true">'+resultMarkup(id,values)+'</div><p class="muted study-calc-note">'+c.note+'</p></section>';
 }
 function update(input){
  const box=input?.closest?.('.study-calculator');
  if(!box||!Object.hasOwn(config,box.dataset.calculator))return;
  const values=Object.fromEntries(Array.from(box.querySelectorAll('input[data-calc-field]'),el=>[el.dataset.calcField,el.value]));
  const result=box.querySelector('.study-calc-result');
  if(result)result.innerHTML=resultMarkup(box.dataset.calculator,values);
 }
 return Object.freeze({keys,calculate,select,render,update});
});
