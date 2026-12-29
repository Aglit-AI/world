// Ninth Street east of Washington. Measured in street axes, metres.
// OSM contributors via OpenFreeMap 14/2627/6331 and USGS coastal survey 1406.
// Original trim and bay profiles from the public streetscape views at
// https://www.old-oakland.com/ and https://www.bdearch.com/old-oakland
// https://www.old-oakland.com/visit and https://localwiki.org/oakland/Victorian_Row
// Dimensions between surveyed returns are estimates. No photo textures.
import {preserved} from './handmade.js';
const ivory='#f2e4cd',shade='#ad9279',iron='#343638',glass='#30404b',warm='#86604c';
const c=.895,s=.446;
export function oldOakland(data,frame,key){
  const [x,z]=frame.position(37.801201,-122.274165);
  const at=(a,b)=>[x+c*a-s*b,z+s*a+c*b];
  const rows=[
    // Both Ninth Street front corners, height above the pavement, palette.
    [-30.4,8.6,-11.8,14.1,'#a45742','brick'],
    [8.6,31.4,-12.1,15.55,'#e0d2b9','cream'],
    [-27.3,-3.4,11.6,14.25,'#a4513b','corner']
  ];
  let count=0;
  for(const part of data.cells.values())for(const h of part.houses){
    if(preserved(h)||h.campusArt||h.model||h.authored||h.part||h.lift||h.rim.length!==1||
       Math.hypot(h.x-x,h.z-z)>52)continue;
    const r=h.rim[0];
    for(const [left,right,b,height,colour,style] of rows){
      const [a,d]=at(left,b),[u,v]=at(right,b);
      const edge=r.findIndex(([px,pz],j)=>{
        const [qx,qz]=r[(j+1)%r.length];
        return Math.min(Math.hypot(px-a,pz-d)+Math.hypot(qx-u,qz-v),
          Math.hypot(px-u,pz-v)+Math.hypot(qx-a,qz-d))<2.2;
      });
      if(edge<0)continue;
      Object.assign(h,{colour,height,levels:3,shape:'flat',unknown:false,pitched:false,
        tile:'#71675e',tiered:true,anchor:{x:(a+u)/2,z:(d+v)/2},campusArt:{edge,style,wall:front}});
      count++;break;
    }
  }
  if(!count)return;
  // Survey canopy clusters over the walk. Retain individually mapped trees.
  const mapped=[];
  for(const p of data.cells.values())p.trees=p.trees.filter(tree=>{
    const dx=tree[0]-x,dz=tree[1]-z,a=dx*c+dz*s,b=dz*c-dx*s;
    if(a< -29||a>32||Math.abs(b)>11)return true;
    if(tree[2]==='mapped')mapped.push(tree);
    return tree[2]!=='street';
  });
  for(const side of [-1,1]){
    for(const a of side<0?[-22,-7,4,19,31]:[-20,-8,4,20,31]){
      const [u,v]=at(a,side*6.1);
      if(!mapped.some(([p,q])=>Math.hypot(p-u,q-v)<3.6))
        data.cells.get(key(u,v))?.trees.push([u,v,'street','tree_round_a']);
    }
    for(let a=-26;a<32;a+=4){
      const [u,v]=at(a,side*8);
      data.cells.get(key(u,v))?.sites.push({kind:'monument',x:u,z:v,side,draw:walk,
        lamp:a===-26||a===-2||a===26});
    }
  }
}

function front(b,{i,x,z,u,v,l,base,wall,box,quad,tri}){
  const {edge,style}=b.campusArt;
  const nx=(v-z)/l,nz=(x-u)/l,yaw=Math.atan2(nx,nz);
  const p=(a,h,d)=>[u+nz*a+nx*d,base+h,v-nx*a+nz*d];
  const bar=(a,h,d,w,t,r,col)=>box(...p(a,h,d),w,t,r,yaw,col);
  const panel=(a,h,d,w,t,col)=>quad(p(a-w/2,h,d),p(a+w/2,h,d),p(a+w/2,h+t,d),p(a-w/2,h+t,d),col);
  const high=wall-base,mid=l/2,corner=style==='corner',cream=style==='cream';
  const trim=corner?'#d1aa80':ivory;
  if(l<3)return;
  bar(mid,high-.22,.19,l+.42,.34,.66,trim);
  bar(mid,high-.52,.13,l+.22,.17,.45,shade);
  const main=i===edge,turn=!main&&nx*c+nz*s<-.94&&!cream;
  if(!main&&!turn){
    if(l>7)for(let a=1.9;a<l-1;a+=3.8)for(const h of [5.5,9.6])panel(a,h,.06,1.3,2.55,glass);
    return;
  }
  const bays=main?(corner?6:cream?5:9):Math.round(l/4.3);
  const pitch=l/bays,upper=high-4.35;
  for(const h of [4.81,upper-.48,high-.82]){
    bar(mid,h,.17,l+.25,.24,.48,trim);
    bar(mid,h-.17,.11,l,.085,.35,shade);
  }
  function sash(a,h,d,w,t){
    panel(a,h,d,w,t,iron);
    panel(a,h+.1,d+.021,w-.19,t-.2,glass);
    panel(a,h+t*.49,d+.032,w-.19,t*.47,'#485662');
    panel(a,h+t*.48,d+.045,w,.066,iron);
    bar(a,h-.04,d,w+.24,.13,.24,trim);
  }
  function hood(a,h,w,d){
    const pt=(k,r)=>p(a+Math.cos(k*Math.PI/6)*r,h+Math.sin(k*Math.PI/6)*r*.48,d);
    for(let k=0;k<6;k++){
      tri(p(a,h,d),pt(k,w/2),pt(k+1,w/2),iron);
      quad(pt(k,w/2),pt(k,w/2+.18),pt(k+1,w/2+.18),pt(k+1,w/2),trim);
    }
    bar(a,h+w*.26,d,.21,.29,.21,trim);
  }
  for(let j=0;j<=bays;j++){
    const left=j*pitch,a=left+pitch/2;
    bar(left,2.36,.21,.29,4.83,.51,trim);
    bar(left,.38,.25,.55,.82,.58,corner?iron:shade);
    bar(left,4.44,.29,.59,.37,.65,trim);
    bar(left,high-.77,.25,.29,.84,.61,trim);
    if(j===bays)break;
    const door=j%3===1||j===0;
    panel(a,.07,.075,pitch-.24,4.49,iron);
    for(const side of [-1,1]){
      const m=a+side*pitch*.224;
      panel(m,.58,.11,pitch*.41,2.92,side===1?glass:'#526069');
      panel(m,3.65,.11,pitch*.41,.65,warm);
    }
    if(door){
      panel(a,.04,.15,1.43,3.57,iron);
      panel(a,.57,.18,1.23,2.76,'#25323b');
      bar(a+.5,1.21,.23,.052,.61,.11,'#cb9d61');
      const [px,,pz]=p(a,0,0);
      b.doors.push({x:px,z:pz,primary:main&&j===1,normal:yaw,length:1.43});
    }
    const oriel=main&&!corner&&(cream||j%3===1);
    const d=oriel?.91:.16;
    if(oriel){
      const w=pitch*.76;
      bar(a,7.04,.43,w,4.04,.85,ivory);
      bar(a,5.05,.45,w+.35,.28,1.15,trim);
      bar(a,8.99,.46,w+.26,.22,1.09,trim);
      for(const side of [-1,1]){
        bar(a+side*(w/2+.01),6.98,.47,.046,2.95,.56,glass);
        bar(a+side*w*.36,4.78,.49,.28,.49,.81,shade);
      }
    }
    const pair=oriel||j%3===0||cream;
    for(const delta of pair?[-.71,.71]:[0]){
      const w=pair?1.08:1.45;
      sash(a+delta,5.48,d,w,3.02);
      const out=cream?d:.17;
      if(cream)bar(a,upper+1.17,.43,pitch*.76,3.45,.84,ivory);
      sash(a+delta,upper,out,w,2.46);
      hood(a+delta,upper+2.46,w,out+.07);
    }
    if(main&&j===Math.floor(bays/2)){
      const apex=high+1.02;
      tri(p(left,high,.38),p(left+pitch,high,.38),p(a,apex,.38),trim);
      bar(a,high-.12,.34,pitch,.19,.39,ivory);
    }
  }
}

function walk({x,z,side,lamp},ground,{quad,box}){
  const p=(a,b,h)=>{
    const u=x+c*a-s*b,v=z+s*a+c*b;
    return [u,ground(u,v)+h,v];
  };
  // Small ground-following paving panels leave the road and crossings open.
  for(let j=0;j<4;j++){
    const d=j*1.5-3;
    for(let k=0;k<4;k++){
      const a=k-2;
      quad(p(a,d,.105),p(a,d+1.5,.105),p(a+1,d+1.5,.105),p(a+1,d,.105),
        ['#a96851','#a46551','#9f604d'][(j+2*k)%3]);
    }
  }
  const yaw=-Math.atan2(s,c);
  box(...p(0,-side*2.93,.12),4,.12,.16,yaw,'#c4b9aa');
  if(!lamp)return;
  const [u,y,v]=p(0,-side*2.26,.09);
  const post=(h,w,t,col)=>box(u,y+h,v,w,t,w,yaw,col);
  post(.36,.35,.72,iron);post(2.26,.118,3.38,iron);
  post(3.88,.45,.16,iron);post(4.18,.38,.5,'#fff2cf');post(4.47,.41,.1,iron);
}
