import {t} from '../../i18n.js';
import {sanctuaryLayout,portalOffsets,tenWalk,court170} from '../../worlds/earth/regions/us/stanford/stanford.js';

// North portal midpoint, east along the facade, south toward the altar.
// © OpenStreetMap contributors via OpenFreeMap 14/2631/6352, 2026-12-20.
// https://orsl.stanford.edu/memorial-church-layout (north down on source)
// https://music.stanford.edu/venues-facilities/venues/memorial-church
// https://trees.stanford.edu/treewalks/innerquadtrees-2025-10-17.pdf
// Room and fixture locations are schematic. Never use as collision bounds.
export const revision='stanford-campus-20261229-572';
// https://maps.stanford.edu/ada/pdf/ADAMAP01-500.pdf (13 July 2007)
const outline='M-12.6 0H12.5V6.4Q14 8.6 12.4 10.4V24.6H14V29.1H17.6C27 31 28 45 14 47V52H9Q1 68 -9 52H-14Q-16 60 -23 58Q-32 53 -21 46C-28 38 -22 30 -14 30V24.5H-12.2V10.7Q-14 8.5 -12.3 6.8Z';
const ink='#364749',sand='#ead7aa',gold='#ab7947',green='#226c61';
function local(e,s){return [.9643*(e+9.015)+.2647*(s-35.82),.9643*(s-35.82)-.2647*(e+9.015)]}

export function showPlans(host,position,signal){
 if(signal.aborted)return;
 const panel=document.createElement('section'),bar=document.createElement('div');
 panel.className='site-plans scroll';panel.dataset.revision=revision;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('role','img');
 const select=document.createElement('select'),notice=document.createElement('p'),credit=document.createElement('a');
 select.setAttribute('aria-label',t('plan.place','Building or parking'));
 select.add(new Option('Stanford · Main Quad','quad'));
 select.add(new Option('Memorial Church · '+t('stanford.ground','Ground floor'),'church'));
 select.add(new Option('Memorial Church · '+t('stanford.access','Access & stairs'),'access'));
 select.add(new Option('Hoover Tower · Access','hoover'));
 select.add(new Option('Cantor Arts Center · F1','cantor1'));
 select.add(new Option('Cantor Arts Center · F2','cantor2'));
 const requested=position?.building;
 select.value=['hoover','cantor1','cantor2'].includes(requested)?requested:requested==='stanford'?'church':'quad';
 credit.href='https://www.openstreetmap.org/copyright';credit.target='_blank';credit.rel='noopener';
 credit.textContent='© OpenStreetMap contributors';
 const survey=document.createElement('a');
 survey.href='https://trees.stanford.edu/treewalks/innerquadtrees-2025-10-17.pdf';
 survey.textContent='Stanford · 1–8 ↗';survey.target='_blank';survey.rel='noopener';
 bar.append(select,survey);panel.append(bar,svg,notice,credit);host.replaceChildren(panel);
 function node(tag,attrs,text){
   const el=document.createElementNS(svg.namespaceURI,tag);
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
   if(text)el.textContent=text;
   svg.append(el);return el;
 }
 const path=(d,fill='none',stroke=ink,width=.25)=>node('path',{d,fill,stroke,'stroke-width':width,'stroke-linejoin':'round'});
 const rect=(x,y,width,height,fill,rx=.12)=>node('rect',{x,y,width,height,rx,fill});
 const label=(x,y,text,size=1.55,fill=ink)=>node('text',{x,y,'font-size':size,'font-weight':650,'text-anchor':'middle','dominant-baseline':'central',fill,stroke:'#fff9e9','stroke-width':size*.26,'paint-order':'stroke'},text);
 function draw(){
   svg.replaceChildren();
   const quad=select.value==='quad',access=select.value==='access';
   survey.hidden=!quad;
   svg.setAttribute('aria-label',select.selectedOptions[0].text);
   const mode=select.value;
   const museum=mode==='cantor1'||mode==='cantor2';
   const tower=mode==='hoover';
   credit.href=tower?'https://maps.stanford.edu/ada/building-ada.cfm?FACIL_ID=03-100':
     museum?'https://museum.stanford.edu/sites/default/files/2026-12/4-color_map_for_website.pdf':'https://www.openstreetmap.org/copyright';
   credit.textContent=tower?'Stanford · Campus Access Guide ↗':museum?'Cantor · Visitor map ↗':'© OpenStreetMap contributors';
   // Stanford 03-100, sheet 07/25/2019. Schematic symbols only. Keep the
   // staff escort and uncertain interior corridor out of routing.
   if(tower){
     svg.setAttribute('viewBox','-44 -33 79 62');
     rect(-43,-32,77,60,'#fff9ed');
     rect(-42,-11,14,26,'#e2dccd');
     label(-34.5,1,'Traitel',1.95);
     path('M-19.507 -18.55H-4.95V-23.11H4.95V-18.55H18.55V18.55H-19.103Z',sand,ink,.45);
     label(0,-29,'Jane Stanford Way',2.25);
     label(0,-25.5,'Main entrance · Steps',1.85);
     for(let i=0;i<3;i++)rect(-4,-24.5+i*.57,8,.25,ink);
     label(0,0,'Hoover Tower',3);
     label(0,3.6,'Lobby exhibits',2);
     label(-31,-21,'West entry',2,green);
     label(-31,-17.8,'Intercom',2,green);
     path('M16.4 20.4H-27.5V-9.55H-19.409','none',green,.75);
     path('M-37 -11H-27.5V-9.55','none',green,.65);
     label(-32,-14,'Courtyard',1.85,green);
     label(0,25,'Toward Crothers Way ramp',1.95,green);
     node('circle',{cx:-19.409,cy:-9.55,r:1.15,fill:green});
     rect(-1.7,7.3,3.4,3.4,green);
     label(0,9,'↕',2.6);
     label(0,13,'Elevator · F14 deck',2);

     notice.textContent='Exterior study · The west door is locked. Use the intercom for a staff escort. The ramp and elevator transfer are unverified in World. No public restrooms.';
     return;
   }
   // Campus 07-100. Museum orientation with Lomita Drive at the foot.
   // Current visitor guide supplies uses, 2024 directory supplies IDs.
   if(museum){
     const upper=mode==='cantor2';
     svg.setAttribute('viewBox','0 0 160 92');
     rect(0,0,160,92,'#fff9ed');
     const area=(x,y,w,h,a,b,fill=sand)=>{
       rect(x,y,w,h,fill,.65);
       label(x+w/2,y+h/2-(b?1.7:0),a,2.25);
       if(b)label(x+w/2,y+h/2+1.65,b,2.15);
     };
     const lift=(x,y)=>{rect(x-2.2,y-2.2,4.4,4.4,green);label(x,y,'↕',3)};
     const stairs=(x,y)=>{
       for(let j=0;j<5;j++)rect(x-1.85,y+j*1.1,3.7,.65,gold);
     };
     const wing=(x,id,kind)=>{
       path('M'+x+' 27h10l6 6v10l-6 6h-10l-6 -6v-10Z',sand,ink,.25);
       label(x+5,36,kind,2.15);label(x+5,39.5,id,2.15);
     };
     label(133,6,'N →',2.6,green);
     label(132,11,'North Lawn',2.4);
     if(upper){
       area(8,4,59,16,'Freidenrich · 221','Temporary exhibition');
       area(68,4,27,16,'Sculpture','Terrace · 242');
       area(10,20.5,85,5,'Kwee Galleria · 220','', '#e6ede3');
       area(55,26,17,19,'Gibbons','210');
       area(72.5,26,23,12,'Levin','211');
       area(57,46,47,7,'Geballe Family Balcony · 208','', '#e6ede3');
       area(5,54,22,23,'Sigall · 214','Europe / US');
       area(27.5,54,29,23,'Mondavi · 213','Europe / US');
       area(104.5,54,33,23,'Ancient to early','modern · 206');
       area(138,54,18,23,'Indigenous','205');
       area(57,54,7,26,'212','', '#e6ede3');
       area(97,54,7,26,'207','', '#e6ede3');
       label(80,77,'Artist Archive Rooms',2.15);
       wing(18,'218','Oshman');wing(135,'201','Indigenous');
       lift(30,26);lift(92,42);stairs(69,54);stairs(92,54);stairs(8,20);
       notice.textContent='F2 · Both elevators connect to F1. The central stairs overlook the lobby. Gallery numbers follow the 2024 directory.';
     }else{
       area(5,4,15,16,'Tootsie’s','Café');
       area(21,4,17,16,'Classroom','141');
       area(39,4,28,16,'Pigott · 142','Exhibition');
       area(68,4,27,16,'Auditorium','151');
       area(10,20.5,85,5,'Meier Family Galleria · 134','', '#e6ede3');
       wing(18,'132','Rodin');wing(135,'101','Asian Art');
       area(35,27,25,22,'Courtyard','', '#dbe8d5');
       area(61,27,16,17,'Stanford','122');
       area(85,27,11,10,'Miedel','121');
       area(5,54,18,23,'Rodin','128');
       area(24,54,36,10,'Rodin · 127');
       area(24,65,36,12,'African Art · 125');
       area(101,54,33,10,'Oceanic Art · 106');
       area(101,65,33,12,'Asian Art · 108');
       area(135,54,21,23,'Temporary','105');
       area(61,54,39,23,'Main Lobby · 111','', '#e6ede3');
       label(77,71,'Info · Publications',2);
       label(65,48,'WC ♀',2.3,green);label(99,48,'WC ♂',2.3,green);
       lift(30,26);lift(92,41);stairs(67,55);stairs(94,55);stairs(8,20);
       label(57,81,'Entry lift',2.2,green);
       path('M56 88V85H49V80H51','none',green,.6);
       label(40,85,'Side door →',2.2,green);
       label(81,81,'Front steps',2.2);
       label(81,85,'Lomita Drive',2.25);
       notice.textContent='F1 study · From Lomita Drive, the powered door left of the stairs leads to an enclosed lift. The south ramp serves the café. Neither transfer is playable. All-gender restrooms are downstairs.';
     }
     label(128,89,'↕ Elevator',2.2,green);stairs(144,86);label(152,89,'Stairs',2.2);
     return;
   }
   svg.setAttribute('viewBox',quad?'-99 -127 198 194':'-33 -8 66 73');
   if(quad){
     // Memorial Court and the mapped passage to the Inner Quad.
     rect(-94,-81,188,87,sand);
     rect(-21,-100,39.3,19,'#fff7df');
     rect(-88,-74,176,74,'#fff7df');
     path('M-88 -1.6H88V-72.4H-88Z','none',gold,1.25).setAttribute('stroke-dasharray','1 5.25');
     rect(-3.55,-81.1,4.6,9.7,'#fff7df');
     path('M-3.55 -81V-73.7 M1.05 -81V-73.7','none',green,.52);
     path('M-1.39 -98.97L-1.28 -77.55L-1.15 -73.61L.37 -37.08','none',green,.58);
     label(26,-77.45,'North passage',3.4,green);
     path('M2 -77.45H11','none',green,.38);
     // Exterior passage only. No waypoint into the office.
     const {west,east,front,back}=tenWalk;
     // Trace the narrow courtyard neck until it flares at the far end.
     path('M58.6 -81L58.2 -97.2H66.1L66.4 -81Z','#fff7df');
     path('M58.6 -81L58.2 -97.2 M66.4 -81L66.1 -97.2','none',ink,.34);
     rect(58.6,back,7.6,1.3,'#fff7df');
     rect(west,back,east-west,front-back+.6,'#fff7df');
     path('M'+west+' '+back+'V'+front+' M'+east+' '+back+'V'+front,'none',green,.52);
     label(76,-77.5,'Building 10',2.85);
     rect(58.3,-114.4,32.9,17.2,'#fff7df');
     rect(68.7,-124,23,9.6,sand);
     label(80,-119,'Building 170',2.7);
     rect(76.73,-114.84,1.8,.48,'#ffcf39');
     path('M77.63 -113.4V-114.36','none',green,.52);
     path('M60.16 -95.17L65.44 -95.64L65.49 -88.28L60.21 -87.81Z',sand,ink,.25);
     const {route,rack}=court170;
     path('M'+route.map(p=>p.join(' ')).join('L'),'none',green,.52);
     path('M70.68 -103.38V-109.2','none',green,.4);
     for(const s of [-1,1]){
       rect(rack[0]+s*1.25-.21,rack[1]-1.85,.42,3.7,ink);
       rect(77.63+s*1.62-.18,-114,.36,8.25,gold);
     }
     // S. Patel, 17 October 2025. Numbering begins at outer southeast.
     let island=8;
     for(const [u,v,r] of [[-61.24,-32.22,8.34],[-18.11,-19.62,8.33],[25.94,-8.51,8.87],[68.5,3.1,8.48],
       [-68.62,-2.14,8.35],[-25.83,8.98,8.45],[17.79,20.3,8.28],[61.75,31.47,9.5]]){
       const [cx,cy]=local(u,v);
       node('circle',{cx,cy,r,fill:'#93b685',stroke:green,'stroke-width':.6});
       for(const [x,y] of [[-3,-2],[2,3],[4,-3]])node('circle',{cx:cx+x,cy:cy+y,r:3.2,fill:'#497d60'});
       if(island===6){
         // Center of the one circular bench, not a building entry.
         node('circle',{cx,cy,r:1.32,fill:'#e5d4b7',stroke:ink,'stroke-width':.42});
         label(cx,cy+5.2,'6',3.6,green);
         path('M'+cx+' '+(cy-1.4)+'v-8.6','none',ink,.36);
         label(cx,cy-12.1,'Fingado Memorial Bench',2.65);
       }else label(cx,cy,String(island),5.5,green);
       island--;
     }
     path(outline,sand,ink,.65);
     label(0,-101,'The Oval ↑',3.7);label(0,-92,'Memorial Court',3.9);label(-44,-37,'Main Quad',5.4);
     label(0,23,'Memorial Church',4.6);label(51,-6,t('stanford.arcade','Arcade'),4);
     label(60,32,'Hoover Tower →',4.2);
     if(position&&Math.abs(position.y)<3){
       const [cx,cy]=local((position.lon+122.170262)*88400,(37.427487-position.lat)*111320);
       const throughGate=cx>=-3.55&&cx<=1.05&&cy>=-81.1&&cy< -73.7;
       const memorialCourt=cx>=-21&&cx<=18.3&&cy>=-100&&cy< -81;
       const tenPass=cy>=back?cx>=west&&cx<=east&&cy< -74:cy>=-97&&cx>=58.6&&cx<=66;
       const court=cy< -97&&cy>=-114.4&&cx>=58.3&&cx<=91.2;
       if(court||tenPass||throughGate||memorialCourt||(Math.abs(cx)<88&&cy>=-74&&cy<=0)){
         node('circle',{cx,cy,r:(court||tenPass) ? .85 : 2.6,fill:'#176bd3',stroke:'white','stroke-width':.8});
         notice.textContent=t('plan.here','Blue dot indicates your position');return;
       }
     }
     notice.textContent=t('stanford.axis','The Oval is at the top. Select Memorial Church for the floor plan.');
     return;
   }
   path(outline,'#fffbeb',ink,.55);
   const {fixedFootprints,chancel,churchEntry,clearPortal}=sanctuaryLayout;
   rect(-10.8,2,21.6,4,sand);
   rect(-8,chancel.top,16,6,sand);
   for(let j=0;j<chancel.count;j++){
     const z=chancel.toe+j*(chancel.top-chancel.toe)/chancel.count;
     rect(-chancel.half,z,chancel.half*2,.16,gold);
   }
   rect(-.87,2,1.74,49,'#86263b');
   for(const [x,z,w,d] of fixedFootprints)rect(x-w/2,z-d/2,w,d,gold);
   for(const side of [-1,1]){
     for(const z of [29.5,44.5])rect(side*7.94-.53,z-.545,1.06,1.09,ink);
     for(const z of [8,13,18,23])rect(side*10.48-.29,z-.52,.58,1.04,ink);
     {
       const x=side<0?-13.4:8.6;
       rect(x,24.8,4.8,4,'#a2c8b9');
       for(let i=0;i<6;i++)rect(x+.5+i*.65,25.2,.18,3.2,green);
     }
   }
   label(0,-5.7,'Main Quad',1.85,green);
   const {foot,landing,hinge}=churchEntry;
   portalOffsets(Math.hypot(24.19,6.64)).forEach((x,i)=>{
     for(const z of [foot,landing])rect(x-1.82,z,3.64,.18,gold);
     rect(x-clearPortal/2,hinge-.26,clearPortal,.52,green);
     label(x,-2.6,['West','Center','East'][i],1.3,green);
   });
   label(0,3.4,t('stanford.vest','Vestibule'));
   label(0,13,t('stanford.nave','Nave'),2);
   label(0,36,t('stanford.cross','Crossing'),1.8);
   label(0,49,t('stanford.chancel','Chancel'));
   label(0,55,t('stanford.altar','Altar'));
   label(-21,53,t('stanford.round','Round Room'),1.3);
   if(access){
     for(const side of [-1,1])label(side*11,26.8,t('floor.stairs','Stairs')+' ↑',1.55,green);
     // Campus Access Guide sheet 01-500, east and west rear approaches.
     label(20,48,'← '+t('stanford.eastDoor','East entrance'),1.45,green);
     label(-21,46,t('stanford.westDoor','West entrance')+' ↘',1.45,green);
     label(0,1.1,t('stanford.steps','Two steps'),1.2);
     label(0,61,t('stanford.noLift','No elevator'),1.6,green);
     // The university gives relative restroom directions only.
     label(-16,42,t('stanford.gallery','Gallery above'),1.4);
     label(16,42,t('stanford.gallery','Gallery above'),1.4);
     notice.textContent=t('stanford.accessNote','Plan only · East automatic door. Inside, turn left for the accessible restroom or right for the sanctuary. West entry is step-free.');
   }else{
     for(const s of [-1,1])label(s*9.8,18,t('stanford.aisle','Aisle'),1.25);
     label(-16,36,t('stanford.west','West transept'),1.5);
     label(-16,41,t('stanford.chapel','Side chapel'),1.3);
     label(16,36,t('stanford.east','East transept'),1.5);
     notice.textContent=t('stanford.note','Schematic only · Main Quad at top · Interior routes unverified');
   }
 }
 select.addEventListener('change',draw,{signal});draw();
}
