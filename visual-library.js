/* Stage 3.4: standalone, read-only concept catalog. No user question data. */
(function(root,factory){
 'use strict';
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./visual-templates.js'),require('./visual-calculators.js'));
 else root.StudyLabVisualLibrary=factory(root.StudyLabVisualTemplates,root.StudyLabVisualCalculators);
})(typeof globalThis==='object'?globalThis:this,function(templates,calculators){
 'use strict';
 const groups=Object.freeze([
  ['policy','Policy & documents'],['risk','Risk & hazards'],['property','Property & valuation'],
  ['claims','Claims & recovery'],['math','Insurance math'],['liability','Liability & limits']
 ].map(Object.freeze));
 const labels=Object.freeze(Object.fromEntries(groups));
 const entry=(type,id,category,title,summary,keywords='')=>Object.freeze({type,id,category,title,summary,keywords});
 const d=(...a)=>entry('diagram',...a),c=(...a)=>entry('calculator',...a);
 const catalog=Object.freeze([
  d('declarations','policy','Declarations','Identify policy-specific details.','dec page insured address location premium'),
  d('insuring-agreement','policy','Insuring Agreement','The coverage grant and promise to pay.','insuring agreements coverage protection'),
  d('conditions','policy','Conditions','Duties, rules and procedures.','notice obligations responsibilities'),
  d('binder','policy','Binder','Temporary insurance before the formal policy.','temporary coverage effective date'),
  d('physical-hazard','risk','Physical Hazard','A physical condition increases the likelihood or severity of loss.','wiring fire risk'),
  d('peril','risk','Peril','The cause of a loss, distinct from risk or hazard.','cause of loss fire'),
  d('replacement-cost','property','Replacement Cost','Value without a deduction for depreciation, subject to policy terms.','rc rcv new for old'),
  d('actual-cash-value','property','Actual Cash Value (ACV)','A simplified valuation accounting for depreciation.','acv depreciation'),
  d('insurable-interest','property','Insurable Interest','Financial stake in the preservation of property.','lender collateral owner loan'),
  d('subrogation','claims','Subrogation','Recovery from a responsible party after a covered claim is paid.','third party insurer recovery'),
  d('proof-of-loss','claims','Proof of Loss','A sworn statement documenting a claim.','sworn statement form'),
  d('appraisal','claims','Appraisal','Determines the amount of loss.','valuation dispute estimate'),
  d('deductible','math','Deductible','The insured’s share of a covered loss.','fixed deductible payment'),
  d('coinsurance','math','Coinsurance','Insurance-to-value requirement.','co-insurance underinsurance percentage'),
  d('occurrence-limit','liability','Occurrence Limit','One event versus the applicable aggregate limit.','policy limits aggregate liability'),
  c('deductible','math','Deductible Calculator','Change the loss and fixed deductible.','insurance pays payment'),
  c('coinsurance','math','Coinsurance Calculator','Commercial property ratio, deductible and limit.','co-insurance required coverage underinsurance'),
  c('actual-cash-value','property','Actual Cash Value Calculator','Explore depreciation and the resulting payment.','acv'),
  c('replacement-cost','property','Replacement Cost Calculator','Explore final eligible replacement settlement.','rc rcv'),
  c('policy-limits','liability','Policy Limits Calculator','Compare occurrence and remaining aggregate limits.','limit of liability'),
  c('umbrella','liability','Umbrella Calculator','Distribute a covered loss across primary and umbrella layers.','excess underlying'),
  c('split-limits','liability','Split Limits Calculator','Separate bodily injury and property damage caps.','bi pd auto per person per accident')
 ]);
 const norm=x=>typeof x==='string'?x.trim().toLowerCase().replace(/\s+/g,' '):'';
 const esc=x=>String(x).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 function list(filters={}){
  const {category='all',type='all',search=''}=filters||{};
  const words=norm(search).split(' ').filter(Boolean);
  return catalog.filter(x=>(category==='all'||x.category===category)&&(type==='all'||x.type===type)&&words.every(word=>norm([x.id,x.title,x.summary,x.keywords,labels[x.category],x.type].join(' ')).includes(word)));
 }
 function results(filters,frame){
  const cards=list(filters);
  const html=cards.map(x=>{
   let body='';
   try{
    if(x.type==='diagram'){const figure=templates?.renderConcept(x.id);if(figure)body=frame(figure)}
    else body=calculators?.render(x.id)||'';
   }catch(e){}
   return '<article class="visual-library-card"><p class="visual-library-meta">'+esc(labels[x.category])+' · '+(x.type==='diagram'?'Diagram':'Calculator')+'</p><h3>'+esc(x.title)+'</h3><p>'+esc(x.summary)+'</p>'+(body||'<p class="muted">This example is currently unavailable.</p>')+'</article>';
  }).join('');
  return {count:cards.length,html:html||'<p class="visual-library-empty">No examples match. Try another search or reset the filters.</p>'};
 }
 function controls(){
  return '<div class="visual-library-controls"><label>Search concepts<input id="visual-library-search" type="search" placeholder="e.g. depreciation, umbrella" oninput="filterVisualLibrary()"></label><label>Category<select id="visual-library-category" onchange="filterVisualLibrary()"><option value="all">All categories</option>'+groups.map(([id,label])=>'<option value="'+id+'">'+esc(label)+'</option>').join('')+'</select></label><label>Type<select id="visual-library-type" onchange="filterVisualLibrary()"><option value="all">All examples</option><option value="diagram">Diagrams</option><option value="calculator">Calculators</option></select></label><button type="button" onclick="resetVisualLibrary()">Reset filters</button></div>';
 }
 return Object.freeze({catalog,groups,list,results,controls});
});
