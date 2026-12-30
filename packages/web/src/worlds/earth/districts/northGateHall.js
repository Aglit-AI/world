// A2 · North Gate Hall. Public thresholds follow the surveyed footpath ends.
// https://odac.berkeley.edu/navigating-cal/buildings/north-gate-hall
// https://berkeleyjournalism.shorthandstories.com/uc-berkeley-journalism-impact-report-2025/
// Bay counts, roof returns and frame dimensions are estimates from these views.
import {box as solid} from '../../../mechanics/climb/solids.js';
import {surveyRoof} from '../../../buildings/architecture/roofs/surveyRoof.js';

const cedar=0x885036,beam=0x51392e,sash=0xab7854,glass=0x394449,roof=0x684538;

export function northStyle(b,style){
  if(!style||b.model||b.campusArt||b.authored||style.spec||b.name!=='North Gate Hall'||
      b.rim[0].length!==26)return style;
  b.design='timber'; // Reuse the metre-scaled wood grain on the shell.
  return {...style,north:true,type:'clay',mode:'scan',coat:'#935939',tile:'#684538'};
}

export function northGateHall(b,{i,ring,sign,ground,box,tri,quad,signs,store,offset}){
  if(ring!==b.rim[0])return false;
  // Continuous walls are split at mapped entrances. Keep each transom on
  // one datum and place doors at the original split, not the wall midpoint.
  const run=[[1,3],[5,8],[8,11],[11,13],[14,16],[22,26]].find(([a,c])=>a<=i&&i<c);
  if(run&&run[0]!==i)return true;
  const [x,z]=ring[i],[u,v]=ring[(run?run[1]:i+1)%ring.length];
  const length=Math.hypot(u-x,v-z);
  if(length<1)return true;
  const nx=sign*(v-z)/length,nz=sign*(x-u)/length,yaw=Math.atan2(nx,nz);
  const mx=(x+u)/2,mz=(z+v)/2,top=surveyRoof(b).edge(0,i);
  const point=(a,y,d)=>[mx+nz*a+nx*d,y,mz-nx*a+nz*d];
  const grade=a=>ground(mx+nz*a,mz-nx*a);
  const block=(a,y,d,w,h,t,color,role)=>box(...point(a,y,d),w,h,t,yaw,color,role);
  const court=i>=4&&i<=11;
  const threshold=i===5?[7,6]:i===14?[15]:i===1?[2]:[];
  const doors=threshold.map(k=>(ring[k][0]-mx)*nz-(ring[k][1]-mz)*nx)
    .filter(a=>grade(a)+2.55<top).sort((a,b)=>a-b);

  block(0,top-.19,.21,length+.15,.23,.77,beam);
  block(0,top-.035,.27,length+.22,.09,.91,roof);
  if(i===3||i===16){
    // Modest projecting gable returns over the ends of the low wings.
    const half=length/2,rise=half*.42;
    if(store){
      const [px,,pz]=point(0,top,(.66-half)/2);
      store.add(solid(px+offset.x,pz+offset.z,half,(half+.66)/2,yaw,
        top+offset.y-.14,top+offset.y,'roof',{ridge:'z',rise}));
    }
    tri(point(-half,top,.1),point(half,top,.1),point(0,top+rise,.1),cedar);
    for(const s of [-1,1]){
      const e=half*s;
      quad(point(e,top,.66),point(0,top+rise,.66),point(0,top+rise,-half),point(e,top,-half),roof);
      quad(point(e,top,.66),point(0,top+rise,.66),point(0,top+rise-.18,.66),point(e,top-.18,.66),sash);
      tri(point(0,top+rise,-half),point(e,top,-half),point(0,top,-half),cedar);
    }
  }
  function lights(a,w,lo,hi,cols,rows){
    const mid=(lo+hi)*.5;
    block(a,mid,.086,w+.15,hi-lo+.17,.14,sash);
    block(a,mid,.164,w,hi-lo,.04,glass,'pane');
    for(let n=1;n<cols;n++)block(a+w*(n/cols-.5),mid,.2,.047,hi-lo,.048,sash);
    for(let n=1;n<rows;n++)block(a,lo+(hi-lo)*n/rows,.2,w,.05,.05,sash);
    block(a,lo-.093,.16,w+.27,.105,.31,beam);
  }
  function windows(left,right){
    const count=Math.max(1,Math.round((right-left)/(court?3.3:4.6)));
    const span=(right-left)/count;
    if(span<1.55)return;
    for(let n=0;n<count;n++){
      const a=left+span*(n+.5),w=Math.min(span-.41,court?3.1:1.84);
      const y=Math.max(grade(a-w*.5),grade(a+w*.5));
      const hi=top-(court?1.01:.83),lo=Math.max(y+.63,hi-(court?2.6:1.68));
      if(hi-lo>.75)lights(a,w,lo,hi,court?Math.round(w/.46):3,court?5:2);
      if(lo-y>3.1)lights(a,w*.78,lo-2.66,lo-1.16,3,2);
    }
  }
  let start=-length/2+.28;
  for(const a of doors){
    windows(start,a-1.25);
    start=a+1.25;
    const y=grade(a),[px,,pz]=point(a,y,0),primary=i===5&&a<0;
    if(!primary||!b.arrivalDoor){
      const door={x:px,z:pz,length:1.32,normal:yaw,primary};
      b.doors.push(door);
      if(primary)b.entry={...door,id:'cal-north-gate-south',side:'south courtyard',approach:4.5,evidence:'surveyed path endpoint'};
      block(a,y+1.13,.04,1.74,2.28,.12,beam);
      block(a,y+1.1,.12,1.32,2.2,.05,sash);
      lights(a,1.02,y+.54,y+1.93,2,4);
      block(a+.56,y+1.04,.19,.074,.38,.085,beam);
    }
    if((!primary||!b.arrivalDoor)&&y+3.12<top)lights(a,1.4,y+2.35,y+2.92,4,1);
    if(primary){
      block(a,y+3.25,.19,3.56,.46,.39,sash);
      signs.push({name:'NORTH GATE HALL',engraved:true,theme:{tint:'#ecd2a4'},
        plaque:y+3.25,projection:.41,letterHeight:.235,front:{a:px,c:pz,nx,nz,l:3.5}});
    }
  }
  windows(start,length/2-.28);
  if(i===5||i===8||i===11){
    // High open trellis keeps the approach and courtyard paths unobstructed.
    block(0,top-.71,.77,length,.2,.16,beam);
    const n=Math.ceil(length/.98);
    for(let k=0;k<n;k++)block(length*((k+.5)/n-.5),top-.53,.58,.112,.18,1.43,beam);
  }
  return true;
}
