// Durant Hall (1911), Q107294148. Same centre and six corners in campus.json
// buildings[31] and model.json buildings[28] before sorting. Retain the survey,
// including the splits at the ends of paths 1367 (west) and 1272 (north).
// https://odac.berkeley.edu/navigating-cal/buildings/durant-hall
// https://www.berkeley.edu/wp-content/uploads/2024/04/durant.jpg
// https://www.cavagnero.com/project/uc-berkeley-durant-hall/
// https://commons.wikimedia.org/wiki/File:Durant_Hall_-_2015-07-25.JPG
// https://commons.wikimedia.org/wiki/File:Durant_Hall_lion_statues_-_2015-07-25.JPG
// The plans give the bays and centred end doors. East trim, dimensions,
// carved details, planting and the fit to the local grade are estimates.
import {G} from '../core.js';
import {recordPlant,plantRecorded} from '../fieldJournal.js';
import {box as solid} from '../climb/solids.js';
import {surveyRoof} from './surveyRoof.js';

const stone=0xd9d6cb,light=0xeeeade,shade=0xafa999,granite=0xbebcb5;
const bronze=0x44332b,iron=0x333b3e,brass=0xb99b62,dark=0x24262a;
const pane=0x425463,sky=0x627986,copper=0x59877b,leaf=0x446338;
const sides=[-1,1];

function matches(b){
  return b.name==='Durant Hall'&&b.x===-202.6&&b.z===89&&
    b.rim.length===1&&b.rim[0].length===6&&b.rim[0][1][0]===-212.7&&
    b.rim[0][3][0]===-207.6&&!b.model&&!b.campusArt&&!b.authored;
}

export function durantStyle(b,style){
  if(!style||style.spec||!matches(b))return style;
  return {...style,durant:true,type:'classical',mode:'scan',coat:'#dedbd2',tile:'#ac5238'};
}

export function durantCarvings({point,grade,contact,block,tri,quad}){
  // Rings in wall coordinates. Vary the depth of successive sections for
  // the hand-cut profiles of the brackets and seated guardians.
  function carve(a,d,sections,color,n=8){
    let prev;
    for(const [y,r,t=r,shift=0] of sections){
      const row=r?[]:[point(a,y,d+shift)];
      if(r)for(let k=0;k<n;k++){
        const angle=k*2*Math.PI/n;
        row.push(point(a+r*Math.cos(angle),y,d+shift+t*Math.sin(angle)));
      }
      if(prev)for(let k=0;k<n;k++){
        const j=(k+1)%n;
        if(!r)tri(prev[k],row[0],prev[j],color);
        else if(prev.length===1)tri(prev[0],row[k],row[j],color);
        else quad(prev[k],row[k],row[j],prev[j],color);
      }
      prev=row;
    }
  }
  function bud(a,y,d,w,h,t,color,n=6){
    carve(a,d,[[y-h,0],[y-h*.26,w,t],[y+h*.42,w*.89,t*.89],[y+h,0]],color,n);
  }
  // Radial relief on the lintels, with alternating petal tips and notches.
  function rose(a,y,d,r){
    const center=point(a,y,d+.042);
    const ray=k=>point(a+r*Math.cos(k*Math.PI/8)*(k%2? .62:1),
      y+r*Math.sin(k*Math.PI/8)*(k%2? .62:1),d);
    for(let k=0;k<16;k++)tri(center,ray(k),ray(k+1),k%2?stone:light);
  }

  function guardian(s){
    const a=s*4.32,d=1.55,y=grade(a,d)+1.02;
    for(const [lift,w,h,t,c] of [[-.825,2.04,.98,1.86,granite],[-.55,2.12,.18,1.98,light],
      [-.29,1.86,.37,1.65,stone],[-.065,2.02,.134,1.82,light],[.084,1.45,.169,1.39,granite],
      [.219,1.54,.1,1.47,light]])block(a,y+lift,d,w,h,t,c);
    for(let k=-2;k<=2;k++)rose(a+k*.32,y-.27,d+.836,.134);
    contact(a,d,1.96,1.82,y+.266);
    contact(a,d,1.04,1.17,y+2.04,y+.26);
    // Haunches set back on the plinth, chest forward, inside paw raised.
    const marble=0xd2d6d5,pale=0xe5e7e2;
    carve(a,d,[[y+.24,.38,.46,-.12],[y+.57,.49,.56,-.086],
      [y+.94,.352,.404,.01],[y+1.287,.399,.37,.135],[y+1.52,.235,.217,.16]],marble);
    for(const hand of sides){
      const inner=hand===-s,h=inner? .225:0;
      bud(a+hand*.35,y+.585,d-.22,.218,.334,.386,marble);
      carve(a+hand*.265,d,[[y+.36+h,.137,.14,.511],[y+.724+h,.112,.119,.39],
        [y+1.13,.157,.18,.22]],marble,6);
      bud(a+hand*.27,y+.365+h,d+.543,.173,.118,.187,pale);
      for(let k=-1;k<=1;k++)bud(a+hand*.27+k*.079,y+.343+h,d+.689,.047,.072,.065,marble,4);
      bud(a+hand*.317,y+1.822,d+.126,.119,.171,.124,marble);
      for(let k=0;k<3;k++)bud(a+hand*(.31+k*.027),y+1.703-k*.153,d+.184-k*.103,
        .135,.177,.162,k===1?pale:marble);
    }
    bud(a-s*.26,y+.414,d+.528,.194,.18,.19,granite,8);
    bud(a,y+1.653,d+.21,.452,.461,.402,marble,9);
    for(const side of sides){
      bud(a+side*.176,y+1.733,d+.557,.14,.076,.096,pale);
      bud(a+side*.158,y+1.657,d+.581,.052,.052,.051,0x777879,5);
      bud(a+side*.116,y+1.559,d+.622,.15,.113,.131,pale);
    }
    bud(a,y+1.587,d+.721,.114,.07,.067,shade);
    bud(a,y+1.445,d+.604,.235,.054,.106,0x77766e);
    bud(a,y+1.378,d+.56,.234,.083,.145,marble);
  }
  return {carve,bud,rose,guardian};
}

export function durantHall(b,{i,ring,sign,ground,box,tri,quad,signs,store,offset,parent,registerCampusArt}){
  if(!matches(b)||ring!==b.rim[0])return false;
  if(i===1||i===3)return true;
  const west=i===0,north=i===2,south=i===5,end=north||south;
  const [x,z]=ring[i],[u,v]=ring[(i+(west||north?2:1))%ring.length];
  const length=Math.hypot(u-x,v-z),half=length/2;
  const nx=sign*(v-z)/length,nz=sign*(x-u)/length,yaw=Math.atan2(nx,nz);
  const mx=(x+u)/2,mz=(z+v)/2;
  const roof=surveyRoof(b),top=roof.edge(0,i),belt=top-11.15;
  const point=(a,y,d)=>[mx+nz*a+nx*d,y,mz-nx*a+nz*d];
  const grade=(a,d=0)=>ground(mx+nz*a+nx*d,mz-nx*a+nz*d);
  const along=([px,pz])=>(px-mx)*nz-(pz-mz)*nx;
  const block=(a,y,d,w,h,t,c)=>box(...point(a,y,d),w,h,t,yaw,c);
  function contact(a,d,w,t,y,lo=-Infinity,kind='thing'){
    if(!store)return;
    const [px,,pz]=point(a,0,d);
    store.add(solid(px+offset.x,pz+offset.z,w/2,t/2,yaw,lo+offset.y,y+offset.y,kind));
  }

  const {carve,bud,rose,guardian}=durantCarvings({point,grade,contact,block,tri,quad});

  // A shadow course, square modillions, a projecting drip and a shallow
  // frieze turn all four corners at the scanned eave.
  for(const [drop,h,out,c] of [
    [.08,.16,.73,light],[.25,.18,.64,stone],[.46,.24,.46,shade],
    [.78,.44,.21,0x8f897d],[1.12,.24,.38,stone],[1.3,.12,.3,light],
    [1.62,.53,.17,stone],[1.94,.1,.23,light],[2.12,.26,.12,granite],
    [2.31,.12,.2,light]
  ])block(0,top-drop,out/2-.025,length+(end?0:out*2),h,out+.05,c);
  const teeth=end?28:35;
  for(let k=0;k<teeth;k++){
    const a=(length+.58)*((k+.5)/teeth-.5);
    block(a,top-.79,.37,.29,.43,.6,stone);
    block(a,top-.95,.49,.32,.1,.39,light);
    // Stepped fret cut into the narrow band below the brackets.
    const w=length/teeth,l=-half+k*w;
    const cut=(p,q,lo,hi)=>{
      const at=(t,h)=>point(l+t*w,top-2.12+h,.129);
      quad(at(p,lo),at(q,lo),at(q,hi),at(p,hi),shade);
    };
    cut(0,.57,.045,.081);
    cut(.52,.57,-.081,.045);
    cut(.57,1,-.081,-.045);
    cut(.95,1,-.045,.081);
  }
  // Stone piers separate the three paired lights. The long elevations
  // each have two more single bays outside this central composition.
  const pitch=end?length*.214:length*.19;
  for(const s of sides)for(const a of [s*pitch*.5,s*pitch*1.5,s*(half-.48)]){
    const w=Math.abs(a)>pitch*1.6? .82:pitch-3.44;
    block(a,top-6.76,.04,w,8.64,.13,stone);
    block(a,top-2.54,.12,w+.19,.19,.32,light);
    block(a,top-2.7,.115,w+.08,.14,.27,granite);
    block(a,belt+.27,.12,w+.11,.47,.35,stone);
    block(a,belt+.55,.15,w+.2,.095,.37,light);
  }
  function windowBay(a,y,w,h,paired=false){
    block(a,y,.076,w+.29,h+.24,.13,shade);
    block(a,y,.158,w+.13,h+.1,.055,iron);
    block(a,y,.196,w,h,.044,pane);
    block(a,y+h*.22,.224,w,h*.55,.02,sky);
    block(a,y-h*.065,.245,w+.07,.084,.071,bronze);
    for(const s of sides)block(a+s*(w/2+.105),y,.183,.14,h+.15,.24,stone);
    block(a,y-h/2-.119,.19,w+.47,.17,.43,light);
    if(!paired)return;
    block(a,y+h/2+.155,.16,w+.46,.23,.4,stone);
    const lo=y-h/2,hi=y+h/2;
    carve(a,.278,[[lo-.03,.214],[lo+.14,.213],[lo+.21,.18],
      [hi-.22,.149],[hi-.14,.215],[hi,.224]],light,10);
    block(a,hi-.018,.274,.51,.103,.46,stone);
  }
  function pediment(a){
    const y=top-7.36;
    for(const s of sides){
      block(a+s*1.07,belt+1.89,.216,.2,3.62,.32,light);
      block(a+s*.902,belt+1.79,.276,.092,3.47,.14,granite);
      block(a+s*1.01,y-.265,.29,.29,.3,.13,shade);
      rose(a+s*1.01,y-.265,.36,.139);
    }
    block(a,y-.31,.21,1.7,.24,.21,granite);
    block(a,y,.29,3.25,.16,.65,light);
    // Curved stone hood above a recessed lunette.
    const arc=(k,r,d)=>point(a+Math.sin(k*.12)*r,y-1.47+Math.cos(k*.12)*r,d);
    for(let k=-6;k<6;k++){
      const j=k+1;
      tri(point(a,y+.034,.24),arc(j,2,.24),arc(k,2,.24),shade);
      quad(arc(k,2,.54),arc(j,2,.54),arc(j,2.16,.54),arc(k,2.16,.54),light);
      quad(arc(k,2.16,.54),arc(j,2.16,.54),arc(j,2.16,.02),arc(k,2.16,.02),stone);
      quad(arc(k,2,.54),arc(k,2,.02),arc(j,2,.02),arc(j,2,.54),shade);
    }
  }
  for(let k=end?-1:-2;k<=(end?1:2);k++){
    const a=pitch*k,paired=Math.abs(k)<2;
    windowBay(a,top-4.46,paired?3.1:1.77,3.02,paired);
    if(end)continue;
    windowBay(a,belt+1.64,paired?1.58:1.74,2.86);
    if(paired)pediment(a);
    if(west&&k===0)continue;
    const low=belt-2.54;
    if(grade(a)+.18<low){
      windowBay(a,low+.465,1.64,.93);
      if(west&&k===2)for(let j=0;j<6;j++)block(a,low+.08+j*.15,.278,1.65,.08,.115,iron);
    }
  }

  // Break the base mouldings at the doorways. The lower west entrance
  // passes through the plinth below the continuous first-floor sill.
  const axis=west?along(ring[1]):0;
  for(const [drop,h,d,c] of [[0,.21,.39,light],[.21,.2,.26,shade],
    [.42,.24,.19,granite],[1.37,.12,.2,light],[1.54,.19,.25,stone],[1.71,.14,.14,shade]]){
    const gap=end?1.61:west&&drop>1?1.02:0;
    const band=(l,r)=>block((l+r)/2,belt-drop,d/2-.03,r-l,h,d+.06,c);
    const span=end?half:half+d;
    if(!gap)band(-span,span);
    else {band(-span,axis-gap);band(axis+gap,span)}
  }

  function door(y,w,primary){
    const [dx,dz]=primary?ring[1]:[mx,mz];
    const opening={x:dx,z:dz,normal:yaw,primary,length:w,y};
    b.doors.push(opening);
    if(primary)b.entry={...opening,id:'cal-durant-west',side:'west plaza',approach:5.4,
      evidence:'surveyed west path endpoint and campus access photograph'};
  }
  function threshold(a,y,d,w,t){
    block(a,y-.48,d,w,.84,t,granite);
    block(a,y-.06,d,w,.12,t+.012,stone);
    block(a,y-.045,d+t/2,w+.04,.09,.053,light);
    contact(a,d,w,t,y);
  }

  function portal(){
    // The north path comes in west of centre. Its end falls within the
    // flared stair, with the double doors aligned to the middle upper bay.
    const bottom=Math.max(grade(-2.7,2.56),grade(2.7,2.56),grade(0,2.56));
    const y=bottom+.59,cap=top-6.68,head=cap-.98,h=head-y;
    door(y,1.98,false);
    threshold(0,y,.53,3.96,1.06);
    for(let k=0;k<4;k++)threshold(0,y-(k+1)*.123,1.25+k*.38,4.43+k*.58,.38);
    // Join the offset north walk and the junction of paths 245 and 843
    // to the south. The survey and path meshes remain in place.
    const reach=north?4.91:8.57,turn=north?along(ring[3]):0;
    const edge=(k,s)=>{
      const t=k/4,d=2.58+(reach-2.58)*t;
      const a=turn*t+s*(1.08+2.02*(1-t)**2);
      return point(a,grade(a,d)+.074,d);
    };
    for(let k=0;k<4;k++)quad(edge(k,-1),edge(k+1,-1),edge(k+1,1),edge(k,1),0xb5b1a9);
    block(0,y+h/2,.09,2.52,h+.08,.14,shade);
    block(0,y+h/2,.176,2.14,h,.09,bronze);
    // Two studded leaves below a five-light transom.
    for(const s of sides){
      const a=s*.492;
      block(a,y+1.32,.234,.958,2.62,.067,0x513930);
      block(a,y+1.405,.271,.696,1.9,.066,dark);
      block(a,y+1.405,.311,.576,1.75,.04,pane);
      block(a,y+.248,.286,.875,.27,.071,bronze);
      block(s*.118,y+1.18,.38,.048,.46,.066,brass);
      for(const rise of [.99,1.37])block(s*.118,y+rise,.35,.084,.083,.13,brass);
      for(let k=0;k<6;k++)block(s*.907,y+.32+k*.403,.275,.045,.045,.046,0x977148);
      block(s*1.194,y+h/2,.25,.226,h,.47,granite);
      block(s*1.413,y+h/2,.238,.248,h+.16,.52,light);
      block(s*1.572,y+h/2,.27,.072,h+.13,.58,shade);
      block(s*1.72,y+h/2,.24,.255,h+.22,.54,stone);
      block(s*1.51,y+.345,.34,.712,.69,.71,granite);
      block(s*1.51,y+.724,.34,.728,.087,.76,light);
    }
    const bar=y+2.71;
    block(0,bar,.29,2.16,.131,.23,bronze);
    block(0,(head+bar)/2,.237,1.97,head-bar-.17,.045,sky);
    for(let k=-1.5;k<2;k++)block(k*.395,(head+bar)/2,.28,.048,head-bar-.13,.092,bronze);
    block(0,head-.043,.344,2.26,.166,.51,granite);
    block(0,head+.135,.29,3.44,.21,.556,light);
    block(0,head+.29,.306,3.65,.078,.59,shade);
    block(0,head+.532,.242,3.76,.418,.535,stone);
    block(0,head+.53,.53,2.2,.206,.061,granite);
    block(0,cap-.173,.46,4.09,.181,1.04,shade);
    block(0,cap-.032,.492,4.27,.147,1.14,stone);
    block(0,cap+.092,.53,4.42,.103,1.28,light);
    for(let k=-9;k<=9;k++)block(k*.162,cap-.284,.706,.087,.093,.16,light);
    block(0,head-.118,.49,.325,.089,.307,iron);
    bud(0,head-.227,.492,.131,.142,.131,0xffe4ad);
    for(const s of sides){
      const a=s*1.765;
      block(s*1.316,head+.524,.519,.347,.35,.063,shade);
      rose(s*1.316,head+.524,.556,.168);
      // Each console bends back to the jamb and ends in a pair of volutes.
      block(a,cap-.343,.665,.514,.154,.67,light);
      carve(a,.47,[[cap-2.13,.082,.117],[cap-1.88,.121,.15,.05],
        [cap-1.46,.133,.162,.107],[cap-.84,.17,.21,.211],[cap-.39,.22,.26,.253]],stone);
      for(const [drop,out,r] of [[.583,.82,.213],[1.904,.59,.156]]){
        bud(a,cap-drop,out,r,r*1.13,r,light,8);
        rose(a,cap-drop,out+r*.96,r*.86);
      }
      block(a,cap-2.13,.447,.232,.116,.318,light);
    }
  }


  function bed(a,d,w,t,lift){
    const y=grade(a,d)+lift;
    block(a,y-.54,d,w,1.08,t,granite);
    block(a,y-.055,d,w+.07,.11,t+.07,stone);
    block(a,y+.004,d,w-.22,.038,t-.22,0x735836);
    contact(a,d,w,t,y);
    const count=Math.ceil(w/.78);
    for(let k=0;k<count;k++){
      const p=a+w*((k+.5)/count-.5),v=d+Math.sin(k*4+a)*t*.09;
      shrub(p,y+.018,v,.28+.05*Math.sin(k*13+d),k+a);
      if(t>1.5)fan(p,y+.028,d+t*.306,k,false);
      grain(p,y+.026,d,t*.33,k);
    }
  }
  // All foliage goes into the existing colour batch. Dark skirts, uneven
  // crowns and small paired leaf tips keep distant silhouettes intact.
  function shrub(a,y,d,r,seed){
    const phase=seed*2.4;
    block(a,y+r*.51,d,.075,r,.07,0x744536);
    bud(a,y+r*.85,d,r,r*.74,r*.86,0x354e39,8);
    for(let k=0;k<3;k++){
      const u=phase+k*2.094,px=a+.51*r*Math.cos(u),pz=d+.43*r*Math.sin(u);
      const h=y+r*(1.19+.24*Math.cos(u*2));
      bud(px,h,pz,.63*r,.61*r,.6*r,[0x587443,0x647e50,0x496842][k],7);
      for(let l=0;l<4;l++){
        const q=u+l*1.57,x=Math.cos(q)*r,z=Math.sin(q)*r;
        const start=point(px+x*.14,h+.54*r,pz+z*.14);
        const end=point(px+x*.65,h+.74*r,pz+z*.65);
        quad(start,point(px+.41*x-.13*z,h+.7*r,pz+.41*z+.13*x),end,
          point(px+.41*x+.13*z,h+.66*r,pz+.41*z-.13*x),l%2?0x819354:0x718d55);
      }
    }
  }
  function grain(a,y,d,r,k,sloped=false){
    for(let j=0;j<11;j++){
      const q=j*2.4+k,p=a+.28*Math.sin(q),v=d+r*Math.cos(q*3);
      const h=sloped?grade(p,v)+.055:y;
      tri(point(p-.055,h,v),point(p,h+.009,v+.034),point(p+.063,h,v-.035),j%2?0x97724e:0x503f30);
    }
  }
  function fan(a,y,d,seed,bloom){
    for(let k=0;k<11;k++){
      const u=seed+k*2.4,x=Math.cos(u),z=Math.sin(u),h=.26+.23*Math.abs(x);
      const l=point(a+.13*x-.024*z,y+h*.67,d+.13*z+.024*x);
      const r=point(a+.13*x+.024*z,y+h*.67,d+.13*z-.024*x);
      const base=point(a,y-.025,d),tip=point(a+.26*x,y+h,d+.26*z);
      for(const [b,c,e] of [[base,l,r],[r,l,tip]]){
        tri(b,c,e,k%2?0x668541:leaf);tri(e,c,b,0x789149);
      }
    }
    if(!bloom)return;
    block(a,y+.29,d,.016,.6,.016,leaf);
    for(let k=0;k<6;k++){
      const u=k*Math.PI/3+seed,x=Math.cos(u),z=Math.sin(u),r=k%2?.076:.105;
      quad(point(a,y+.575,d),point(a+.05*x-.033*z,y+.61,d+.05*z+.033*x),
        point(a+r*x,y+.598,d+r*z),point(a+.05*x+.033*z,y+.61,d+.05*z-.033*x),k%2?0xeee7f4:0xffffed);
    }
    bud(a,y+.604,d,.035,.024,.035,0xe7b442,6);
  }
  // South island, February 2016 planting. Taxa documented, positions
  // illustrative within the surveyed fork. No species assigned to planters.
  // https://news.berkeley.edu/2016/04/04/converting-lawns-to-low-water-beds-as-drought-persists/
  function southGarden(){
    const local=(X,Z)=>[(X-mx)*nz-(Z-mz)*nx,(X-mx)*nx+(Z-mz)*nz];
    const stops=[];
    function patch(X,Z,label,r,k){
      const [a,d]=local(X,Z),y=ground(X,Z);
      const soil=(u,v)=>point(u,grade(u,v)+.041,v);
      for(let j=0;j<12;j++){
        const edge=n=>soil(a+r*Math.cos(n*Math.PI/6),d+r*Math.sin(n*Math.PI/6));
        tri(soil(a,d),edge(j+1),edge(j),j%3?0x624b38:0x6f533d);
        grain(a+.61*r*Math.cos(j),y,d,.51*r,j,true);
      }
      if(label==='Manzanita')shrub(a,y,d,.68,k);
      else if(label==='Fortnight Lily'){
        for(let j=-1;j<=1;j++)fan(a+j*.29,grade(a+j*.29,d)+.049,d,k+j,true);
      }else{
        const oak=label==='Cork Oak',h=oak?3.35:2.48;
        carve(a,d,[[y-.33,.22],[y+.26,.15],[y+h,.083]],oak?0x655343:0x736759,9);
        contact(a,d,.27,.27,y+h,y-.24);
        for(let j=0;j<6;j++){
          const u=k+j*2.4,w=oak?1.15:.78;
          bud(a+w*.88*Math.cos(u),y+h+.29*Math.sin(2*u),d+w*.88*Math.sin(u),
            w,oak?.92:1.03,w,j%2?0x476641:0x547549,9);
        }
        bud(a,y+h+.73,d,oak?1.38:.88,oak?.93:1.18,oak?1.31:.9,oak?0x6c824a:0x65824c,10);
      }
      stops.push([X,y,Z,label]);
    }
    patch(-204,115.7,'Cork Oak',1.07,0);
    patch(-199.4,114.2,'Cork Oak',1.05,1);
    patch(-196.3,118.1,'Cork Oak',1.1,2);
    patch(-202.3,120,'Magnolia',.9,3);
    patch(-201.8,113.9,'Manzanita',.86,4);
    patch(-196.7,114.1,'Fortnight Lily',.71,5);
    if(!parent||!offset||!store)return;
    // Replacing a district in Dev must retire the previous prompt set.
    const prefix='plant_durant_south_';
    const remove=it=>{
      it.retire?.();
      const index=G.interactables.indexOf(it);
      if(index>=0)G.interactables.splice(index,1);
      if(G.focus===it)G.focus=null;
    };
    const items=stops.map(([X,Y,Z,label],j)=>{
      const id=prefix+j,old=G.interactables.find(q=>q.id===id);
      if(old)remove(old);
      let retired=false;
      const it={id,retire(){retired=true},kind:'wildflower',label,prompt:'Record',auto:false,radius:.82,
        x:X+offset.x,y:Y+offset.y+.45,z:Z+offset.z,
        get enabled(){
          if(retired)return false;
          for(let g=parent;g;g=g.parent){
            if(!g.visible)return false;
            if(g.isScene)return !plantRecorded(label);
          }
          return false;
        },
        use(){return it.enabled&&G.mode==='play'&&!G.uiHold&&!G.dialogue.active&&recordPlant(label)}
      };
      G.interactables.push(it);
      return it;
    });
    parent.addEventListener('removed',()=>items.forEach(remove));
  }
  // Graded paving at the existing paths, leaving both crossing directions open.
  function pave(l,r,start,finish,color){
    const p=(a,d)=>point(a,grade(a,d)+.086,d);
    quad(p(l,start),p(l,finish),p(r,finish),p(r,start),color);
  }
  function ramp(){
    // The long north return rises parallel to the west wall.
    const a=axis-5.7,last=axis-11.61,near=1.14,far=3.11;
    const low=grade(a,2)+.098,high=grade(last,2)+.105;
    const p=(u,d,h)=>point(a+(last-a)*u,low+(high-low)*u+h,d);
    quad(p(0,near,0),p(1,near,0),p(1,far,0),p(0,far,0),stone);
    if(store){
      const [px,,pz]=p(.5,(near+far)/2,0);
      store.add(solid(px+offset.x,pz+offset.z,(far-near)/2,(a-last)/2,yaw-Math.PI/2,
        low+offset.y-.27,low+offset.y,'smooth',{tilt:high-low,thick: .27}));
    }
    for(const d of [near,far]){
      quad(p(0,d,0),p(1,d,0),p(1,d,-.27),p(0,d,-.27),granite);
      for(let k=0;k<=4;k++)box(...p(k/4,d,.45),.048,.91,.048,yaw,iron);
      for(const s of sides){
        const v=d+s*.033;
        quad(p(0,v,.89),p(1,v,.89),p(1,v,.96),p(0,v,.96),iron);
        quad(p(0,d-.033,.925+s*.035),p(1,d-.033,.925+s*.035),
          p(1,d+.033,.925+s*.035),p(0,d+.033,.925+s*.035),iron);
      }
    }
  }
  function plaza(){
    const a=axis,y=grade(a)+.093,head=belt-1.75,h=head-y;
    door(y,1.64,true);
    block(a,y+h/2,.078,1.94,h,.154,dark);
    block(a,y+h/2,.178,1.62,h-.09,.063,0x293b41);
    block(a,head-.241,.229,1.65,.409,.043,sky);
    block(a,head-.486,.24,1.72,.066,.091,iron);
    block(a,head+.198,.19,1.956,.378,.418,granite);
    block(a,head+.385,.22,2.17,.097,.462,stone);
    block(a,y+1.06,.358,1.15,.044,.042,granite);
    block(a-.55,y+1.277,.354,.04,.461,.044,granite);
    block(a,y+.032,.259,1.95,.065,.502,light);
    for(const s of sides){
      block(a+s*.891,y+h/2,.213,.148,h,.428,iron);
      block(a+s*1.123,head+.212,.186,.31,.591,.424,stone);
      for(let k=0;k<3;k++)block(a+s*3.378,y+.255+.507*k,.108,4.8,.491,.29,stone);
      const bench=a+s*4.071,seat=grade(bench,.58)+.528;
      block(bench,seat,.583,3.24,.124,.632,0x51483f);
      block(bench,seat-.17,.395,3.05,.242,.314,shade);
      contact(bench,.58,3.24,.63,seat+.062);
      // Two slender square-backed plaza lights with shallow projecting heads.
      const pole=a+s*2.53,at=grade(pole,3.07);
      block(pole,at+1.837,3.07,.133,3.68,.133,iron);
      block(pole,at+3.738,3.07,1.24,.106,.838,iron);
      block(pole,at+3.665,3.07,1.12,.045,.756,0xffdf9f);
      contact(pole,3.07,.15,.15,at+3.79);
      bed(a+s*5.87,7.16,4.74,2.63,.684);
      for(const d of [6.1,7.89]){
        block(a+s*1.88,grade(a+s*1.88,d)+.478,d,.066,.88,.066,iron);
      }
      block(a+s*1.88,grade(a+s*1.88,7)+.926,7,.073,.064,1.87,iron);
    }
    const [px,,pz]=point(a+1.746,y,0);
    signs.push({name:'DURANT HALL',engraved:true,theme:{tint:'#d9d6cb'},plaque:y+1.261,
      projection: .275,letterHeight: .199,front:{a:px,c:pz,nx,nz,l:1.45}});
    bud(a-1.246,y+1.21,.285,.089,.089,.041,iron,8);
    for(let k=-4;k<4;k++)for(let j=0;j<6;j++){
      const brick=j>0&&j<4&&k>=-2&&k<2;
      pave(a+k*1.426,a+(k+1)*1.426,j*1.407,(j+1)*1.407,
        brick?(k%2?0xb08571:0xb58b76):(j%2?0xb3aea6:0xb9b4ab));
    }
    ramp();
    bed(a-8.82,.557,5.86,.942,.853);
    bed(a+9.26,1.662,5.62,2.97,.87);
  }

  function skylight(){
    // A low copper curb and glazed strips on the centre of the existing hip.
    const y=roof.height(b.x,b.z),d=(b.x-mx)*nx+(b.z-mz)*nz;
    block(0,y-.473,d,11.16,1.306,7.68,copper);
    block(0,y+.186,d,11.4,.105,7.91,0x7ba799);
    block(0,y+.246,d,10.95,.058,7.51,0x526773);
    for(let k=-7;k<=7;k++)block(k*.738,y+.299,d,.087,.088,7.62,copper);
    block(0,y+.338,d,11.16,.095,.208,0x8cafa3);
    contact(0,d,11.36,7.9,y+.31,y-.775,'roof');
  }
  if(south)southGarden();
  if(south&&parent&&registerCampusArt){
    registerCampusArt(parent,'berkeley-durant-lions',sides.map(s=>{
      const [X,,Z]=point(s*4.32,0,1.55);
      return [X,Z,3.8];
    }));
  }
  if(west){plaza();skylight()}
  if(end){
    portal();
    for(const s of sides){
      if(south)guardian(s);
      bed(s*(south?7.86:6.68),1.21,south?4.51:5.37,2.18,.264);
    }
  }
  return true;
}
