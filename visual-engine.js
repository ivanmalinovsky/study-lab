/* Study Lab Visual Learning, stage 3.1. Pure, local, no persistence or network. */
(function(root,factory){
  'use strict';
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.StudyLabVisualEngine=api;
})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const VERSION=1;
  const norm=x=>typeof x==='string'?x.trim().toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' '):'';
  const policy=['policy documents','policy structure','policy conditions','property and casualty insurance','property insurance'];
  const property=['property insurance','property and casualty insurance','commercial property','replacement cost'];
  const rules=[
    ['conditions','policy',policy,/^conditions?$/,[/\brules of conduct\b|\b(?:duties|responsibilities|cancellation provisions)\b/]],
    ['insuring-agreement','policy',policy,/^insuring agreements?$/,[/\b(?:describe[sd]? (?:the )?coverage|coverage (?:grant|promise)|promise (?:to pay|of protection)|obligation to (?:pay|repair|replace)|obligates? .*indemnify)\b/]],
    ['declarations','policy',policy,/^declarations?$/,[/\b(?:location of the risk|address|location of (?:the )?(?:insured )?property|named insured|policy premium|policy limits)\b/]],
    ['physical-hazard','risk',['risk','risk management','insurable risk'],/^physical hazard$/,[/\b(?:faulty|damaged|defective|exposed|frayed) (?:electrical )?wir(?:ing|es?)\b|\bphysical condition\b|\bclogged\b/]],
    ['peril','risk',['risk','causes of loss','property insurance'],/^peril$/,[/\bcause of (?:the )?loss\b|\b(?:brush )?fire\b.{0,100}\b(?:spreads?|burns?|damages?|destroys?)\b/]],
    ['subrogation','subrogation',property,/^subrogation$/,[/\b(?:recover|recovery|recoup|reimbursement|reimburse|suit)\b/,/\b(?:third party|third-party|negligent|responsible party|at.fault)\b/,/\b(?:paid|paying|pays|payment|after)\b/]],
    ['replacement-cost','valuation',property,/^replacement cost$/,[/\b(?:without (?:deducting )?depreciation|no depreciation|depreciation will not be a factor|new for old|without deduction for (?:age|wear))\b/]],
    ['actual-cash-value','valuation',property,/^(?:actual cash value|acv)$/,[/\b(?:depreciated value|(?:replacement cost|value) (?:less|minus) depreciation|accounts? for depreciation)\b/]],
    ['binder','binder',['binders','policy documents','property and casualty insurance'],/^binder$/,[/\b(?:temporary (?:insurance|coverage)|coverage before (?:the )?(?:formal )?policy|pending (?:the )?policy)\b/]],
    ['deductible','deductible',['deductibles','property insurance','property and casualty insurance'],/^deductible$/,[/\b(?:insured|policyholder)\b/,/\b(?:assume|bear|pays?|pay for|responsible for|share)\b/,/\b(?:amount|portion|part|share)\b/,/\b(?:loss|claim|damage)\b/]],
    ['proof-of-loss','proof',['policy conditions','proof of loss','property and casualty insurance'],/^proof of loss$/,[/\bsworn\b/,/\b(?:statement|form|document)\b/,/\b(?:loss|claim|damage)\b/]],
    ['appraisal','appraisal',['appraisal','policy conditions','property insurance'],/^(?:the )?amount of (?:the )?loss[.]?$|^appraisal$/,[/\b(?:appraisal|disagree|dispute)\b/,/\b(?:amount|value|estimate|cost)\b|\bappraisal provision\b/]],
    ['occurrence-limit','limits',['liability','policy limits and coinsurance'],/^occurrence limit$/,[/\b(?:one|single) (?:event|occurrence|incident|accident)\b/,/\b(?:maximum|limit|cap|all losses|all claims)\b/]],
    ['insurable-interest','interest',['insurable interest'],/^(?:an )?insurable interest[.]?$/,[/\b(?:lender|bank|creditor|mortgagee)\b/,/\b(?:loan|financ\w*|collateral|security|mortgage)\b/]]
  ];
  const review=reason=>({status:'needs-review',reason,version:VERSION});
  function classify(q){
    if(!q||typeof q!=='object'||!Array.isArray(q.options)||q.options.length<2||q.options.length>4||!Number.isInteger(q.correct)||q.correct<0||q.correct>=q.options.length)return review('invalid-question');
    const stem=norm(q.question),topic=norm(q.topic),opts=q.options.map(norm),answer=opts[q.correct];
    if(!stem||!topic||opts.some(x=>!x)||new Set(opts).size!==opts.length)return review('invalid-question');
    // Do not infer concepts from a stored answer alone; ambiguous or inverse stems
    // are intentionally left to manual review. One narrow depreciation phrase is positive.
    if(/\b(?:except|false|incorrect|least|never|isn't|aren't|doesn't|don't|cannot|not)\b/.test(stem.replace(/\bdepreciation will not be a factor\b/g,'depreciation excluded')))return review('inverse-or-ambiguous');
    const matches=rules.filter(([, ,topics, ,cues])=>topics.includes(topic)&&cues.every(re=>re.test(stem)));
    if(topic==='policy limits and coinsurance'&&/\bminimum\b/.test(stem)&&/\bcoinsurance\b/.test(stem)){
      const value=stem.match(/\b(?:value of (?:the )?(?:home|building|property) is|(?:home|building|property) (?:value is|is valued at))\s*\$\s*([\d,]+(?:\.\d{1,2})?)/);
      const rate=stem.match(/\b(\d{1,3}(?:\.\d+)?)\s*%\s*coinsurance\b/);
      const money=answer.match(/^\$\s*([\d,]+(?:\.\d{1,2})?)$/);
      if(!value||!rate||!money||matches.length)return review('coinsurance-inputs');
      const amount=Number(value[1].replace(/,/g,'')),pct=Number(rate[1]),selected=Number(money[1].replace(/,/g,''));
      const required=Math.round(amount*pct)/100; // round to cents
      if(!Number.isFinite(amount)||amount<=0||amount>1e12||pct<=0||pct>100||selected!==required)return review('answer-mismatch');
      return {status:'ready',concept:'coinsurance',template:'coinsurance',version:VERSION,params:{amount,pct,required}};
    }
    if(matches.length!==1)return review(matches.length?'ambiguous-concept':'unknown-concept');
    const [concept,template,,expected]=matches[0];
    if(!expected.test(answer))return review('answer-mismatch');
    return {status:'ready',concept,template,version:VERSION,params:{}};
  }
  return Object.freeze({VERSION,classify});
});
