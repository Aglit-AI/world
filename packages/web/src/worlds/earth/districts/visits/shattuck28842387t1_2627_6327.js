// EFTO-4235 • OSM contributors / OpenFreeMap 20261227, World Imagery.
// City of Berkeley existing frontage and Trumpetvine Court listing photos.
// Inferred dimensions, frame colours and recesses. Keep mapped paths and trees.
// The court has no confirmed street-facing upper windows. Heights are inferred.
import {replaceDefault,installed} from '../outline.js';
const sites=[
 [28842387,[[1887,1172],[1890,1141],[1954,1131],[1959,1160]],'#a45640'],
 [28997623,[[1885,1204],[1887,1172],[1934,1165],[1937,1181],[1928,1183],[1931,1197]],'#984735']
];
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return;
  const at=([a,b])=>[(i-frame.ox+a/4096)*frame.span,(j-frame.oz+b/4096)*frame.span];
  for(const [way,outline,paint] of sites){
    const pts=outline.map(at),[[x,z]]=pts;
    const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.75;
    const matches=[];
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length!==pts.length||Math.hypot(h.x-x,h.z-z)>45)continue;
      const ring=pts.map(p=>h.rim[0].find(q=>near(p,q)));
      if(ring.every(Boolean)&&new Set(ring).size===pts.length)matches.push({cell,h,ring});
    }
    if(matches.length!==1)continue;
    const [{cell,h,ring}]=matches;
    if(installed(h)||h.hidden||h.part||h.planOnly||h.model||h.profile||h.draw||
       h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
       h.mappedPost||h.entryId||h.lift||h.tiered||h.mappedEntry||h.anchor||
       h.doors?.length||h.outlets?.length||h.measured||h.residence||h.booked||
       [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4))continue;
    const court=way===28997623;
    // Inferred from storey proportions. Rear notch follows the actual six vertices.
    const height=court?6.15:8.05;
    const sides=ring.map(([a,b],i)=>{
      const [c,d]=ring[(i+1)%ring.length],len=Math.hypot(c-a,d-b);
      const dx=(c-a)/len,dz=(d-b)/len;
      const point=(s,y,out=0)=>[a+s*dx+out*dz,y,b+s*dz-out*dx];
      const gate=i===0?len*(court?.5:.18):court&&i===2?len*.57:null;
      return {a,b,dx,dz,len,point,gate,width:court?2.9:2.45};
    });
    // Open at the front and at the courtyard return. No solid footprint mask.
    function blockedAt(px,pz){
      return sides.some(({a,b,dx,dz,len,gate,width})=>{
        const s=(px-a)*dx+(pz-b)*dz;
        if(s<-.14||s>len+.14||Math.abs((px-a)*dz-(pz-b)*dx)>.18)return false;
        return gate==null||Math.abs(s-gate)>width/2-.16;
      });
    }
    const building=replaceDefault(cell,h,{id:'shattuck-'+way,height,blockedAt,
      draw:(b,kit)=>{shell(b,kit,sides,paint,court);landscape(kit,sides,court)}});
    building.doors=sides.filter(e=>e.gate!=null).map((e,i)=>{
      const [x,,z]=e.point(e.gate,0);
      return {x,z,length:e.width-.32,normal:Math.atan2(e.dz,-e.dx),primary:i===0};
    });
    const {x:ax,z:az}=building.doors[0];
    building.anchor={x:ax,z:az};
  }
}

function shell(b,{box,tri,quad,ground},sides,brick,court){
  const base=b.base,top=b.eave,roof=top-.27;
  const frame=court?'#283330':'#5e4b40',stone='#b49179';
  const cap=sides.map(e=>e.point(0,roof));
  const faces=court?[[0,1,4],[1,2,3],[1,3,4],[0,4,5]]:[[0,1,2],[0,2,3]];
  for(const [a,c,d] of faces)tri(cap[a],cap[d],cap[c],court?'#565d58':'#c7c2b7');
  sides.forEach(({point:p,len:L,dx,dz,gate,width},i)=>{
    const yaw=-Math.atan2(dz,dx);
    const band=(s,lo,hi,w,depth,out,color)=>{
      if(hi-lo>.001&&w>.001)box(...p(s,(lo+hi)/2,out),w,hi-lo,depth,yaw,color);
    };
    const grade=s=>{const [x,,z]=p(s,0,.1);return ground(x,z)};
    const foot=Math.min(base,grade(0),grade(L))-.55;
    const wall=(a,z,lo,hi)=>band((a+z)/2,lo,hi,z-a,.24,-.12,brick);
    band(L/2,top-.14,top+.015,L,.36,-.10,'#754333');
    band(L/2,top-.36,top-.24,L,.3,-.09,brick);
    if(i&&gate==null){wall(0,L,foot,top);return}
    if(!i&&court){
      // The raised brick parapet follows the entrance rather than the roof deck.
      const crest=(k,d,h=0)=>p(gate-3.2+6.4*k/24,top+.79*Math.sin(k*Math.PI/24)+h,d);
      for(let k=0;k<24;k++){
        const left=crest(k,0),right=crest(k+1,0);
        quad([left[0],top-.05,left[2]],left,right,[right[0],top-.05,right[2]],brick);
        quad(crest(k,.04),crest(k,.04,.12),crest(k+1,.04,.12),crest(k+1,.04),'#783b30');
        quad(crest(k,.04,.12),crest(k,-.27,.12),crest(k+1,-.27,.12),crest(k+1,.04,.12),'#9f5d49');
      }
    }
    const split=court?top:base+4.42;
    // Each row is built from piers and spandrels. No underlying stock facade.
    function row(bays,low,high,upper){
      let prev=0;
      for(const [s,w,door] of bays){
        const r=w/2,left=s-r,right=s+r;
        const sill=upper?base+5.12:door?foot:grade(s)+.52;
        const spring=upper?top-.95:grade(s)+(court?2.96:2.62);
        const rise=upper?0:door?r:r*.66,crown=spring+rise;
        wall(prev,left,low,high);wall(left,right,low,sill);wall(left,right,crown,high);
        prev=right;
        const reveal=door?.93:.25;
        for(const side of [-1,1]){
          band(s+side*(r+.07),door?grade(s)-.24:sill,spring,.14,reveal,-reveal/2,brick);
          band(s+side*(r-.05),door?grade(s):sill,spring,.1,.13,-reveal+.04,frame);
        }
        if(rise){
          const arc=(k,d,t=0)=>p(s+(r+t)*Math.cos(k*Math.PI/24),
            spring+(rise+t)*Math.sin(k*Math.PI/24),d);
          for(let k=0;k<24;k++){
            const a=arc(k+1,0),z=arc(k,0);
            const at=[a[0],crown,a[2]],zt=[z[0],crown,z[2]];
            tri(a,at,zt,brick);tri(a,zt,z,brick);
            quad(arc(k,-reveal),arc(k,.075),arc(k+1,.075),arc(k+1,-reveal),'#61372b');
            quad(arc(k,.075),arc(k+1,.075),arc(k+1,.075,.19),arc(k,.075,.19),k%3?brick:'#b87050');
            if(!door)tri(p(s,spring,-reveal),arc(k+1,-reveal),arc(k,-reveal),'#486068');
          }
        }
        if(door)continue;
        band(s,sill,spring,w,.045,-reveal,'#455963');
        band(s,sill-.12,sill,w+.24,.43,-.095,stone);
        band(s,spring-.1,spring,w,.12,-reveal+.05,frame);
        for(const f of upper?[0]:[-.25,0,.25])
          band(s+w*f,sill,spring,.075,.115,-reveal+.045,frame);
        const transom=sill+(spring-sill)*.72;
        band(s,transom,transom+.07,w,.11,-reveal+.05,frame);
      }
      wall(prev,L,low,high);
    }
    if(i)row([[gate,width,true]],foot,top,false);
    else if(court)row([[L*.18,3.55],[gate,width,true],[L*.82,3.55]],foot,top,false);
    else{
      row([[gate,width,true],[L*.50,3.18],[L*.82,3.18]],foot,split,false);
      row([[L*.23,2.35],[L*.78,2.35]],split,top,true);
      band(L/2,split,split+.13,L,.34,-.075,'#874832');
    }
  });
}

// World Imagery and the court listing show pavement, curb trees and a planted
// court, not a front lawn. Positions, species, sizes and paving joints inferred.
function landscape({box,quad,tri,ground},sides,court){
  const front=sides[0],rear=sides[2];
  function at(edge,s,d,h=0){
    const [x,,z]=edge.point(s,0,d);
    return [x,ground(x,z)+h,z];
  }
  function path(e,start,end,w){
    for(let d=start;d<end;d+=.8){
      const stop=Math.min(end,d+.79);
      const p=(side,t)=>at(e,e.gate+side*w/2,t,.025);
      quad(p(-1,d),p(1,d),p(1,stop),p(-1,stop),court?'#aa8067':'#b9afa1');
    }
  }
  path(front,-1.1,4.6,1.94);
  if(court)path(rear,-.9,4.5,2.12);
  function planting(e,s,d,h,seed){
    const [x,y,z]=at(e,s,d),yaw=-Math.atan2(e.dz,e.dx);
    let n=seed;
    const rnd=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
    const polar=(v,a,l,r)=>[v[0]+Math.cos(a)*l,v[1]+r,v[2]+Math.sin(a)*l];
    function limb(a,b,r,t){
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz);
      const angle=Math.atan2(dz,dx),u=Math.cos(angle),v=Math.sin(angle);
      function ring(p,k,R){
        const c=Math.cos(k*Math.PI/3)*R,f=Math.sin(k*Math.PI/3)*R;
        return [p[0]-v*c+u*dy/len*f,p[1]-Math.hypot(dx,dz)/len*f,p[2]+u*c+v*dy/len*f];
      }
      for(let j=0;j<6;j++)quad(ring(a,j,r),ring(a,j+1,r),ring(b,j+1,t),ring(b,j,t),
        j%3===0?'#78634e':'#5e5042');
    }
    function spray(p,size){
      for(let j=0;j<9;j++){
        const a=rnd()*6.283,o=polar(p,a,rnd()*size*.59,(rnd()-.5)*size*.7);
        const tip=polar(o,a,size*(.42+rnd()*.4),size*(rnd()-.32)*.65);
        const mid=polar(o,a,size*.32,size*.16);
        const L=polar(mid,a+1.57,size*.24,-size*.09),R=polar(mid,a-1.57,size*.24,-size*.09);
        const tint=['#527540','#789153','#608044','#405e37'][Math.floor(rnd()*4)];
        tri(o,L,mid,tint);tri(L,tip,mid,tint);tri(tip,R,mid,tint);tri(R,o,mid,tint);
      }
    }
    const trunk=[x,y-.1,z],fork=polar(trunk,seed,.11,h*.44);
    const foot=[x,y+.24,z];
    limb(trunk,foot,h*.052,h*.029);limb(foot,fork,h*.029,h*.018);
    for(let i=0;i<8;i++){
      const a=i*2.4+seed,k=i/8;
      const origin=polar(fork,seed,.06*k,k*h*.27);
      const elbow=polar(origin,a,h*(.14-.065*k),h*.14);
      limb(origin,elbow,h*.014,h*.008);
      for(const sign of [-1,1]){
        const tip=polar(elbow,a+sign*.58,h*(.14-.06*k),h*(.10+rnd()*.09));
        limb(elbow,tip,h*.008,h*.0028);
        spray(tip,h*.115);
        spray(polar(tip,a,.035*h,-.065*h),h*.102);
      }
    }
    limb(fork,polar(fork,seed,.06,h*.31),h*.019,h*.006);
    box(x,y+.018,z,1.36,.045,1.36,yaw,'#66503c');
    if(e===rear)for(let j=0;j<13;j++)spray(polar(foot,j*2.4,.66,.18+rnd()*.24),.52);
  }
  if(court){
    planting(front,front.len*.24,5.8,4.9,43);
    planting(front,front.len*.79,5.6,5.45,47);
    planting(rear,rear.len*.14,3.45,7.35,53);
  }else{
    planting(front,front.len*.38,5.8,5.7,59);
    planting(front,front.len*.84,5.9,5.2,61);
  }
}
