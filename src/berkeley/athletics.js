// Field paint shares the existing opaque district batches. Cut each strip
// along the same diagonals as terrain to keep lines attached on slopes.
import {pave} from './pavement.js';
import {winding} from './shops.js';

const chalk='#fff5dc',gold='#ffca48',tau=2*Math.PI;
function painter({ground,tri,box},{x,z,angle}){
  const c=Math.cos(angle),s=Math.sin(angle);
  function point(u,v,h){
    const a=x+u*c+v*s,b=z-u*s+v*c;
    return [a,ground(a,b)+h,b];
  }
  function fill(corners,tint,h){
    pave(corners.map(([a,b])=>point(a,b,h)),h,tint,ground,tri);
  }
  function rect(a,b,u,v,tint,h=.047){
    fill([[a,b],[a,v],[u,v],[u,b]],tint,h);
  }
  function line(a,b,u,v,width=.115,tint=chalk){
    const k=width*.5/Math.max(.001,Math.hypot(u-a,v-b)),i=(v-b)*k,j=(a-u)*k;
    fill([[a+i,b+j],[a-i,b-j],[u-i,v-j],[u+i,v+j]],tint,.073);
  }
  function arc(a,b,r,from=0,to=tau,width=.12,tint=chalk,h=.073){
    const n=Math.min(42,Math.ceil(Math.abs(to-from)*(3+r*.56)));
    const xy=(i,d)=>[a+d*Math.cos(from+i*(to-from)/n),b+d*Math.sin(from+i*(to-from)/n)];
    for(let i=0;i<n;i++)fill([xy(i,r),xy(i+1,r),xy(i+1,r-width),xy(i,r-width)],tint,h);
  }
  function piece(u,v,h,width,height,depth,tint,turn=0){
    box(...point(u,v,h),width,height,depth,angle+turn,tint);
  }
  return {fill,rect,line,arc,piece};
}

// The inside outline of an oval contains the actual straightaways and
// bends. Offset its edges, retaining their mitres, up to the outer apron.
function runningTrack({ring,holes},kit){
  if(holes?.length!==1||ring.length>180)return;
  const inner=holes[0],n=inner.length;
  if(n<8||n>160)return;
  const sign=winding(inner);
  let total=0,longest=0,start=0;
  const edges=inner.map(([x,z],i)=>{
    const [a,b]=inner[(i+1)%n],len=Math.hypot(a-x,b-z);
    if(len>longest){longest=len;start=i}
    total+=len;
    return [sign*(b-z)/(len||1),sign*(x-a)/(len||1)];
  });
  if(total<75||total>620)return;
  const outer=inner.map(([x,z],i)=>{
    const [a,b]=edges[i],[u,v]=edges[(i+n-1)%n],k=1/Math.max(.8,1+a*u+b*v);
    const dx=(a+u)*k,dz=(b+v)*k;
    let lo=0,hi=12;
    for(let j=0;j<7;j++){
      const d=(lo+hi)/2;
      if(kit.inside(x+d*dx,z+d*dz,ring))lo=d;else hi=d;
    }
    return {x,z,dx,dz,reach:lo};
  });
  const width=outer.map(p=>p.reach).sort((a,b)=>a-b)[Math.floor(n*.38)];
  if(width<1.5)return;
  const lanes=Math.min(9,Math.max(2,Math.round(width/1.22)));
  const {fill,line}=painter(kit,{x:0,z:0,angle:0});
  function pt(i,d){
    const {x,z,dx,dz,reach}=outer[i%n],s=Math.min(d,reach);
    return [x+s*dx,z+s*dz];
  }
  for(let i=0;i<n;i++){
    const band=(a,b,color,h)=>fill([pt(i,a),pt(i,b),pt(i+1,b),pt(i+1,a)],color,h);
    band(0,12,'#b65442',.036);
    for(let j=0;j<=lanes;j++){
      const d=width*j/lanes;
      band(Math.max(0,d-.055),d+.055,chalk,.059);
    }
  }
  const [x,z]=pt(start,0),[u,v]=pt(start+1,0),[a,b]=pt(start,width);
  for(let j=0;j<lanes;j++){
    const t=j/lanes,k=Math.min(.85,(1.5+2.35*j)/longest);
    const i=x+(u-x)*k+(a-x)*t,l=z+(v-z)*k+(b-z)*t;
    line(i,l,i+(a-x)/lanes,l+(b-z)/lanes,.18,j%2?gold:chalk);
  }
}

function court({rect,line,arc,piece},w,d,sport){
  const hoops=sport==='basketball',volley=sport==='volleyball';
  rect(-w,-d,w,d,hoops?'#b3765f':'#559468');
  const u=w-.29,v=d-.26;
  rect(-u,-v,u,v,hoops?'#457f91':'#508fa3',.057);
  if(hoops){arc(0,0,Math.min(v*.32,1.8));line(0,-v,0,v)}
  for(const sign of [-1,1]){
    const x=sign*u,z=sign*v;
    line(x,-v,x,v);line(-u,z,u,z);
    if(hoops){
      const key=Math.min(2.4,v*.4),end=x-sign*Math.min(u*.43,5.8);
      rect(x,-key,end,key,'#bb6249',.064);
      line(x,sign*key,end,sign*key);
      line(x,-sign*key,end,-sign*key);
      line(end,-key,end,key);arc(end,0,key*.75);
      const r=Math.min(6.65,v*.88,u*.62),cx=x-sign*Math.min(1.45,u*.15);
      const a=sign>0?Math.PI/2:-Math.PI/2;
      arc(cx,0,r,a,a+Math.PI);
      for(const side of [-1,1])line(cx,r*side,x,r*side);
      piece(x,0,1.72,.16,3.45,.16,'#354355');
      piece((x+cx)*.5,0,3.31,Math.abs(x-cx),.12,.12,'#475464');
      piece(cx+sign*.28,0,3.47,.11,1.06,1.78,chalk);
      piece(cx+sign*.2,0,3.38,.06,.52,.78,'#b74733');
      for(let i=0;i<10;i++){
        const t=tau*i/10;
        piece(cx+.24*Math.cos(t),.24*Math.sin(t),3.1,.057,.06,.164,'#fc6233',-t);
      }
    }else{
      const k=volley?1:.75;
      if(!volley)line(-u,z*k,u,z*k);
      line(x*(volley?.33:.54),-v*k,x*(volley?.33:.54),v*k);
    }
  }
  if(hoops)return;
  if(!volley)line(-u*.54,0,u*.54,0);
  const h=volley?2.42:1.03;
  for(const sign of [-1,1])piece(0,sign*v,h/2,.1,h,.1,'#243852');
  for(let j=0;j<=8;j++)piece(0,0,h-j*.104,.038,j===0?.065:.024,v*2,j===0?chalk:'#2e4354');
  const bars=Math.ceil(v*8);
  for(let j=1;j<bars;j++)piece(0,v*(2*j/bars-1),h-.417,.025,.835,.025,'#2e4354');
}

function stadium({rect,line,arc,piece},w,d,football){
  const u=w-.3,v=d-.3;
  for(let i=0;i<12;i++){
    const end=football&&(i===0||i===11);
    rect(w*(i/6-1),-d,w*((i+1)/6-1),d,end?'#3b6383':i%2?'#6d9e58':'#76aa60');
  }
  for(const sign of [-1,1]){
    const a=sign*u,b=sign*v;
    line(a,-v,a,v,.19);line(-u,b,u,b,.19);
    if(football){
      piece(a,0,1.58,.22,3.16,.22,gold);
      piece(a,0,3.16,.16,.16,5.82,gold);
      for(const j of [-2.84,2.84])piece(a,j,5.42,.14,4.64,.14,gold);
      piece(a,0,1,.42,2,.42,'#335177');
      for(let i=1;i<=10;i++){
        const x=sign*w*i/12;
        line(x,-v,x,v,i===10?.29:.15);
        for(const j of [-1,1])line(x+sign*.23,v*.36*j,x+sign*.23,(v*.36+.65)*j,.15);
      }
    }else{
      const post=Math.min(3.6,d*.27);
      for(const j of [-post,post])piece(a,j,1.27,.16,2.44,.16,chalk);
      piece(a,0,2.49,.18,.16,post*2+.16,chalk);
      for(const span of [.31,.65]){
        const width=v*span,x=a-sign*u*span*.46;
        for(const j of [-width,width])line(a,j,x,j);
        line(x,-width,x,width);
      }
    }
  }
  if(!football)arc(0,0,Math.min(w*.17,d*.3));
  line(0,-v,0,v,.2);
}

// A diamond uses the long axis of the clear part of the mapped outfield.
function diamond({rect,line,arc,fill,piece},w,d){
  const start=-w*.86,r=Math.min(d*.98,w*.82),leg=r*.48;
  for(let i=0;i<8;i++)rect(-w,-d+i*d/4,w,-d+(i+1)*d/4,i%2?'#6d9e58':'#76aa60');
  arc(start,0,r*1.18,-Math.PI/4,Math.PI/4,r*1.18,'#c38963',.055);
  const corners=[[start,0],[start+leg,leg],[start+2*leg,0],[start+leg,-leg]];
  fill(corners.map(([u,v])=>[start+leg+(u-start-leg)*.78,v*.78]),'#76aa60',.061);
  arc(start+leg,0,r*.091,0,tau,r*.091,'#c38963',.064);
  for(const [u,v] of corners)piece(u,v,.093,.68,.077,.68,chalk,Math.PI/4);
  for(const side of [-1,1]){
    line(start,0,start+r,side*r,.17);
    piece(start+r,side*r,2.4,.14,4.8,.14,gold);
  }
}

// 400 Gilman St. Only the two northern rectangles are synthetic.
// https://berkeleyca.gov/community-recreation/parks-recreation/facilities/sports-fields-and-courts
// IFAB Law 1 markings. Light positions and net supports are inferred.
function gilman({rect,line,arc,piece},w,d){
  const u=Math.min(52.5,w-1.9),v=Math.min(34,d-1.1);
  rect(-w,-d,w,d,'#388063');
  line(0,-v,0,v);
  arc(0,0,9.15);
  arc(0,0,.16,0,tau,.16);
  const theta=Math.acos(5.5/9.15);
  for(const s of [-1,1]){
    const a=s*u,mid=s>0?Math.PI:0;
    line(a,-v,a,v);
    line(-u,s*v,u,s*v);
    for(const depth of [5.5,16.5]){
      const b=depth+3.66,x=a-s*depth;
      for(const j of [-1,1])line(a,b*j,x,b*j);
      line(x,-b,x,b);
    }
    arc(a-s*11,0,.16,0,tau,.16);
    arc(a-s*11,0,9.15,mid-theta,mid+theta);
    const back=a+s*1.6,net='#c5d9d0';
    for(const j of [-1,1]){
      const t=Math.atan2(-j,-s);
      arc(a,j*v,1,t-Math.PI/4,t+Math.PI/4);
      piece(a,j*3.72,1.27,.12,2.44,.12,chalk);
      piece(back,j*3.72,1.27,.072,2.44,.072,chalk);
      piece(a+s*.8,j*3.72,2.55,1.68,.09,.09,chalk);
      for(let i=1;i<5;i++)piece(a+s*i*.32,j*3.72,1.27,.024,2.44,.024,net);
      for(let i=0;i<8;i++)piece(a+s*.8,j*3.72,.09+i*.3,1.6,.024,.024,net);
      const x=s*u*.68,z=j*(v+.88);
      piece(x,z,8,.23,16,.23,'#72848e');
      piece(x,z,15.8,3,.16,.24,'#45596b');
      for(const k of [-1,0,1]){
        piece(x+.95*k,z,16.2,.84,.62,.35,'#425564');
        piece(x+.95*k,z-j*.19,16.2,.74,.49,.07,'#ebe8cd');
      }
    }
    piece(a,0,2.55,.12,.12,7.56,chalk);
    for(let i=-11;i<=11;i++){
      piece(back,i*.31,1.29,.025,2.45,.025,net);
      piece(a+s*.8,i*.31,2.5,1.6,.025,.025,net);
    }
    for(let i=0;i<=8;i++)piece(back,0,.09+i*.3,.025,.025,7.44,net);
    for(let i=1;i<5;i++)piece(a+s*i*.32,0,2.5,.025,.025,7.44,net);
  }
}

export function athletics(site,kit,fit){
  if(site.kind==='track')return runningTrack(site,kit);
  const {x,z,angle}=fit,sport=site.sport;
  const w=Math.min(95,fit.w),d=Math.min(65,fit.d);
  const paint=painter(kit,fit);
  if(kit.frame&&w>45&&d>27&&(!sport||sport==='soccer')){
    const [lat,lon]=kit.frame.coords(x,z);
    if(Math.hypot((lat-37.876192)*111200,(lon+122.307945)*87900)<18||
       Math.hypot((lat-37.87719)*111200,(lon+122.30832)*87900)<18)
      return gilman(paint,w,d);
  }
  if(/baseball|softball/.test(sport))return diamond(paint,w,d);
  if(/tennis|basketball|volleyball/.test(sport)||(!sport&&w<19)){
    // Some multi-court pitches have a single outline. Fit the long axis
    // across the bank of courts only where that leaves room for two.
    const half=sport==='basketball'?14:sport==='volleyball'?9:12;
    if(d>=half*.9&&w>=half*1.36){
      const count=Math.min(4,Math.round(w/(half*.56)));
      for(let i=0;i<count;i++){
        const offset=w*((2*i+1)/count-1);
        const local={x:x+Math.cos(angle)*offset,z:z-Math.sin(angle)*offset,angle:angle+Math.PI/2};
        court(painter(kit,local),Math.min(d,half),Math.min(w/count,half*.54),sport);
      }
    }else court(paint,Math.min(w,half),Math.min(d,half*.54),sport);
    return;
  }
  if(!sport||sport==='soccer'||sport==='american_football'){
    stadium(paint,Math.min(60,w),Math.min(d,38),sport==='american_football');
  }else paint.rect(-w,-d,w,d,'#76aa60');
}
