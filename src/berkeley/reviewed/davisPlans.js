// CAAN 3390. The building frame is anchored to the west lobby.
// West public segment and split stair study only. Guidance stays off for the
// second floor until independent two-way review. Other sheets are references.
// All five visitor sheets place the west bank at the same wall. Native
// coordinates in the 1400 × 1961 graphics, measured from the top left.
const fromV=v=>2+.073*(1715-v),fromU=u=>1+.072*(u-741);
export const bank={wall:fromU(455),face:[fromV(1438),fromV(1399)],
 x:fromV(1418.5),z:fromU(485)};
const studyBreak=(start,end)=>[(fromV(start)+fromV(end))/2,bank.wall,fromV(start)-fromV(end),0];
export function westPlans(t=(key,text)=>text){
 const rooms=[
  [t('davis.lobby','West lobby'),0,bank.wall,27.8,16-bank.wall],
  ['193',2,-44,15,44+bank.wall]
 ].map(([name,x,z,w,d])=>({name,x,z,w,d,kind:'room'}));
 const features=[
  ['west','exit',t('davis.exit','West exit'),1,1],
  ['circulation','service',t('davis.desk','Circulation'),10.7,11],
  ['welcome','service',t('davis.welcome','Welcome Desk'),17.1,6,true],
  ['wellness','service',t('davis.wellness','Wellness Info Desk'),14,-13],
  ['pc','computer',t('davis.computers','Computers'),5.8,-15.7],
  ['west-stair','stairs',t('davis.stairs','Stairs'),20.5,-24.4,true],
  ['central-stair','stairs',t('davis.stairs','Stairs'),26,1,true],
  ['west-lift','lift',t('davis.lift','Elevator'),bank.x,bank.z,true],
  ['west-wc','restroom',t('davis.wc','Restrooms'),21,-29,true]
 ].map(([id,kind,name,x,z,planOnly=false])=>({id,kind,name,x,z,to:[],estimated:true,planOnly}));
 const first={building:'ucd-3390',id:'1',revision:13,estimated:true,trainingEligible:false,y:0,rooms,features,
  furniture:[[9,11,1.6,8],[13,-15,6,1.2],[5.5,-17,3,1.25],
   // Welcome, low divider and four clear screens. Photo-estimated lanes.
   [18.6,6,1.18,3.2],[4.95,-2.24,.25,3.12],
   ...[-.65,2.35,3.95,5.55].map(z=>[4.95,z,.95,.16])],
  doors:[[0,1,0,4],studyBreak(1614,1641),studyBreak(1516,1539)],links:[],source:'https://library.ucdavis.edu/floor-map-shields/'};
 // Symbols digitized from the visitor sheets. Do not infer routes or heights.
 const mark=(level,[key,kind,name,u,v])=>({
  id:level+'-'+key,kind,name,x:2+.073*(1715-v),z:1+.072*(u-741),
  to:[],planOnly:true,estimated:true
 });
 const printer=t('davis.print','Printer');
 first.features.push(mark('1',['print','printer',printer,486,1635]));

 // UC Davis Library visitor graphics, 1400 × 1961. Coordinates measured on
 // 1000 px-high views. North is left. The open courtyard remains unpainted.
 const unit=1.961, X=v=>2+.073*(1715-v*unit), Z=u=>1+.072*(u*unit-741);
 const label=(key,name)=>t('davis.maps.'+key,name);
 const stacks=label('stacks','Stacks'),folios=label('folios','Folios');
 const source=(url)=>'https://library.ucdavis.edu/wp-content/uploads/'+url+'.png';
 const frame={origin:'West entrance',unit:'m',yaw:.222,registration:'visitor-plan estimate'};
 first.frame=frame;
 first.floorOrder=1;
 first.floorLabel='1 · '+label('first','First floor');
 first.sheet=source('2026/08/FloorMap-1-Top');
 first.features.forEach(f=>{f.source=first.sheet;f.confidence='estimated'});
 const area=(name,u,v,r,b,kind='room')=>({name,x:X(b),z:Z(u),w:X(v)-X(b),d:Z(r)-Z(u),
  kind,estimated:true,planOnly:true,confidence:'estimated'});
 // Native 1400 × 1961 sheet pixels for rooms with bounded wall breaks.
 // Each break is just map ink. No swing, access, inter-floor link or collider.
 const traced=(name,u,v,r,b,kind)=>area(name,u/unit,v/unit,r/unit,b/unit,kind);
 const gap=(a,b,c,d)=>[(X(b/unit)+X(d/unit))/2,(Z(a/unit)+Z(c/unit))/2,
  Math.abs(X(d/unit)-X(b/unit)),Math.abs(Z(c/unit)-Z(a/unit))];
 const openings={
  LL:[gap(474,1586,490,1586),gap(631,1598,631,1618)], // 92, 91
  '2':[gap(351,281,367,281),gap(445,407,464,407), // 251, 253
       gap(259,1072,259,1103),gap(181,1279,212,1279)], // 205, 204
  '3':[gap(390,289,390,307),gap(416,407,434,407)], // 320, 332
  '4':[gap(390,289,390,307),gap(419,407,433,407)] // 420, 432
 };
 const sheets=[
  ['LL',label('lower','Lower level'),'2025/10/FloorMap-LL-Top1',[
   area(label('mapCollection','Map Collection'),61,778,233,875),
   traced(label('lab91','IET Computer Room · 91'),506,1586,631,1719,'studio'),
   area(label('tutoring','Drop-in tutoring'),327,787,430,874,'hall'),
   area('AATC · 87C',522,709,690,805),area('87A',438,839,474,874),area('87B',479,839,514,874),
   traced('92',455,1586,506,1719),area('AATC · 89',354,899,403,977),
   area(label('classrooms','Classrooms · 90A / 90B'),239,900,349,979),
   area(label('digitization','Digitization Lab · 88'),406,900,517,978,'studio'),
   area(stacks+' · A',473,589,517,805),area(folios+' · AZ',522,534,606,586),
   area(label('microforms','Microforms'),528,351,645,413),
   area(stacks+' · B–D',473,248,525,485),area(folios+' · B, D–DD',522,48,648,241)
  ],[310,1450],[[570,434],[570,472]]],
  ['2',label('second','Second floor'),'2026/08/FloorMap-2-Top1',[
   area(label('mainReading','Main Reading Room'),63,241,170,523),
   area(label('branchReading','Nelle Branch Reading Room'),89,26,169,139),
   traced(label('porterReading','Sally Porter Reading Room'),150,1036,259,1167),
   area('202',53,600,128,621),traced('204',94,1223,259,1279),traced('205',259,1036,353,1279),
   area('214',51,145,133,171),area('216',51,117,133,141),
   traced('251',340,281,390,407),traced('253',390,351,485,407),area('252',179,240,217,265),
   area('271',416,151,439,220),area('288',65,710,106,851),
   area(label('lactation','Lactation Room'),177,282,222,363),
   area(label('eastAsian','East Asian Languages Collection'),250,117,409,272),
   traced(label('instruction','Library Instruction Room'),161,1279,508,1381,'studio'),
   area(label('engagement','Academic Engagement and Learning'),112,776,228,851),
   area(label('reference','Reference Collection'),236,778,515,871),
   area(stacks+' · K–L',225,281,258,523),area(folios+' · C, L, M',184,534,278,650),
   area(stacks+' · J–JX',491,49,645,123),area(stacks+' · HC–HX',491,125,645,425),
   area(stacks+' · HB',476,530,644,587),area(folios+' · E–K',607,602,668,663),
   area(stacks+' · E–F',523,766,692,870)
  ],[317,1450],[[156,158],[156,191],[570,471]]],
  ['3',label('third','Third floor'),'2026/08/FloorMap-3-Top',[
   area('DataLab · 360',476,49,645,150,'studio'),
   area(label('periodicals','Current Periodicals'),236,773,386,871),
   area(label('wine','Viticulture and Enology Collection'),104,813,228,852),
   area(label('health','Research and Health Sciences'),104,777,228,810),
   traced('332',340,351,485,407),traced('320',340,245,390,351),area('371',416,151,439,220),area('388',65,710,100,851),
   area(stacks+' · SB–TK',251,119,407,272),area(stacks+' · U–Z',179,283,256,524),
   area(folios+' · S, Z',186,534,280,650),area(folios+' · S',477,219,645,305),
   area(stacks+' · QL',477,307,645,411),area(stacks+' · QH–QK',608,528,645,698),
   area(stacks+' · Q–QA',389,767,691,870)
  ],[272,1450],[[161,740],[206,253],[233,254],[577,469]]],
  ['4',label('fourth','Fourth floor'),'2026/08/FloorMap-4-Top',[
   area(stacks+' · PR–PQ 4000',251,119,407,270),
   area(stacks+' · PQ 3999',505,50,646,160),
   area(folios+' · P, N',476,167,646,412),area(stacks+' · PS–PT',177,284,256,521),
   area(folios+' · PZ',185,535,261,696),traced('432',340,351,485,407),traced('420',340,245,390,351),area('471',416,151,439,220),area('473',475,50,499,91)
  ],[402,484],[[227,247],[577,470]]]
 ];
 const result=[first];
 for(const [id,title,file,rooms,[u,v],wc] of sheets){
  const sheet=source(file),features=[];
  const pin=(key,kind,name,x,z,to=[])=>features.push({id:key,kind,name,x,z,to,estimated:true,
   confidence:'estimated',source:sheet,planOnly:true});
  const point=(key,kind,name,u,v)=>pin(key,kind,name,X(v),Z(u));
  // The two lift banks and west stair align on each posted sheet.
  // Only connect matching symbols. Links are map references, never travel.
  const order=['LL','1','2','3','4'],i=order.indexOf(id);
  const adjacent=[order[i-1],order[i+1]].filter(Boolean);
  const lift=t('davis.lift','Elevator'),stairs=t('davis.stairs','Stairs'),rest=t('davis.wc','Restrooms');
  pin('west-lift','lift',lift,bank.x,bank.z,order.filter(k=>k!==id));
  if(id!=='4')pin('west-stair','stairs',stairs,X(746),Z(198),adjacent.filter(k=>k!=='4'));
  pin('east-lift','lift',lift,X(183),Z(455),order.filter(k=>k!==id));
  // Keep the sheet symbol on F3 separate from the modeled F1–F2 flights.
  if(id!=='4')pin('central-stair','stairs',stairs,X(710),Z(379),
   id==='2'?['1']:id==='LL'?['1']:[]);
  pin(id+'-wc','restroom',rest,2+.073*(1715-v),1+.072*(u-741));
  wc.forEach(([px,py],n)=>point(id+'-wc-'+(n+1),'restroom',rest,px,py));
  pin('south-stair','stairs',stairs,X(505),Z(549),adjacent);
  // The lower-level southwest symbol has no counterpart on F1.
  if(id==='LL')pin('southwest-stair','stairs',stairs,X(680),Z(536));
  if(id==='2'||id==='3')pin('southwest-stair','stairs',stairs,X(665),Z(532),[id==='2'?'3':'2']);
  if(id!=='LL'){
   pin('north-stair','stairs',stairs,X(111),Z(190),adjacent);
   pin('northeast-stair','stairs',stairs,X(110),Z(454),adjacent);
  }
  if(id==='LL'){
   point('LL-pc','computer','IET 91',291,844);
   point('LL-print','printer',printer,337,852);
  }
  if(id==='2')point('reader','computer',label('reader','Microform Reader'),297,712);
  if(id==='3')point('3-pc','computer',t('davis.computers','Computers'),297,712);
  rooms.forEach(r=>{r.source=sheet});
  result.push({building:first.building,id,revision:first.revision,floorLabel:id+' · '+title,
   estimated:true,trainingEligible:false,planOnly:true,frame,floorOrder:id==='LL'?0:Number(id),y:null,rooms,doors:openings[id],furniture:[],
   links:[],source:first.source,sheet,features});
 }
 for(const f of first.features){
  if(f.id==='west-lift')f.to=['LL','2','3','4'];
  if(f.id==='west-stair'||f.id==='central-stair')f.to=['LL','2'];
 }
 first.features.push({...mark('1',['east-lift','lift',t('davis.lift','Elevator'),892,359]),
  id:'east-lift',source:first.sheet,confidence:'estimated',to:['LL','2','3','4']});
 for(const [key,u,v] of [['south-stair',527,505],['north-stair',190,111],['northeast-stair',454,110]]){
  first.features.push({id:key,kind:'stairs',name:t('davis.stairs','Stairs'),x:X(v),z:Z(u),
   source:first.sheet,to:key==='south-stair'?['LL','2']:['2'],confidence:'estimated',planOnly:true,estimated:true});
 }
 // Outside the playable west segment use pins, never walkable room envelopes.
 for(const [id,kind,name,u,v] of [
  ['archive','service',label('archives','Archives and Special Collections · 198'),170,572],
  ['study24','service',label('study24','24-Hour Study Room'),81,376],
  ['study-entry','entrance',label('studyEntry','Separate study entrance'),64,552],
  ['lab165','computer',label('instructionLab','Library Instruction Lab · 165'),598,91],
  ['class167','service',label('classroom','Classroom')+' · 167',602,234],
  ['harrison','service','Michael and Margaret B. Harrison Western Research Center · 181',585,561],
  ['room182','service','182',553,620],
  ['bloomberg','computer','Bloomberg Lab · 163',533,88],
  ['conference','service',label('conference','Library Conference Room'),175,669],
  ['holds','service',label('holds','Hold Shelf'),495,800],
  ['south-wc','restroom',t('davis.wc','Restrooms'),548,434],
  ['south-wc-2','restroom',t('davis.wc','Restrooms'),547,470],
  ['north-wc','restroom',t('davis.wc','Restrooms'),161,262],
  ['north-wc-2','restroom',t('davis.wc','Restrooms'),147,303]
 ])first.features.push({id,kind,name,x:X(v),z:Z(u),to:[],source:first.sheet,
  planOnly:true,confidence:'estimated',estimated:true});
 const second=result.find(f=>f.id==='2');
 second.y=5.4;
 // F2 microform station and chair. Estimated fit around the published pin.
 const reader=second.features.find(f=>f.id==='reader');
 second.furniture=[[reader.x,reader.z,.86,1.55],[reader.x-.79,reader.z,.47,.48]];
 // Estimated shelf runs stay inside Reference Collection. Keep the middle
 // and both cross aisles open. Shared with visual art, contacts and minimap.
 second.shelves=[-11,12].flatMap(z=>[5.3,8.5,11.7].map(x=>[x,z,.72,5.6]));
 // Do not paint Reference Collection across the open stairwell.
 const reference=second.rooms.find(r=>r.name===label('reference','Reference Collection'));
 reference.w=17.6-reference.x;
 const landing=label('landing','Second-floor landing');
 // The open well between the return flights has no walkable deck.
 for(const [x,z,w,d] of [[15.2,bank.wall,2.4,21-bank.wall],[17.6,bank.wall,10.1,-6-bank.wall],[17.6,8,10.1,13]]){
  second.rooms.push({name:x===15.2?landing:'',kind:'hall',x,z,w,d,planOnly:true,
   estimated:true,confidence:'estimated',source:second.sheet});
 }
 Object.assign(first.features.find(f=>f.id==='central-stair'),{x:19,z:1});
 Object.assign(second.features.find(f=>f.id==='central-stair'),{x:26,z:-6});
 second.features.push({id:'central-return-south',kind:'stairs',name:t('davis.stairs','Stairs'),
  x:26,z:8,to:['1'],estimated:true,confidence:'estimated',source:second.sheet,planOnly:true});
 return result;
}
export const plans=westPlans();
