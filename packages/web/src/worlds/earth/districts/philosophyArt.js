// Philosophy Hall (former Moses Hall), George W. Kelham, 1931.
// UC Berkeley, north face and east entrance including the door control:
// https://odac.berkeley.edu/wayfinding/campus-buildings/philosophy-hall
// Turret, campus approach, main stair, mullioned openings and bicycle parking:
// https://iis.berkeley.edu/directions
// https://www.lib.berkeley.edu/visit/governmental-studies
// https://news.berkeley.edu/2023/02/07/uc-berkeleys-moses-hall-is-unnamed-its-namesake-held-racist-beliefs/
// Retain the measured outline, split roof and terrain. Details including
// window counts, turret cap, treads, fixtures and understory are estimates.
import {box as solid} from '../../../mechanics/climb/solids.js';
import {surveyRoof} from '../../../buildings/architecture/roofs/surveyRoof.js';

const cast='#dfd0ac',stone='#f0e2c4',buff='#cdb994',shadow='#887458';
const slate='#686766',sash='#484c47',iron='#303836',oak='#60402d',brass='#bf9650';
const pair=[-1,1],glazing=['#4a6069','#526b76','#536572','#425965'];

export function philosophyStyle(b,style){
  if(!style||b.name!=='Philosophy Hall'||b.authored||b.model||b.campusArt||
     style.spec||style.west||style.north||b.rim.length!==1)return style;
  const r=b.rim[0];
  if(r.length!==32||Math.hypot(r[21][0]+20,r[21][1]-108.5)>.2||
     Math.hypot(r[27][0]+3.4,r[27][1]-113.3)>.2)return style;
  // Preserve the much lower western roof deck. A single hip across both
  // wings would put its fascia several metres above the mapped eave.
  return {...style,philosophy:true,type:'terrace',mode:'scan',coat:cast,tile:slate,frame:buff};
}

export function philosophyArt(b,{i,ring,sign,ground,box,tri,quad,signs,store,offset}){
  if(!b.styleInfo?.philosophy||ring!==b.rim[0])return false;
  if(i===21||i===27)return true;
  const north=i===20,east=i===26,entry=north||east;
  const [x,z]=ring[i],[u,v]=ring[(i+(entry?2:1))%ring.length];
  const L=Math.hypot(u-x,v-z),nx=sign*(v-z)/L,nz=sign*(x-u)/L,yaw=Math.atan2(nx,nz);
  const [cx,cz]=entry?ring[i+1]:[(x+u)/2,(z+v)/2];
  const at=(a,y,d)=>[cx+nz*a+nx*d,y,cz-nx*a+nz*d];
  const grade=(a,d)=>ground(cx+nz*a+nx*d,cz-nx*a+nz*d);
  const mid=(x+u-2*cx)*nz/2-(z+v-2*cz)*nx/2;
  const roof=surveyRoof(b),edge=roof.edge(0,i);
  function contact(a,y,d,w,h,t,foot){
    if(!store)return;
    const [px,,pz]=at(a,y,d);
    store.add(solid(px+offset.x,pz+offset.z,w/2,t/2,yaw,foot?-Infinity:y+offset.y-h/2,y+offset.y+h/2,'wall'));
  }
  function block(a,y,d,w,h,t,c,walk=false){
    box(...at(a,y,d),w,h,t,yaw,c,glazing.includes(c)?'pane':undefined);
    if(walk)contact(a,y,d,w,h,t,walk==='step');
  }
  // A moulding with oblique end points. Its two returns give it depth
  // in profile, especially on the short pointed arch over the north door.
  function mould(a,y,p,h,d,w,t,c){
    const m=w*.5/Math.hypot(h-y,p-a),dx=(h-y)*m,dy=(a-p)*m;
    const corners=e=>[at(a+dx,y+dy,e),at(p+dx,h+dy,e),at(p-dx,h-dy,e),at(a-dx,y-dy,e)];
    const front=corners(d),back=corners(d-t);
    quad(...front,c);
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      quad(front[j],back[j],back[k],front[k],j%2?buff:c);
    }
  }
  function lights(a,y,w,h,count=2,d=.1){
    // Recess the glass behind stone reveals. Broad windows have grouped
    // lights with tall lower leaves and small transoms.
    const midY=y+h/2,pane=glazing[Math.abs(Math.round(a*3+y+i))%glazing.length];
    block(a,midY,d,w+.26,h+.25,.18,shadow);
    block(a,midY,d+.092,w,h,.053,pane);
    for(const side of pair)block(a+side*(w+.13)/2,midY,d+.112,.13,h+.3,.24,cast);
    block(a,y-.135,d+.164,w+.49,.16,.4,stone);
    block(a,y+h+.108,d+.118,w+.35,.11,.27,buff);
    for(let j=1;j<count;j++)block(a+w*(j/count-.5),midY,d+.148,.092,h,.118,cast);
    block(a,y+.685*h,d+.145,w,.077,.115,sash);
    if(h>2.14)block(a,y+.339*h,d+.132,w,.043,.054,sash);
  }
  function doors(y,w,h){
    const door={x:cx,z:cz,y,normal:yaw,length:w,primary:north,glazedEntry:true};
    b.doors.push(door);
    if(north)b.entry={...door,id:'cal-philosophy-main',side:'north',approach:6,evidence:'modeled facade'};
    block(0,y+h/2,.17,w+.29,h+.27,.325,shadow);
    block(0,y+h/2,.336,w,h,.065,oak);
    for(const s of pair){
      const a=s*w/4;
      block(a,y+h*.642,.374,w*.37,h*.535,.049,'#34464c');
      block(a,y+h*.645,.403,.044,h*.54,.04,oak);
      block(a,y+h*.706,.404,w*.37,.041,.046,oak);
      block(a,y+h*.19,.378,w*.35,h*.216,.05,'#78513a');
      block(s*.116,y+1.04,.43,.054,.394,.077,brass);
      block(s*(w/2+.164),y+h/2,.311,.223,h+.16,.309,stone);
    }
    block(0,y+h/2,.391,.062,h,.045,'#372c25');
    block(0,y+.073,.376,w,.124,.043,brass);
  }

  // The lawn and creek trees are in the campus layer. Only add the
  // smaller, irregular mounds against the north wall, clear of the walk.
  function shrub(a,d,r,h){
    const y=grade(a,d);
    function tip(j,s,t){
      const angle=j*Math.PI/4;
      return at(a+Math.cos(angle)*r*s,y+h*t,d+.76*r*Math.sin(angle)*s);
    }
    for(let j=0;j<8;j++){
      const left=tip(j,1,.27),right=tip(j+1,1,.27);
      const high=tip(j,.72,.72+.06*(j%2)),next=tip(j+1,.72,.72+.06*((j+1)%2));
      tri(at(a,y-.37,d),left,right,'#364934');
      quad(left,high,next,right,j%2?'#4c643a':'#557047');
      tri(high,tip(0,0,1),next,j%3?'#6c844e':'#7a9356');
    }
  }

  // The raised north bay follows the two chamfers and the short front
  // split at the path end. Carry its stonework above the main roof plane.
  function turret(){
    const corner=k=>{
      const [xx,zz]=ring[k];
      return [(xx-cx)*nz-(zz-cz)*nx,(xx-cx)*nx+(zz-cz)*nz];
    };
    const [a,l,r,p]=[19,20,22,23].map(corner);
    const outline=[a,l,r,p,[p[0],-3.5],[r[0],-4.83],[l[0],-4.83],[a[0],-3.5]];
    const top=10.28;
    contact(0,(edge+top)/2,-2.34,4.22,top-edge,4.6,false);
    for(let j=0;j<outline.length;j++){
      const [q,d]=outline[j],[f,g]=outline[(j+1)%outline.length];
      const width=Math.hypot(f-q,g-d),angle=yaw-Math.atan2(g-d,f-q);
      const point=(t,y)=>at(q+t*(f-q),y,d+t*(g-d));
      const trim=(t,y,w,h,c)=>box(...point(t,y),w,h,.34,angle,c);
      quad(point(0,edge-.16),point(0,top),point(1,top),point(1,edge-.16),cast);
      tri(point(0,top),at(0,top,-2.34),point(1,top),slate);
      trim(.5,top-.56,width+.05,.18,buff);
      trim(.5,top-.39,width+.17,.13,stone);
      trim(.5,top+.12,width+.06,.37,cast);
      const n=width>3?3:2;
      for(let k=0;k<n;k++){
        const t=(k+.5)/n;
        trim(t,top+.49,width/(n*1.94),.43,cast);
        trim(t,top+.73,width/(n*1.94)+.063,.081,stone);
      }
    }
  }

  // Keep the main path centered between the two rails. Rise is solved
  // from the existing footpath, which climbs toward the Campanile.
  if(north){
    const count=7,depth=.38,apron=1.28,rise=.164;
    const floor=grade(0,apron+depth*count)+count*rise+.035;
    const brick='#a0664c',tile='#ae7355';
    block(0,floor-.88,.61,3.64,1.76,1.34,brick,'step');
    block(0,floor-.05,.61,3.65,.1,1.34,tile);
    for(let j=0;j<count;j++){
      const d=apron+depth*(j+.5),y=floor-rise*(j+1);
      block(0,y-.78,d,3.65,1.56,depth,brick,'step');
      block(0,y-.037,d,3.67,.074,depth+.008,j%2?tile:'#ad6e52');
      block(0,y-.024,d+.19,3.68,.045,.04,'#c8936c');
      for(let k=-4;k<=4;k++)block(.366*k,y+.001,d,.013,.01,.365,'#845442');
    }
    for(const s of pair){
      const u=1.5*s;
      for(let j=0;j<=count;j++){
        const d=apron+depth*j,y=floor-rise*j;
        if(j===0||j===3||j===count)block(u,y+.413,d,.061,1.19,.066,iron);
        if(j===count)continue;
        // Box ends are connected by a sloping metal top and two side faces.
        const rail=(a,b,c)=>at(u+a,y+.97-rise*b+c,d+b*depth);
        quad(rail(-.045,0,0),rail(-.045,1,0),rail(.045,1,0),rail(.045,0,0),iron);
        for(const side of pair){
          const s0=side*.045;
          quad(rail(s0,0,0),rail(s0,1,0),rail(s0,1,-.078),rail(s0,0,-.078),iron);
        }
      }
      block(u,floor+.927,.963,.09,.086,.65,iron);
    }
    doors(floor,2.18,2.42);
    const spring=floor+2.42;
    // The flattened pointed head is framed by nested stone archivolts.
    for(const side of pair){
      const curve=t=>[1.3*side*Math.cos(t),spring+.73*Math.sin(t)+.26*(1-Math.cos(t))];
      for(let j=0;j<6;j++){
        const [a,y]=curve(j*Math.PI/12),[f,h]=curve((j+1)*Math.PI/12);
        if(side===1)tri(at(a,y,.307),at(f,h,.307),at(0,spring,.307),oak);
        else tri(at(f,h,.307),at(a,y,.307),at(0,spring,.307),oak);
        mould(a,y,f,h,.522,.246,.24,j%2?cast:stone);
        mould(.862*a,y-.021,.862*f,h-.021,.429,.063,.1,shadow);
      }
      block(side*1.39,floor+1.28,.243,.24,2.63,.474,buff);
      block(side*1.39,floor+.24,.34,.4,.48,.53,stone);
      block(side*1.39,spring,.34,.4,.187,.57,stone);
    }
    // A shallow faceted escutcheon in the spandrel, without invented arms.
    const tip=at(0,spring+.9,.584);
    for(const s of pair){
      const lower=at(s*.233,spring+1.208,.49),upper=at(s*.233,spring+1.45,.49);
      const crown=at(0,spring+1.49,.586);
      if(s===1){tri(tip,lower,upper,buff);tri(tip,upper,crown,stone)}
      else {tri(tip,upper,lower,buff);tri(tip,crown,upper,stone)}
    }
    block(0,spring+1.823,.322,3.29,.487,.57,cast);
    block(0,spring+2.135,.32,3.61,.14,.684,stone);
    signs.push({name:'PHILOSOPHY HALL',engraved:true,theme:{tint:cast},plaque:spring+1.83,
      projection:.621,letterHeight:.218,front:{a:cx,c:cz,nx,nz,l:3.04}});
    lights(0,2.17,2.44,2.53,4,.164);
    lights(0,5.47,2.44,2.42,4,.164);
    block(0,8.19,.16,3.84,.16,.55,stone);
    turret();
    return true;
  }

  if(east){
    const y=grade(0,.64)+.041;
    doors(y,1.91,2.48);
    block(0,y-.062,.391,2.44,.125,.79,buff,'step');
    block(0,y+2.71,.238,2.75,.23,.641,stone);
    // The automatic door control is on the right as seen from outside.
    block(1.51,y+1.08,.158,.174,.248,.22,iron);
    block(1.51,y+1.08,.282,.093,.135,.033,'#68839b');
  }

  // Match each horizontal cornice to the roof plane on its own side of
  // the grade break. Do not carry an upper coping over an open setback.
  let index=0;
  for(let k=0;k<i;k++)index+=b.segments[k];
  const segments=b.segments[i]+(entry?b.segments[i+1]:0);
  const heights=[];
  for(let k=0;k<=segments;k++)heights.push(roof.point(i===31&&k===segments?0:index+k)[1]);
  for(let j=0;j<segments;){
    const y=heights[j];
    let k=j;
    while(k<segments&&heights[k+1]===y)k++;
    if(k>j){
      const a=mid-sign*L*((j+k)/(2*segments)-.5),w=L*(k-j)/segments;
      block(a,y-.44,.118,w+.1,.196,.376,buff);
      block(a,y-.31,.18,w+.143,.09,.469,stone);
      block(a,y+.13,.02,w+.04,.34,.33,cast);
      block(a,y+.33,.026,w+.1,.081,.46,stone);
    }
    j=k+1;
  }

  // South wing oriel and the narrower bay at the west end of the court.
  // The existing changes of bearing define their splayed side lights.
  if(i===3||i===16||i===19||i===22){
    for(const h of [-5.6,-2.02,1.48,4.98]){
      if(h>grade(0,.52)+.21&&h+2.46<edge-.2)
        lights(0,h,i===3?1.88:.98,2.37,i===3?3:2);
    }
    block(0,edge-.91,.15,L+.13,.19,.43,stone);
    return true;
  }
  if(L<2.41)return true;

  // Rear openings follow the grade down to Strawberry Creek.
  const west=i>=9&&i<=12;
  const bays={
    0:4,1:1,5:2,7:2,8:3,9:1,10:6,11:4,12:6,18:2,24:1,25:3,28:2,29:1,31:4
  };
  const count=bays[i]||1,pitch=L/count;
  const columns=east?[-2.62,.03,3.33,6.49,9.47]:
    Array.from({length:count},(_,k)=>mid+pitch*(k-(count-1)/2));
  for(const a of columns){
    const gradeY=grade(a,.41);
    const j=Math.max(0,Math.min(segments,Math.round((.5-(a-mid)*sign/L)*segments)));
    const cap=heights[j];
    const w=east?1.84:Math.min(pitch-.95,west?2.25:i===18?2.71:2.19);
    const rows=west?[-8.87,-4.83,-.83,3.21]:[-8.77,-5.38,-2.01,1.46,4.94];
    for(const y of rows){
      if(y<gradeY+.27||y>cap-1.65||east&&Math.abs(a)<1&&y< -3)continue;
      const h=Math.min(west?2.54:2.42,cap-y-.76);
      lights(a,y,w,h,w>2.45?4:w>1.87?3:2);
    }
  }

  if(!east&&count>1){
    // Tapered buttresses occupy the solid bays between the wide windows.
    for(let k=1;k<count;k++){
      const a=mid+pitch*(k-count/2),bottom=grade(a,.35)-.33;
      const j=Math.round(segments*(.5-sign*(a-mid)/L));
      const top=heights[j]-.66;
      block(a,(bottom+top)/2,.136,.37,top-bottom,.393,cast);
      block(a,bottom+.728,.198,.56,1.56,.53,buff);
      block(a,bottom+1.56,.19,.63,.128,.66,stone);
      block(a,top-.35,.201,.528,.71,.528,buff);
      block(a,top,.216,.61,.117,.622,stone);
    }
  }
  if(i===0||i===25){
    // Paired flues inside the existing footprint, below the high isolated
    // returns from tree crowns on the north side of the building.
    const a=i===0?-5.68:2.95;
    const top=edge+(i===0?2.18:2.61);
    block(a,(edge+top)/2-.24,-1.21,1.4,top-edge+.48,.83,cast,true);
    block(a,top-.39,-1.21,1.57,.13,.99,buff);
    block(a,top,-1.21,1.66,.16,1.07,stone);
    for(const s of pair){
      block(a+s*.359,top+.28,-1.21,.454,.46,.529,buff);
      block(a+s*.359,top+.52,-1.21,.529,.117,.606,stone);
      block(a+s*.359,top+.581,-1.21,.34,.012,.395,sash);
    }
  }
  if(i===12){
    // Outboard of the lawn edge the path bends toward South Hall.
    // Keep the cycle stands next to the wall, off the through path.
    for(let k=0;k<4;k++){
      const a=-8.67+1.52*k;
      const y=grade(a,1.79);
      for(const s of pair)block(a+.48*s,y+.368,1.79,.07,.986,.07,iron);
      block(a,y+.847,1.79,1.028,.076,.08,iron);
    }
    for(let k=0;k<6;k++)shrub(1.3+1.68*k,1.22,.87,.84+.121*(k%3));
  }
  if(i===18){
    // Retain the mapped mature tree near (-26,109) and the clear axis
    // between the north staircase and the path fork beyond it.
    for(const a of [-2.92,-1.75,1.77,3.09])shrub(a,1.22,.68,.82+.058*a);
  }
  if(i===25){
    shrub(3.36,1.18,.87,.79);
    shrub(2.14,1.09,.73,.94);
  }
  return true;
}
