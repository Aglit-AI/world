// Minor Hall, UC Berkeley. Model 27 = campus building 29, not Addition 8.
// Both outlines match the nine x,z pairs below in order. Survey base 8.7,
// height 21.3, eave 26.6 m. Keep the scan and the existing campus walks.
// https://www.openstreetmap.org/#map=19/37.87147/-122.25473
// https://odac.berkeley.edu/navigating-cal/buildings/minor-hall
// ODAC Minor-Building.jpg and Minor-Entrance.jpg show the east portal,
// right ramp, lettering, sash and planting. Dimensions, bay rhythm, colors
// and unseen elevations are estimates. No separate public mural identified.
import {surveyRoof} from '../../../buildings/architecture/roofs/surveyRoof.js';

const outline=[[279.1,33.7],[261,34.5],[262.1,47.2],[264.3,74.3],
  [265.4,87.9],[265.6,90.4],[266.1,96.6],[284.1,95.4],[283.5,87.5]];
const ivory=0xeee9d8,stone=0xd5d1c3,reveal=0x706f63,sage=0x858975,
  iron=0x414444,bronze=0x625d50,paving=0xada99e;

function matches(b){
  return b.name==='Minor Hall'&&!b.model&&!b.campusArt&&!b.authored&&
    b.rim?.length===1&&b.rim[0].length===outline.length&&
    outline.every(([x,z],k)=>Math.hypot(b.rim[0][k][0]-x,b.rim[0][k][1]-z)<.02);
}

export function minorStyle(b,style){
  if(!style||style.spec||!matches(b))return style;
  return {...style,minor:true,type:'clay',mode:'scan',coat:'#e3e0d3',tile:'#887464'};
}

export function minorPilot(b,{i,ring,sign,ground,box,tri,quad,signs}){
  if(ring!==b.rim[0]||!matches(b))return false;
  // West edges 2–4 coincide with the Addition. The east door straddles
  // edges 7 and 8, so detail the whole east run from its surveyed split.
  if(i===7)return true;
  const east=i===8,[x,z]=ring[east?7:i],[u,v]=ring[(i+1)%ring.length];
  const len=Math.hypot(u-x,v-z),nx=sign*(v-z)/len,nz=sign*(x-u)/len;
  const yaw=Math.atan2(nx,nz),[ex,ez]=ring[8];
  const mx=east?ex:(x+u)/2,mz=east?ez:(z+v)/2;
  const point=(a,y,d)=>[mx+nz*a+nx*d,y,mz-nx*a+nz*d];
  const grade=(a,d=0)=>ground(mx+nz*a+nx*d,mz-nx*a+nz*d);
  const block=(a,y,d,w,h,t,color,role)=>box(...point(a,y,d),w,h,t,yaw,color,role);
  const left=east?-Math.hypot(x-ex,z-ez):-len/2,mid=left+len/2;
  const top=surveyRoof(b).edge(0,i),floor=ground(ex,ez)+.18;
  block(mid,top-.33,.08,len,.26,.24,stone);
  block(mid,top-.16,.15,len+.1,.12,.42,ivory);
  block(mid,top-.055,.19,len+.12,.08,.49,reveal);
  const shared=i>=2&&i<=4;
  if(i===4)return true;

  function sash(a,y,w,h,tint){
    block(a,y,.038,w+.19,h+.18,.10,reveal);
    block(a,y,.102,w,h,.045,tint,'pane');
    for(const f of [-1,1]){
      block(a+f*w/6,y,.14,.045,h,.045,sage);
      block(a,y+f*h*.26,.14,w,.048,.045,sage);
    }
    block(a,y-h/2-.08,.12,w+.28,.10,.29,stone);
  }

  // The lower level emerges only where the grade falls away. Align
  // heads across corners rather than stepping each opening with the hill.
  for(let level=-1;level<=3;level++){
    const sill=floor+.73+level*3.66,h=level===0?2.43:level===3?1.65:2.08;
    if(sill+h>top-.48||shared&&sill<20.5)continue;
    if(level>0)block(mid,sill-.39,.055,len,.105,.16,ivory);
    const bay=a=>{
      if(sill<Math.max(grade(a-.88),grade(a+.88))+.24)return;
      const tint=[0x405052,0x556362,0x68736f,0x48595c][Math.abs(Math.round(a)+level)%4];
      sash(a,sill+h/2,level===0?1.68:1.53,h,tint);
    };
    if(east){
      for(let k=-2;k<=14;k++)if(k||level>0)bay(k<0?k*3.32:k*3.6);
    }else{
      const count=Math.round(len/3.55);
      for(let k=0;k<count;k++)bay(left+len*(k+.5)/count);
    }
  }
  if(!east)return true;

  // Path 1591 ends on vertex 8. Positive local a is north (visitor's right).
  const door={x:ex,z:ez,length:1.88,normal:yaw,primary:true};
  b.doors.push(door);
  b.entry={...door,id:'cal-minor-east',side:'east',approach:2.5,
    evidence:'ODAC east entrance and campus path 1591'};
  const part=(a,y,d,w,h,t,c)=>block(a,floor+y,d,w,h,t,c);
  part(0,1.64,.048,2.22,3.28,.12,iron);
  for(const s of [-1,1]){
    for(let j=0;j<8;j++){
      part(s*1.34,.205+j*.41,.19,.62,.387,.42,ivory);
      part(s*1.7,.205+j*.41,.11,.12,.387,.25,stone);
    }
    const a=s*.48;
    part(a,1.18,.13,.947,2.36,.09,0xa5a598);
    part(a,.54,.182,.74,.53,.035,0x8c8e82);
    part(a,1.61,.19,.77,1.23,.045,0x303c3c);
    part(a,1.61,.225,.044,1.23,.04,sage);
    for(const y of [1.41,1.81])part(a,y,.225,.78,.044,.04,sage);
    part(s*.095,.99,.257,.061,.21,.09,bronze);
  }
  sash(0,floor+2.83,1.85,.66,0x3e4845);
  part(0,3.37,.25,3.71,.22,.59,ivory);
  part(0,3.54,.32,3.94,.12,.73,stone);
  part(0,3.22,.33,.31,.1,.25,0xffe5a8);
  part(1.97,1.23,.13,.29,.36,.24,bronze);
  part(1.99,1.26,.26,.05,.055,.03,0xb64332);
  function label(name,y,size,width,tint,projection){
    const [a,,c]=point(-2.25,0,0);
    signs.push({name,engraved:true,theme:{tint},plaque:floor+y,projection,
      letterHeight:size,front:{a,c,nx,nz,l:width}});
  }
  label('RALPH S. MINOR',1.83,.113,1.04,'#3d3931',.06);
  label('HALL',1.68,.113,.5,'#3d3931',.06);
  part(-2.25,1.29,.065,.92,.43,.125,bronze);
  label('SCHOOL OF',1.38,.081,.76,'#efe5c9',.14);
  label('OPTOMETRY',1.21,.09,.79,'#efe5c9',.14);

  // Low stoop and north ramp stop at walk 721. Keep the centerline clear.
  part(.32,-.14,.62,4.6,.28,1.24,paving);
  part(-.68,-.19,1.41,2.6,.18,.34,stone);
  const end=grade(1.46,2.31)+.025;
  const ramp=(a,d)=>point(a,d===1.24?floor:end,d);
  quad(ramp(.65,1.24),ramp(.65,2.31),ramp(2.27,2.31),ramp(2.27,1.24),paving);
  for(const a of [.65,2.27]){
    for(const d of [1.05,1.67,2.29])part(a,.31,d,.055,1,.055,iron);
    part(a,.82,1.67,.066,.066,1.34,iron);
  }
  for(const a of [-2.17,2.49]){
    part(a,.18,.76,.34,.81,1.52,stone);
    part(a,.605,.76,.39,.08,1.55,ivory);
  }
  part(2.49,.28,1.54,.25,.31,.04,0x295676);

  // Narrow planted strip between the stucco and the mapped footway.
  for(const a of [5.4,12.6,23.4,34.2,45]){
    const y=grade(a,.64);
    block(a,y+.035,.64,1.53,.11,.94,0x786148);
    block(a,y+.39,.64,.11,.83,.11,bronze);
    for(let j=0;j<4;j++){
      const r=.53-j*.085,base=y+.23+j*.38;
      for(let k=0;k<7;k++){
        const tip=t=>point(a+r*Math.cos(t),base,.64+r*Math.sin(t));
        tri(tip(k*2*Math.PI/7),point(a,base+.91,.64),tip((k+1)*2*Math.PI/7),
          [0x334e38,0x486444,0x55724b,0x658157][j]);
      }
    }
  }
  return true;
}
