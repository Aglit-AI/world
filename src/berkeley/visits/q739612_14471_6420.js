// Matsumoto Castle. OSM contributors, way 300077872. Local metres east/south.
// Upper tiers inferred from the castle's winter gallery, not a measured survey.
import {preserved} from '../handmade.js';

export function apply(data,frame,key,i,j){
  if(i!==14471||j!==6420)return;
  const [X,Z]=frame.position(36.2386,137.9689);
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(Math.hypot(h.x-X-2.82,h.z-Z+2.76)>1.6||Math.abs(h.size-583)>16||
       h.rim.length!==1||preserved(h)||h.detailTier===2||h.coverageTier===2||
       h.authored||h.claimed||h.model||h.profile||h.campusArt||h.part||h.lift||
       h.mappedEntry||h.edited||h.reviewedShell||h.plan||h.owner||h.reserved)continue;
    // Retain the mapped ground shell, its contacts and any existing door spans.
    h.height=4.2;
    h.colour='#746e63';
    h.campusArt={id:'w300077872',detailTier:3,streetEdges:new Set(),drawElevation:stonework,
      roof(b,cap,kit){return keep(X,Z,cap,kit)}};
    return;
  }
}

// Irregular granite courses beneath the timber frame. Keep the district's
// subsurface skirt and leave all doorway spans to its original wall builder.
const granite=['#8c8171','#a19886','#786f65','#918b80','#b2a38e','#857e76'];
function stonework(b,{i,x,z,u,v,l,base,top,quad}){
  if(i===b.entryEdge||b.outlets?.some(o=>o.front?.i===i)||b.physicsDoors?.length||
     b.mappedEntry||l<.65||!(top>base))return false;
  if(b.doors?.some(door=>{
    const t=((door.x-x)*(u-x)+(door.z-z)*(v-z))/(l*l);
    return !Number.isFinite(t)||Math.hypot(x+t*(u-x)-door.x,z+t*(v-z)-door.z)<.35&&t>=0&&t<=1;
  }))return false;
  const ring=b.rim[0];
  const sense=Math.sign(ring.reduce((sum,[a,c],j)=>{
    const [d,e]=ring[(j+1)%ring.length];
    return sum+a*e-c*d;
  },0));
  if(!sense)return false;
  const dx=(u-x)/l,dz=(v-z)/l;
  const at=(t,y,p)=>[x+t*dx+sense*dz*p,y,z+t*dz-sense*dx*p];
  const face=(a,c,d,e,tint)=>sense>0?quad(a,c,d,e,tint):quad(c,a,e,d,tint);
  face(at(0,top,0),at(l,top,0),at(l,base-9,0),at(0,base-9,0),'#504b45');
  const rows=7,step=(top-base)/rows;
  for(let r=0;r<rows;r++){
    const n=Math.max(1,Math.round(l/(1.36-.075*r))+(r%2));
    const joint=(k,y)=>k===0?0:k===n?l:(k+.16*Math.sin(k*81+r*43+y*13+i))/n*l;
    for(let k=0;k<n;k++){
      const lo=base+step*r+.012,hi=lo+step-.026;
      const tone=(i*17+r*31+k*13+Math.floor(3*Math.sin(k+r)))%granite.length;
      const relief=.025+.075*(1-r/rows);
      const a=at(joint(k,1)+.013,hi,relief),c=at(joint(k+1,1)-.013,hi,relief);
      const d=at(joint(k+1,0)-.013,lo,relief+.012),e=at(joint(k,0)+.013,lo,relief+.012);
      face(a,c,d,e,granite[tone]);
    }
  }
  return true;
}

function keep(X,Z,base,{box,quad,tri}){
  const wood='#242328',tile='#424852',ridge='#747984',lime='#ece8da',red='#a13526';
  const roofs=[];
  function block(x,y,z,w,h,d,c){box(X+x,base+y,Z+z,w,h,d,0,c)}
  function tier(x,z,y,w,d,h,rise,veranda=false){
    const e=y+h,a=w/2+1.12,b=d/2+1.12;
    // Recessed timber core, white plaster bands and projecting board shutters.
    block(x,y+h*.5,z,w-.42,h,d-.42,wood);
    for(const s of [-1,1])for(const side of [false,true]){
      const length=side?d:w,edge=(side?w:d)/2;
      const rail=(u,v,out,l,t,p,c)=>{
        const at=s*(edge+out);
        block(x+(side?at:u),y+v,z+(side?u:at),side?p:l,t,side?l:p,c);
      };
      rail(0,h*.26,-.1,length,h*.52,.22,wood);
      rail(0,h-.25,-.1,length,.5,.22,lime);
      const count=Math.max(3,Math.round(length/2.45)),step=length/count;
      for(let k=0;k<count;k++){
        const u=(k+.5)*step-length/2;
        const opening=h*.48-.5;
        rail(u,h*.76-.25,-.1,step-.77,opening,.22,veranda?lime:'#343239');
        // Split timber shutters stand proud of the recessed black board backing.
        for(const offset of [-.27,0,.27])
          rail(u-step/2+offset,h*.76-.25,-.08,.065,opening,.13,'#594838');
        rail(u-step/2,h*.52+.035,.03,.92,.09,.21,wood);
      }
      rail(0,h*.52,.025,length,.12,.13,ridge);
      if(veranda){
        rail(0,.08,.47,length+1.9,.16,1.05,wood);
        for(const level of [.49,1.02])rail(0,level,.9,length+1.9,.09,.1,red);
        for(let k=0;k<=count;k++)rail((k/count-.5)*length,.55,.9,.1,1.1,.1,red);
      }
    }
    const half=Math.max(1.1,a-b*.76);
    const point=(u,v,t)=>[X+x+u,base+e+t,Z+z+v];
    const high=(u,v)=>rise*(1-Math.min(1,Math.max(0,(Math.abs(u)-half)/(a-half),Math.abs(v)/b)));
    for(const s of [-1,1]){
      const l=point(-a,s*b,0),r=point(a,s*b,0),p=point(-half,0,rise),q=point(half,0,rise);
      if(s>0)quad(l,r,q,p,tile);else quad(r,l,p,q,tile);
      const front=point(s*a,b,0),back=point(s*a,-b,0);
      if(s>0)tri(front,back,q,tile);else tri(back,front,p,tile);
      block(x,e-.09,z+s*b,2*a,.18,.16,ridge);
      block(x+s*a,e-.09,z,.16,.18,2*b,ridge);
      block(x+s*half,e+rise+.23,z,.23,.64,.29,ridge);
      // Gabled ends over the main third stage, Inui tower and southeast turret.
      if(y===10.2||y===8.9||y===4.35){
        const reach=a-.22,width=b*.55,peak=rise+.88;
        const inner=y===10.2?half:0;
        const at=(u,v,t)=>point(s*u,v,t);
        const apex=at(reach,0,peak);
        const left=at(reach,-width,.1),right=at(reach,width,.1);
        if(s>0)tri(left,apex,right,wood);else tri(right,apex,left,wood);
        for(const side of [-1,1]){
          const edge=side*width;
          const span=[at(reach+.16,0,peak),at(reach+.16,edge,.1),
            at(inner,edge,.1),at(inner,0,peak)];
          if(s*side>0)span.reverse();
          quad(...span,tile);
          const trim=[at(reach+.17,0,peak),at(reach+.17,edge,.1),
            at(reach+.17,edge,.32),at(reach+.17,0,peak+.22)];
          if(s*side>0)trim.reverse();
          quad(...trim,lime);
        }
        if(inner||s>0)block(x+(inner?s*(reach+inner)/2:0),e+peak+.12,z,
          inner?reach-inner+.62:2*reach+.62,.24,.25,ridge);
        block(x+s*reach,e+peak+.32,z,.18,.48,.18,ridge);
        roofs.push((u,v)=>s*(u-x)>=inner&&s*(u-x)<=reach+.16&&Math.abs(v-z)<=width?
          e+peak-(peak-.1)*Math.abs(v-z)/width:0);
      }
    }
    block(x,e+rise,z,2*half+.25,.29,.34,ridge);
    roofs.push((u,v)=>Math.abs(u-x)<=a&&Math.abs(v-z)<=b?e+high(u-x,v-z):0);
  }
  // Five visible roofs above the stonework, with the concealed level in the tall lower stage.
  tier(-2.6,-1.5,0,19.2,17.2,5.6,2.25);
  tier(-2.6,-1.5,5.55,16,14,4.7,2.1);
  tier(-2.6,-1.5,10.2,13,11,4,2);
  tier(-2.6,-1.5,14.15,10.4,8.6,3.7,1.9);
  tier(-2.6,-1.5,17.8,7.7,6.3,3.65,2.65);
  tier(-5.9,-13,0,9.5,6,5.3,1.7);
  tier(-5.9,-20,0,10,9.6,5.5,1.7);
  tier(-5.9,-20,5.45,8.3,8,3.5,1.6);
  tier(-5.9,-20,8.9,6.3,6,3.3,2);
  tier(9,7,0,7.5,9,4.4,1.6);
  tier(9,7,4.35,6.1,7.6,3.4,1.7);
  tier(15.6,8,0,5.7,7,3.7,1.85,true);
  return {clipped:true,contactBounds:{underside:base-.2,top:base+24.1},
    height:(x,z)=>base+Math.max(...roofs.map(sample=>sample(x-X,z-Z)))};
}
