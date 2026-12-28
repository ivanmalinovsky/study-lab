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
  const scenarioAtlases=[
    {
      "asset": "visual-bpp-1.jpg",
      "width": 1536,
      "height": 1024,
      "columns": 3,
      "rows": 3,
      "ids": [
        "exam-screenshot-eacf9df3cf01c4f01d21953dd364f61e",
        "exam-screenshot-13c28136b50f75f72547223abc1d4950",
        "exam-screenshot-dc001be06b11e4d359c20608606ffd00",
        "exam-screenshot-c6c5e1d229ddb0b846c3443d8da56bcf",
        "exam-screenshot-4c31ff84b06ff195ea193e80370bce14",
        "exam-screenshot-77b6af71ff032bbeef50ffc0120d8b3f",
        "exam-screenshot-a8d8c51edccc17f45acf0b942bddc18a",
        "exam-screenshot-623f4b19b0f95584d198a3f8c1c2270f",
        "exam-screenshot-adbe8eea784cde0d52edae28dc512de3"
      ]
    },
    {
      "asset": "visual-bpp-2.jpg",
      "width": 1199,
      "height": 1312,
      "columns": 2,
      "rows": 4,
      "ids": [
        "exam-screenshot-3dd3ab331d1d82d6558730dff6ca9804",
        "exam-screenshot-273bff7a8ac3becf51bc2b361b04617f",
        "exam-screenshot-74a350ed987209ca7523a3272abb20b1",
        "exam-screenshot-61331d4eb39005fc9c641e5db6aae88a",
        "exam-screenshot-9b20708ccef23a1af4a5c29444784ca2",
        "exam-screenshot-521fe7d8a3242da5ce6ed635e8e4b495",
        "exam-screenshot-818c7e97b14a887fc4b5ca9177638ada",
        "exam-screenshot-025a439acdb194d91e82f3fb43dabf2c"
      ]
    },
    {
      "asset": "visual-bpp-a.jpg",
      "width": 1247,
      "height": 1261,
      "columns": 2,
      "rows": 5,
      "ids": [
        "exam-screenshot-f12a9eecb9b745a9d973100d74e016d9",
        "exam-screenshot-b7ef98409be955aaa78f3897718972b5",
        "exam-screenshot-ee954e4e4049b1122178b57cfc1f5355",
        "exam-screenshot-a0fd1f9e6dd2d3ae4d7799ee5a25459a",
        "exam-screenshot-c560ca2ce3aeeb4e3a92ea2be982f7a3",
        "exam-screenshot-19967eea6bb17e71a8a3b9ded602b91d",
        "exam-screenshot-13e8edf03b294b955c87f0a42cfc35d8",
        "exam-screenshot-640fb268e23f8489bb84284c5ebb78b1",
        "exam-screenshot-ca9660aa0b73076d12e22ab653c3c374",
        "exam-screenshot-a22ad0e79f8dac1cf2e6dddd7d6f92bf"
      ],
      "crops": {
        "0": [
          0.46,
          0,
          0.54,
          1
        ],
        "2": [
          0.37,
          0,
          0.63,
          1
        ],
        "8": [
          0.41,
          0,
          0.59,
          1
        ]
      }
    },
    {
      "asset": "visual-bpp-b.jpg",
      "width": 1774,
      "height": 887,
      "columns": 2,
      "rows": 5,
      "ids": [
        "exam-screenshot-8fdb1b0dfb2ad206ab29985647882adf",
        "exam-screenshot-5b2aca7fc340f48a006b33ddd94ff099",
        "exam-screenshot-e318f217ed0b1c6ddce54eb9531f9a92",
        "exam-screenshot-ca1b25bee6b35b34234b0a4bf59defc0",
        "exam-screenshot-1a8dfcccae53e045ad691f587425d4a4",
        "exam-screenshot-0f5f80caa262bc1354b274c8189807ae",
        "exam-screenshot-ee202309b7b391935d53e6ddd97f8451",
        "exam-screenshot-c1d3a3a1cec5fcc2ad506fe513259546",
        "exam-screenshot-d4f132b532d6de93bb29b2531e37911e",
        "exam-screenshot-339d76ce7b58c0645cc3bed4c96ae289"
      ],
      "tiles": [
        0,
        2,
        4,
        6,
        1,
        3,
        5,
        7,
        8,
        9
      ]
    },
    {
      "asset": "visual-cpp-a.jpg",
      "width": 1246,
      "height": 1263,
      "columns": 2,
      "rows": 4,
      "ids": [
        "exam-screenshot-e0490afea0ac48e582c7f57339dbac3d",
        "exam-screenshot-0b2a1ead6e62e11df213398fa8ed3adf",
        "exam-screenshot-83214bbe0ec7bf61f2b8b02ea1e023b3",
        "exam-screenshot-42fc0dbc39bec679a6f205cdff30ef9f",
        "exam-screenshot-943590aaffd39050642ea463999168a1",
        "exam-screenshot-07a987bdeca3c4d80fe9dbb946d7f442",
        "exam-screenshot-e98cf66414ccb273d271e29bbdeca58d"
      ]
    },
    {
      "asset": "visual-cpp-b.jpg",
      "width": 1536,
      "height": 1024,
      "columns": 2,
      "rows": 3,
      "ids": [
        "exam-screenshot-f1ecd607c40b4c8c39892c94db49e4ac",
        "exam-screenshot-9dd090ede2b0eae14d0dd0c44f0101d1",
        "exam-screenshot-3e426378a9d71530e18906f8dba2c951",
        "exam-screenshot-af34c072fa62310a5cb6ba8988a8dd46",
        "exam-screenshot-6259d19df05b9bec035cec6d2e66e626",
        "exam-screenshot-31f3a156d3f972f360a83bcbe77b64ce"
      ]
    },
    {
      "asset": "visual-liab-a.jpg",
      "width": 1218,
      "height": 1290,
      "columns": 2,
      "rows": 5,
      "ids": [
        "exam-screenshot-16d4bd3aec6262a7ced80e5e500c22dd",
        "exam-screenshot-e462bd706ef0b37526abba9991256b94",
        "exam-screenshot-3586890392ba36d1ed02dc77625b007d",
        "exam-screenshot-a10841217b720fe18bbe906351a4acdb",
        "exam-screenshot-3539a47e99fc54faf764ee43969e8262",
        "exam-screenshot-2efcabba82ea232784815a8acd36883b",
        "exam-screenshot-e0af2d7cadc06804772228332d974b7a",
        "exam-screenshot-2c2ede82e320a5ea65d92ae4eb99074c",
        "exam-screenshot-d86f207a72f799fe437712d1e0b47f13"
      ],
      "crops": {
        "2": [
          0.48,
          0,
          0.52,
          0.78
        ],
        "3": [
          0,
          0,
          0.71,
          0.79
        ],
        "5": [
          0,
          0,
          0.59,
          0.76
        ]
      }
    },
    {
      "asset": "visual-liab-b.jpg",
      "width": 1774,
      "height": 887,
      "columns": 2,
      "rows": 4,
      "ids": [
        "exam-screenshot-43fc6962b0fc0cb32757240f560eaf49",
        "exam-screenshot-d4798507e70f8279d1ce21faf3959460",
        "exam-screenshot-66b875d3a668d4d9f94e874abc8988f1",
        "exam-screenshot-5f747d7cb93ee98a3847919625b7e170",
        "exam-screenshot-2276f1f7b55891167f052fdf850373dc",
        "exam-screenshot-6049c994ed896dab944c277af7387e50",
        "exam-screenshot-8627f8698162ccde4bcdf4753c108ccf",
        "exam-screenshot-eeeec91d0ea5b83b6ca34239f856b1f4"
      ],
      "crops": {
        "0": [
          0.39,
          0,
          0.61,
          0.6
        ]
      }
    },
    {
      "asset": "visual-liab-c.jpg",
      "width": 1199,
      "height": 1312,
      "columns": 2,
      "rows": 4,
      "ids": [
        "exam-screenshot-8f2047991b310e3a940e490efbf23501",
        "exam-screenshot-c19016fa51014e33ca1cb6b923febe36",
        "exam-screenshot-5c42e3e31bc051640602decf84f462aa",
        "exam-screenshot-8c8d4fc486b212d0509eda127ce2ba15",
        "exam-screenshot-a87d68d29df78ebd1d1b0ec39769ed30",
        "exam-screenshot-13358300df241f6f0f042573e53d724e",
        "exam-screenshot-1bea68b531967e1af95d6a8df9fd92e8",
        "exam-screenshot-dbfef9c400891757a239ec767c139acf"
      ],
      "crops": {
        "7": [
          0,
          0,
          1,
          0.72
        ]
      }
    },
    {
      "asset": "visual-prop-a.jpg",
      "width": 1774,
      "height": 887,
      "columns": 2,
      "rows": 3,
      "ids": [
        "exam-screenshot-40787b0d1f5f94ac6b3d2d31fa7c5b80",
        "exam-screenshot-a447078769b13567cf1f17e34993e7d7",
        "exam-screenshot-2fe5e68e1de75bbe490d5ac6dbe5ee09",
        "exam-screenshot-8147b0ff44300ab715dc24fe88a54d43",
        "exam-screenshot-942fec91c527a41386aa2c345f480e66",
        "exam-screenshot-259559ef37434cc475e71ddd268ffa1d"
      ]
    },
    {
      "asset": "visual-prop-b.jpg",
      "width": 1774,
      "height": 887,
      "columns": 2,
      "rows": 3,
      "ids": [
        "exam-screenshot-08b3752349cdece8124dd16685cd1cac",
        "exam-screenshot-995b884b56aca57ec853eeae3cca8b7a",
        "exam-screenshot-dfeb649a54c6afb8cb0bfdd7d3c85271",
        "exam-screenshot-4d2dc12c7917de3fa19fd9e955f0bd34",
        "exam-screenshot-0d9b2ed4220d0f13a93f5950b252c572",
        "exam-screenshot-bf95b3c8ef4c97c2174081a672985b19"
      ],
      "crops": {
        "3": [
          0,
          0,
          1,
          0.48
        ]
      }
    }
  ];
  const scenarioById=new Map(scenarioAtlases.flatMap(atlas=>
    atlas.ids.map((id,index)=>[id,{atlas,index}])
  ));
  function renderScenarioIllustration(id){
    const entry=scenarioById.get(id);
    if(!entry)return null;
    const {atlas,index}=entry;
    const {asset,width,height,columns,rows,tiles,crops}=atlas;
    const tile=tiles?.[index]??index;
    const [left,top,visibleWidth,visibleHeight]=crops?.[index]??[0,0,1,1];
    const cellWidth=width/columns,cellHeight=height/rows;
    const x=(tile%columns+left)*cellWidth,y=(Math.floor(tile/columns)+top)*cellHeight;
    const viewBox=[x,y,visibleWidth*cellWidth,visibleHeight*cellHeight].join(' ');
    return '<figure class="study-visual"><svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="'+viewBox+'" role="img" aria-label="Illustrated insurance scenario"><image href="./'+asset+'" width="'+width+'" height="'+height+'" preserveAspectRatio="none"/></svg></figure>';
  }
  function renderVisual(q){
    const illustration=renderScenarioIllustration(q.id);
    if(illustration)return illustration;
    const result=engine.classify(q);
    return result.status==='ready'?figureFor(result):null;
  }
  const questionSceneSheets=Object.freeze({"property":{"width":1086,"height":1448},"policy":{"width":1448,"height":1086},"risk":{"width":1448,"height":1086}});
  // Keep reusable artwork public and draw the study caption from the local card.
  const sceneRules=[
    ['property',8,/mortgage|lender|collateral|insurable interest/],
    ['property',5,/vacancy|vacant|unoccupied/],
    ['property',6,/builder.?s risk|under construction|building under construction/],
    ['property',7,/inventory|merchandise|reporting form|stock held/],
    ['property',9,/replacement cost|actual cash value|depreciat/],
    ['property',3,/water damage|burst pipe|flood|sprinkler leak/],
    ['property',2,/windstorm|hailstorm|hail damage|tornado|wind and hail/],
    ['property',4,/burglary|stolen|theft|shoplift/],
    ['property',10,/glass breakage|broken window|debris removal/],
    ['property',11,/business income|business interruption|lost rental|lost rent/],
    ['policy',4,/appraisal|umpire|repair estimates/],
    ['policy',5,/proof of loss|photos of damage|notify the insurer|notice of loss/],
    ['policy',8,/aggregate limit|occurrence limit|blanket limit/],
    ['policy',7,/coinsurance|deductible|deducted/],
    ['policy',10,/insurance commissioner|\bnaic\b|state regulation/],
    ['policy',11,/credit report|consumer report|consumer reporting|fair credit/],
    ['policy',2,/cancellation|cancel the policy|nonrenewal|nonrenew|notice period/],
    ['policy',0,/binder|declarations|insuring agreement|endorsement|policy conditions/],
    ['policy',1,/consideration|contract of adhesion|unilateral|aleatory|competent parties|offer and acceptance|utmost good faith/],
    ['risk',10,/subrogation|rights of recovery/],
    ['risk',2,/strict liability|defective product|manufacturing defect/],
    ['risk',3,/vicarious liability|employer.*employee/],
    ['risk',1,/reasonable person|unattended spill|customer.*slip/],
    ['risk',4,/punitive damages|malicious prosecution|slander|discrimination|wrongful eviction|arbitration/],
    ['risk',0,/vehicle damage|collision|property damage liability|auto accident|rear.ends/],
    ['risk',6,/physical hazard|faulty wiring|defective wiring/],
    ['risk',7,/speculative|pure risk|investment/],
    ['risk',8,/large numbers|pooling|law of averages/],
    ['risk',5,/risk reduction|loss reduction|risk control|reduce the likelihood/],
    ['policy',6,/indemnity|indemnification|insurer pays|covered claim|claim payment/],
    ['property',1,/fire|firefighter|lava|volcanic/]
  ];
  const topicScenes={
    'Property Insurance':['property',0],
    'Building and Personal Property (BPP)':['property',0],
    'Property and Casualty Insurance':['risk',9],
    'Policy Conditions':['policy',0],
    'Liability':['risk',4],
    'Risk':['risk',5],
    'Policy Documents':['policy',0],
    'Commercial Package Policy (CPP)':['risk',11],
    'Deductibles':['policy',7],
    'Insurers':['policy',9],
    'Policy Limits and Coinsurance':['policy',7],
    'Insurable Interest':['property',8],
    'Risk management':['risk',5],
    'Fair Credit Reporting Act':['policy',11],
    'Insurance Contracts':['policy',1],
    'Indemnity':['policy',6],
    'Causes of Loss':['property',1],
    'Policy Structure':['policy',0],
    'Binders':['policy',0],
    'Large numbers':['risk',8],
    'Pure vs speculative':['risk',7],
    'Commercial Property':['property',0],
    'Appraisal':['policy',4],
    'Extended coverage':['property',2],
    'Federal Insurance Regulation':['policy',10],
    'Insurable risk':['risk',9],
    'Regulation':['policy',10],
    'Business Income':['property',11],
    'Contract Law':['policy',1],
    'Direct loss':['property',1],
    'Duties after loss':['policy',5],
    'Federal Insurance Laws':['policy',10],
    'Insurer duties':['policy',6],
    'Mortgage clause':['property',8],
    'Notice of loss':['policy',5],
    'Proof of loss':['policy',5],
    'Replacement cost':['property',9],
    'Salvage':['risk',2]
  };
  const sceneDescriptions={
    property:['Commercial building and its contents','Fire damage at a storefront','Weather damages a warehouse roof','Water from a burst pipe damages cartons','Stock missing after a break-in','Vacant storefront','Warehouse being built','Inventory in a working warehouse','Lender and owner at the insured building','Old equipment and a new equivalent','Damaged storefront glass','Temporarily closed business'],
    policy:['Insurance papers organized in a folder','Parties signing a contract','Written notice and a calendar','Inspecting physical damage','Comparing estimates for one loss','Documenting a loss','Insurer paying a claim','Calculating the covered portion of a loss','One umbrella over multiple businesses','An insurance office handling many policies','Insurance office and government regulator','Reviewing a consumer credit report'],
    risk:['Vehicle damages another person’s fence','Customer slips in a store','Defective auto component','Employee works around customers','Civil liability dispute in court','Monitoring and managing property risk','Faulty wiring increases fire risk','Potential gains and losses','Risk spread across many people and buildings','Financial protection for a business','Insured, insurer and a third party','Commercial policy documents for a business']
  };
  const englishText=value=>typeof value==='string'&&value.trim()&&!/[\u0400-\u04ff]/u.test(value)?value.trim():'';
  function selectQuestionScene(q){
    const text=[q.options?.[q.correct],q.question,q.example].filter(Boolean).join(' ').toLowerCase();
    const match=sceneRules.find(([, ,pattern])=>pattern.test(text));
    return match?match.slice(0,2):Object.hasOwn(topicScenes,q.topic)?topicScenes[q.topic]:['policy',0];
  }
  // English captions for two existing bilingual practice cards.
  const englishScenes={
  "practice-4daa3ec104db5311b55eaad0f35caa69": [
    "Three customers are hurt when one shelf collapses. Their claims arise from one event.",
    "The occurrence limit applies to one event. The aggregate limit applies across the policy period."
  ],
  "practice-efc764618bd669d59886b4f7b18e1cc2": [
    "A delivery driver dents a parked car while making a delivery.",
    "An employer may be vicariously liable for an employee’s negligence within the scope of employment."
  ]
};
  function renderQuestionScene(q){
    if(!q||scenarioById.has(q.id))return null;
    const [group,index]=selectQuestionScene(q);
    const sheet=questionSceneSheets[group];
    const tile=sheet.tiles?.[index]??index;
    const cellWidth=sheet.width/3,cellHeight=sheet.height/4;
    const box=[(tile%3)*cellWidth,Math.floor(tile/3)*cellHeight,cellWidth,cellHeight].join(' ');
    const alt=sceneDescriptions[group][index];
    const example=englishScenes[q.id]?.[0]||englishText(q.example);
    const takeaway=englishScenes[q.id]?.[1]||englishText(q.memory)||englishText(q.explanations?.[q.correct])||englishText(q.options?.[q.correct]);
    const caption=(example?'<p><strong>Example:</strong> '+esc(example)+'</p>':'')+
      (takeaway?'<p><strong>Remember:</strong> '+esc(takeaway)+'</p>':'');
    return '<figure class="study-visual" data-question-scene="'+group+'-'+index+'"><svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="'+box+'" role="img" aria-label="'+esc(alt)+'"><image href="./visual-scene-'+group+'.jpg" width="'+sheet.width+'" height="'+sheet.height+'" preserveAspectRatio="none"/></svg><figcaption>'+caption+'</figcaption></figure>';
  }
  function renderConcept(concept){
    if(typeof concept!=='string'||!Object.hasOwn(libraryConcepts,concept))return null;
    const params=concept==='coinsurance'?{amount:240000,pct:75,required:180000}:{};
    return figureFor({concept,template:libraryConcepts[concept],params});
  }
  return Object.freeze({renderVisual,renderQuestionScene,renderConcept});
});
