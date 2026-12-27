// Run: node tests/visual-engine.test.cjs
// All questions and monetary examples are invented; no account data or network.
async function run(engine,templates){
 const passed=[];
 const assert=(ok,label)=>{if(!ok)throw Error(label);passed.push(label)};
 const fixture=(topic,question,a,b='Not the concept')=>({id:'synthetic-visual',kind:'Original',topic,question,options:[b,a],correct:1,explanations:['Other concept','Invented explanation'],memory:'Mock mnemonic',example:'Fictional example'});
 const samples=[
 ['conditions','policy',fixture('Policy Documents','Where does an apartment policy list the duties of a tenant after a covered claim?','Conditions','Declarations')],
 ['insuring-agreement','policy',fixture('Policy Structure','Where is the coverage promise for a fictional museum?','Insuring agreement','Conditions')],
 ['declarations','policy',fixture('Policy Documents','Where would a policy list the address of a fictional bicycle shop?','Declarations','Exclusions')],
 ['physical-hazard','risk',fixture('Risk','A fictional studio has frayed electrical wiring. What type of hazard is this?','Physical hazard','Moral hazard')],
 ['peril','risk',fixture('Risk','A fire destroys a fictional kiosk. What is the fire?','Peril','Risk')],
 ['subrogation','subrogation',fixture('Property Insurance','After paying for a broken skylight, what right lets an insurer recover from a negligent third party?','Subrogation','Insurable interest')],
 ['replacement-cost','valuation',fixture('Property Insurance','Which valuation replaces a fictional refrigerator without deducting depreciation?','Replacement cost','Actual cash value')],
 ['actual-cash-value','valuation',fixture('Property Insurance','Which valuation is replacement cost less depreciation for a fictional piano?','Actual cash value','Replacement cost')],
 ['binder','binder',fixture('Binders','An agent arranges temporary insurance for an invented bookstore. What is issued?','Binder','Peril')],
 ['deductible','deductible',fixture('Deductibles','Which amount of a covered loss must a policyholder bear for a fictional cabinet?','Deductible','Risk')],
 ['proof-of-loss','proof',fixture('Policy Conditions','What is a sworn statement about damage to a fictional studio?','Proof of loss','Assignment')],
 ['appraisal','appraisal',fixture('Appraisal','What resolves an estimate dispute about the amount of a fictional loss?','Appraisal','Subrogation')],
 ['occurrence-limit','limits',fixture('Liability','What cap applies to all claims arising from a single incident at a fictional theater?','Occurrence limit','Aggregate limit')],
 ['insurable-interest','interest',fixture('Insurable Interest','A bank has a loan secured by a fictional greenhouse. What financial stake is this?','Insurable interest','Subrogation')],
 ['coinsurance','coinsurance',fixture('Policy Limits and Coinsurance','A building is valued at $240,000 and has a 75% coinsurance requirement. What is the minimum insurance?','$180,000','$60,000')]
 ];
 for(const [concept,template,q] of samples){
   Object.freeze(q.options);Object.freeze(q);
   const before=JSON.stringify(q),r=engine.classify(q),html=templates.renderVisual(q);
   assert(r.status==='ready'&&r.concept===concept&&r.template===template,concept+' selects expected template');
   assert(typeof html==='string'&&html.includes('<svg')&&html.includes('role="img"')&&html.includes('<figcaption>'),concept+' produces accessible illustration');
   assert(JSON.stringify(q)===before,concept+' leaves question unchanged');
   const shuffled={...q,options:[q.options[1],q.options[0]],correct:0};
   assert(engine.classify(shuffled).concept===concept,concept+' works after choice reorder');
 }
 assert(new Set(samples.map(x=>x[1])).size===11,'11 reusable templates');
 const coin=engine.classify(samples[14][2]);
 assert(coin.params.required===180000&&coin.params.amount===240000&&coin.params.pct===75,'Coinsurance arithmetic uses stated inputs');
 assert(templates.renderVisual(samples[14][2]).includes('$180,000'),'Coinsurance diagram shows calculated amount');
 const q=samples[0][2];
 assert(engine.classify({...q,correct:0}).status==='needs-review','Contradictory stored answer fails closed');
 assert(engine.classify({...q,question:'What is the title of this document?'}).status==='needs-review','Answer alone is insufficient');
 assert(engine.classify({...q,question:'Which duties are NOT required?'}).status==='needs-review','Inverse question fails closed');
 assert(engine.classify({...q,question:'Which address and duties appear in this policy?'}).status==='needs-review','Multiple concept cues fail closed');
 assert(engine.classify({...q,options:['Conditions',' conditions ']}).status==='needs-review','Duplicate options fail closed');
 assert(engine.classify({...q,correct:99}).status==='needs-review','Invalid answer index fails closed');
 assert(engine.classify({...q,topic:'Unrelated topic'}).status==='needs-review','Unrelated topic fails closed');
 assert(templates.renderVisual({...q,correct:0})===null,'Unverified result renders nothing');
 assert(templates.renderVisual(null)===null,'Missing question safe');
 assert(engine.classify({...samples[14][2],correct:0}).status==='needs-review','Incorrect coinsurance amount fails closed');
 assert(engine.classify({...samples[14][2],question:'What is the minimum for 0% coinsurance?'}).status==='needs-review','Missing or invalid coinsurance inputs fail closed');
 const html=templates.renderVisual({...q,question:q.question+' <script>alert(1)</script>',memory:'<img src=x onerror=alert(1)>'});
 assert(html&&!html.includes('<script')&&!html.includes('onerror')&&!html.includes('alert(1)'),'Untrusted question markup never enters SVG');
 const practice={...q,id:'synthetic-practice',kind:'Practice'};
 assert(engine.classify(practice).concept==='conditions','Practice cards supported without changing kind');
 assert(templates.renderVisual(q)===templates.renderVisual(q),'Rendering is deterministic');
 assert(templates.renderVisual({...q,question:'A completely unrelated edited prompt.'})===null,'Edited content is reclassified; no stale cached diagram');
 return passed;
}
if(typeof module!=='undefined'&&typeof require==='function'){
 run(require('../visual-engine.js'),require('../visual-templates.js')).then(p=>{for(const label of p)console.log('PASS '+label);console.log(p.length+' assertions passed')}).catch(e=>{console.error(e);process.exitCode=1});
}
