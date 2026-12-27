/* Approved reusable educational illustrations; no user HTML, no external assets. */
(function(root,factory){
  'use strict';
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./visual-engine.js'));
  else root.StudyLabVisualTemplates=factory(root.StudyLabVisualEngine);
})(typeof globalThis==='object'?globalThis:this,function(engine){
  'use strict';
  const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const green='#17664a',ink='#24354b',muted='#526274',blue='#4569a0',paper='#f1f5fa';
  const rect=(x,y,w,h,highlight=false)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="9" fill="'+(highlight?'#dcf3e7':paper)+'" stroke="'+(highlight?green:'#b4c4d4')+'"/>';
  const text=(x,y,s,size=12,bold=false,color=ink)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+color+'" font-size="'+size+'"'+(bold?' font-weight="700"':'')+'>'+esc(s)+'</text>';
  const line=(x1,y1,x2,y2,color=muted)=>'<path d="M'+x1+' '+y1+' L'+x2+' '+y2+'" stroke="'+color+'" stroke-width="2" fill="none"/>';
  function arrow(x1,y1,x2,y2,color=muted){
    const angle=Math.atan2(y2-y1,x2-x1),a=angle+Math.PI*0.8,b=angle-Math.PI*0.8;
    return line(x1,y1,x2,y2,color)+line(x2,y2,Math.round(x2+8*Math.cos(a)),Math.round(y2+8*Math.sin(a)),color)+line(x2,y2,Math.round(x2+8*Math.cos(b)),Math.round(y2+8*Math.sin(b)),color);
  }
  function panel(x,y,w,h,label,detail,active=false){
    return rect(x,y,w,h,active)+text(x+w/2,y+24,label,12,true,active?green:ink)+text(x+w/2,y+43,detail,10,false,muted);
  }
  function sequence(cards,active){
    return cards.map((a,i)=>panel(7+i*111,48,103,58,a[0],a[1],i===active)).join('')+arrow(109,119,125,119)+arrow(220,119,236,119);
  }
  const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(n);
  const renderers={
    policy(c){
      const rows=[['declarations','Declarations','Who / what / where / when'],['insuring-agreement','Insuring agreement','Coverage promise'],['conditions','Conditions','Duties and procedures'],['exclusions','Exclusions','What is not covered']];
      return {title:'Anatomy of a policy',height:242,body:rows.map((r,i)=>panel(22,7+i*58,296,53,r[1],r[2],c.concept===r[0])).join(''),caption:'The highlighted section answers the question. Exclusions and conditions can modify the coverage grant.'};
    },
    risk(c){
      const wiring='<rect x="37" y="12" width="39" height="31" rx="4" fill="#6b829a"/><path d="M46 18v10h20v10M65 18v6H51v14" stroke="#ffd075" stroke-width="3" fill="none"/>';
      const brush='<path d="M39 42l7-23 8 18 7-27 8 28 7-16 7 20" stroke="#96703e" stroke-width="3" fill="none"/>';
      const fire='<path d="M169 8q-17 23-10 25q-13-9-14 5q5 17 25 14q24-5 17-22q-2 8-9 8q4-14-9-30Z" fill="#d76c35"/>';
      const house='<path d="M245 27l35-21 35 21Z" fill="#526274"/><rect x="252" y="27" width="56" height="24" fill="#929ba2"/><path d="M260 29l8 10-4 10M290 28l-6 11 9 10" stroke="#5d3b2c" fill="none" stroke-width="2"/>';
      return {title:'Hazard → peril → loss',height:150,body:(c.concept==='physical-hazard'?wiring:brush)+fire+house+sequence([['Hazard',c.concept==='physical-hazard'?'Faulty wiring':'Dry vegetation'],['Peril','Fire'],['Loss','Property damage']],c.concept==='physical-hazard'?0:1)+text(170,143,'Risk = possibility of loss',12,true),caption:'A hazard increases the chance or severity of loss. A peril causes the loss.'};
    },
    subrogation(){
      return {title:'Subrogation: recovery after payment',height:208,body:panel(9,12,120,60,'Insured','Property owner')+panel(211,12,120,60,'Insurer','Pays covered claim',true)+arrow(209,42,131,42,green)+text(170,32,'Payment',10,true)+panel(110,138,120,60,'Third party','Responsible party')+arrow(221,136,272,75,green)+text(279,114,'Recovery',10,true)+arrow(115,136,68,75)+text(63,114,'Damage',10),caption:'After paying a covered claim, an insurer may exercise the insured’s recovery rights against a responsible third party.'};
    },
    valuation(c){
      const active=c.concept==='replacement-cost';
      return {title:'Replacement cost vs. actual cash value',height:160,body:panel(8,12,154,62,'Replacement cost','Comparable new item',active)+panel(178,12,154,62,'Actual cash value','Accounts for depreciation',!active)+text(85,104,'$4,000',24,true,active?green:ink)+text(255,104,'$2,500',24,true,!active?green:ink)+arrow(141,125,199,125)+text(170,150,'Example: $1,500 depreciation',12),caption:'Illustrative valuation before deductible and limits. ACV methods vary; replacement cost generally does not deduct depreciation, subject to policy terms.'};
    },
    binder(){
      return {title:'Temporary coverage timeline',height:132,body:panel(8,38,158,56,'Binder','Temporary insurance',true)+panel(174,38,158,56,'Policy','Formal policy')+line(12,105,328,105,blue)+text(82,26,'Coverage starts',11,true)+text(254,26,'Policy issued',11,true)+arrow(166,106,182,106),caption:'An authorized binder can provide temporary coverage until the policy is issued or the binder terminates under its terms.'};
    },
    deductible(){
      return {title:'Deductible: share of a covered loss',height:145,body:text(170,23,'Illustrative covered loss: $6,000',13,true)+'<rect x="12" y="40" width="316" height="38" rx="7" fill="#dce7f5"/><rect x="12" y="40" width="79" height="38" rx="7" fill="#f1ce91"/>'+text(51,64,'$1,500',12,true)+text(209,64,'$4,500',14,true)+text(51,100,'Insured',12,true)+text(209,100,'Insurer',12,true,green)+text(170,130,'$6,000 − $1,500 = $4,500',13,true),caption:'A fixed deductible is the portion of a covered loss the insured bears; example assumes no other adjustments.'};
    },
    proof(){
      return {title:'Sworn proof of loss',height:182,body:rect(35,7,270,166,true)+text(170,32,'PROOF OF LOSS',15,true,green)+line(53,44,287,44)+text(170,64,'Date and cause of loss')+text(170,88,'Damaged property and amount')+text(170,112,'Supporting information')+line(69,140,271,140)+text(170,157,'Signed / sworn statement',11,true),caption:'Illustrative document, not an actual form. The policy specifies the required contents and timing.'};
    },
    appraisal(){
      return {title:'Appraisal determines amount of loss',height:170,body:panel(9,10,154,60,'Insured estimate','$22,000')+panel(177,10,154,60,'Insurer estimate','$14,000')+arrow(86,71,143,108)+arrow(254,71,197,108)+panel(81,109,178,54,'Appraisal','Determines amount',true),caption:'An amount-of-loss dispute is distinct from a decision about whether the policy covers the loss.'};
    },
    limits(){
      return {title:'One occurrence vs. aggregate',height:160,body:rect(9,7,322,146)+text(170,27,'Aggregate: $2 million',13,true)+rect(20,38,300,73,true)+text(170,55,'One occurrence: $1 million',12,true,green)+'<rect x="27" y="65" width="143" height="25" fill="#c3dfef"/><rect x="170" y="65" width="86" height="25" fill="#c6bce8"/><rect x="256" y="65" width="57" height="25" fill="#b6dfca"/>'+text(98,82,'$500k',11,true)+text(213,82,'$300k',11,true)+text(284,82,'$200k',10,true)+text(170,102,'Three claims, one event',10)+text(170,135,'Remaining aggregate: $1 million',12,true),caption:'Illustrative limits. The occurrence limit applies to a single event; an applicable aggregate caps total covered losses over the period.'};
    },
    interest(){
      return {title:'Financial stake in collateral',height:170,body:panel(10,10,145,60,'Owner','Owns property')+panel(185,10,145,60,'Lender','Secured loan',true)+arrow(83,72,138,105)+arrow(257,72,202,105)+panel(84,109,172,53,'Collateral','Both have a stake',true),caption:'A lender can have insurable interest because damage to secured collateral can cause financial loss.'};
    },
    coinsurance(c){
      const {amount,pct,required}=c.params;
      const label=n=>money(n).replace(/\.00$/,'');
      return {title:'Required insurance for coinsurance',height:150,body:text(170,22,'Property value × requirement',13,true)+text(170,54,label(amount)+' × '+pct+'%',17,true)+line(35,66,305,66)+rect(30,76,280,64,true)+text(170,98,'Minimum required insurance',12,true,green)+text(170,125,label(required),22,true,green),caption:'Meeting the stated insurance-to-value requirement avoids a coinsurance penalty in the simplified example; coverage, limits and deductibles still apply.'};
    }
  };
  // The standalone library uses explicitly approved concepts, not course questions.
  const libraryConcepts=Object.freeze({
    'conditions':'policy','insuring-agreement':'policy','declarations':'policy',
    'physical-hazard':'risk','peril':'risk','subrogation':'subrogation',
    'replacement-cost':'valuation','actual-cash-value':'valuation','binder':'binder',
    'deductible':'deductible','proof-of-loss':'proof','appraisal':'appraisal',
    'occurrence-limit':'limits','insurable-interest':'interest','coinsurance':'coinsurance'
  });
  function figureFor(result){
    if(!Object.hasOwn(renderers,result.template))return null;
    const view=renderers[result.template](result);
    return '<figure class="study-visual" data-visual-concept="'+esc(result.concept)+'"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 '+view.height+'" width="100%" role="img" aria-label="'+esc(view.title)+'" font-family="system-ui,sans-serif"><title>'+esc(view.title)+'</title><rect width="340" height="'+view.height+'" fill="#fff" rx="10"/>'+view.body+'</svg><figcaption>'+esc(view.caption)+'</figcaption></figure>';
  }
  const bppIllustrationIds=Object.freeze(["exam-screenshot-eacf9df3cf01c4f01d21953dd364f61e","exam-screenshot-13c28136b50f75f72547223abc1d4950","exam-screenshot-dc001be06b11e4d359c20608606ffd00","exam-screenshot-c6c5e1d229ddb0b846c3443d8da56bcf","exam-screenshot-4c31ff84b06ff195ea193e80370bce14","exam-screenshot-77b6af71ff032bbeef50ffc0120d8b3f","exam-screenshot-a8d8c51edccc17f45acf0b942bddc18a","exam-screenshot-623f4b19b0f95584d198a3f8c1c2270f","exam-screenshot-adbe8eea784cde0d52edae28dc512de3","exam-screenshot-3dd3ab331d1d82d6558730dff6ca9804","exam-screenshot-273bff7a8ac3becf51bc2b361b04617f","exam-screenshot-74a350ed987209ca7523a3272abb20b1","exam-screenshot-61331d4eb39005fc9c641e5db6aae88a","exam-screenshot-9b20708ccef23a1af4a5c29444784ca2","exam-screenshot-521fe7d8a3242da5ce6ed635e8e4b495","exam-screenshot-818c7e97b14a887fc4b5ca9177638ada","exam-screenshot-025a439acdb194d91e82f3fb43dabf2c"]);
  function renderBppIllustration(id){
    const index=bppIllustrationIds.indexOf(id);
    if(index<0)return null;
    const firstSheet=index<9;
    const tile=firstSheet?index:index-9;
    const columns=firstSheet?3:2,rows=firstSheet?3:4;
    const width=firstSheet?1536:1199,height=firstSheet?1024:1312;
    const tileWidth=width/columns,tileHeight=height/rows;
    const x=(tile%columns)*tileWidth,y=Math.floor(tile/columns)*tileHeight;
    const url='./visual-bpp-'+(firstSheet?'1':'2')+'.jpg';
    return '<figure class="study-visual"><svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="'+[x,y,tileWidth,tileHeight].join(' ')+'" role="img" aria-label="Illustrated commercial property scenario"><image href="'+url+'" width="'+width+'" height="'+height+'" preserveAspectRatio="none"/></svg></figure>';
  }
  function renderVisual(q){
    const illustration=renderBppIllustration(q.id);
    if(illustration)return illustration;
    const result=engine.classify(q);
    return result.status==='ready'?figureFor(result):null;
  }
  function renderConcept(concept){
    if(typeof concept!=='string'||!Object.hasOwn(libraryConcepts,concept))return null;
    const params=concept==='coinsurance'?{amount:240000,pct:75,required:180000}:{};
    return figureFor({concept,template:libraryConcepts[concept],params});
  }
  return Object.freeze({renderVisual,renderConcept});
});
