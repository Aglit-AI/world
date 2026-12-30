import {credit} from './artCredits.js';
// The Pelican Building. Timber bays and material placement are visual estimates.
// https://dac.berkeley.edu/navigating-cal/buildings/anthony-hall
// https://newspack-berkeleyside-cityside.s3.amazonaws.com/wp-content/uploads/2011/01/2011-01-06_LPC_ATT1_Pelican-Building_Landmark-Designation-Report.pdf#page=4
import {surveyRoof} from '../../../buildings/architecture/roofs/surveyRoof.js';
import {box as solid,round} from '../../../mechanics/climb/solids.js';

const id='berkeley-pelican-capitals';
export const anthonyWorks={
  [id]:{name:'Pelican capitals',artist:'Dick O’Hanlon',place:'UC Berkeley',
    material:'Cast concrete',type:'relief',tags:['architecture','pelican','bird','Anthony Hall','California Pelican'],
    credits:[credit('dick-ohanlon','sculptor')],
    hint:'Look up under the eaves of Anthony Hall.',
    fact:'Dick O’Hanlon tucked a joke under the eaves of the building that housed the California Pelican humor magazine. The editors have moved on, but the birds still hold up the roof.',
    source:'https://newspack-berkeleyside-cityside.s3.amazonaws.com/wp-content/uploads/2011/01/2011-01-06_LPC_ATT1_Pelican-Building_Landmark-Designation-Report.pdf#page=4'}
};
export function anthonyStyle(b,s){
  if(!s||s.spec||s.west||s.north||b.model||b.campusArt||b.authored||
     b.name!=='Anthony Hall'||b.rim.length!==1||b.rim[0].length!==12||
     Math.hypot(b.x+33.7,b.z-151.6)>.45)return s;
  return {...s,anthony:true,type:'timber',mode:'scan',coat:'#ba6547',tile:'#a95133',frame:'#51332b'};
}
export function pelican(bar,a,hi){
  const cast=0xd6c9ab;
  bar(a,hi-.16,.235,.32,.27,.14,cast);
  bar(a+.08,hi-.06,.32,.13,.17,.12,cast);
  bar(a-.035,hi-.085,.383,.24,.06,.06,0xb6a587);
}

export function anthonyArt(b,{i,ring,sign,ground,box,quad,signs,parent,registerCampusArt,store,offset}){
  if(ring!==b.rim[0])return false;
  const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],L=Math.hypot(u-x,v-z);
  if(L<.5)return false;
  const nx=sign*(v-z)/L,nz=sign*(x-u)/L,yaw=Math.atan2(nx,nz);
  const pt=(a,y,d)=>[(x+u)/2+a*nz+d*nx,y,(z+v)/2-a*nx+d*nz];
  const base=(a,d)=>{const [px,,pz]=pt(a,0,d);return ground(px,pz)};
  const roof=surveyRoof(b).edge(0,i),bottom=base(0,.24),eave=Math.min(roof-.14,bottom+4.05);
  const cedar=0x573327,ink=0x332c29,blue=0x396277;
  function bar(a,y,d,w,h,t,col,contact=false,role){
    if(h<=.01||w<=.01)return;
    const [X,,Z]=pt(a,y,d);box(X,y,Z,w,h,t,yaw,col,role);
    if(contact&&store&&offset)store.add(solid(X+offset.x,Z+offset.z,w/2,t/2,yaw,y+offset.y-h/2,y+offset.y+h/2,'wall'));
  }
  if(eave-bottom<2.2)return false;
  const door=i===2||i===5;
  if(door&&(eave-base(0,.14)<2.3||L<3.9))return false;
  bar(0,eave-.12,.16,L+.14,.25,.36,cedar);
  bar(0,eave+.021,.33,L+.08,.09,.78,ink);
  bar(0,eave+.09,.64,L+.04,.09,.2,0xb8643e);
  const bays=door?3:Math.max(1,Math.round(L/2.55)),span=L/bays;
  // Keep the south cedar posts outside the bronze jambs (mountArrival).
  const south=i===2&&b.arrivalDoor;
  const post=south?south.cut.w/2+.11+.19/2:0;
  const axis=j=>south&&(j===1||j===2)?(j===1?-post:post):-L/2+j*span;
  for(let j=0;j<=bays;j++){
    const a=axis(j),lo=base(a,.14)-.15,hi=eave-.27;
    bar(a,(lo+hi)/2,.1,.19,hi-lo,.23,cedar);
    bar(a,eave-.12,.47,.18,.22,.65,cedar);
    bar(a,eave-.12,.803,.18,.2,.025,blue);
    // Rounded breast, raised neck and long bill in low relief.
    if(door||i===0||i===4){
      pelican(bar,a,hi);
    }
    if(j===bays)continue;
    const width=south?axis(j+1)-a:span;
    const c=a+width/2,g=base(c,.14),w=width-.36;
    if(door&&j===1){
      const W=Math.min(1.82,w),h=Math.min(2.42,eave-g-.5);
      const [X,,Z]=pt(c,0,0);
      if(i!==2||!b.arrivalDoor){
        bar(c,g+h/2,.09,W+.2,h+.18,.22,ink);
        for(const side of [-1,1]){
          bar(c+side*W*.255,g+h/2,.23,W*.47,h,.12,cedar);
          bar(c+side*W*.255,g+h*.64,.305,W*.36,h*.46,.05,0x425961,false,'pane');
          bar(c+side*.107,g+.98,.36,.048,.34,.06,0xd4ae63);
        }
        const entry={x:X,z:Z,length:W,primary:i===2,normal:yaw};
        b.doors.push(entry);
        if(entry.primary)b.entry={...entry,side:'south',id:'cal-pelican-south',approach:4,evidence:'estimated accessible entrance'};
      }
      bar(c,g+(i===2&&b.arrivalDoor?3.02:h+.25),.18,W+.3,.28,.12,0x415e71);
      if(i===2)signs.push({name:'Graduate Assembly',engraved:true,theme:{tint:'#cdd9dc'},front:{a:X,c:Z,nx,nz,l:W+.25},plaque:g+(b.arrivalDoor?3.02:h+.25),letterHeight:.19,projection:.26});
    }else if(w>(south ? .9 : 1)&&![1,3,7,9].includes(i)){
      const lo=g+.85,hi=eave-.47,h=hi-lo;
      if(h<.9)continue;
      bar(c,(lo+hi)/2,.082,w,h,.13,ink);
      bar(c,(lo+hi)/2,.161,w-.13,h-.14,.04,0x465960,false,'pane');
      for(let k=1;k<4;k++)bar(c+w*(k/4-.5),(lo+hi)/2,.195,.044,h,.05,ink);
      for(let k=1;k<3;k++)bar(c,lo+h*k/3,.196,w,.042,.05,ink);
      bar(c,lo-.05,.16,w+.18,.12,.33,cedar);
    }
  }
  if(i===2||i===5){
    const west=i===5,w=west?4.5:Math.min(L-.3,4.3),y=eave-.45;
    for(const s of [-1,1]){
      const a=s*(w/2-.18),d=1.77,g=base(a,d)-.08,r=.185;
      // Sixteen-sided concrete piers under a redwood trellis.
      if(y>g+.5){
        for(let k=0;k<16;k++){
          const at=(n,t)=>pt(a+r*Math.sin(n*Math.PI/8),t,d+r*Math.cos(n*Math.PI/8));
          quad(at(k,g),at(k+1,g),at(k+1,y),at(k,y),0xc9bda6);
        }
        if(store&&offset){const [X,,Z]=pt(a,g,d);store.add(round(X+offset.x,Z+offset.z,r,g+offset.y,y+offset.y,'wall'))}
      }
      bar(a,y,.98,.18,.2,2.16,cedar);
    }
    bar(0,y,1.78,w+.26,.23,.19,cedar);
    for(let k=0;k<11;k++){
      const a=w*(k/10-.5);
      bar(a,y+.155,1,.09,.115,2.14,cedar);
      if(k<3||k>8)bar(a,y+.25,1.58,.57,.19,.72,k%2?0x557143:0x6a8449);
    }
    if(west&&parent&&registerCampusArt){
      const [X,,Z]=pt(0,0,1.3);
      registerCampusArt(parent,id,[[X,Z,4.6]]);
    }
  }
  return true;
}
