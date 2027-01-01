// Visual candidates for the two approaches. Only the existing survey can
// supply an identification for the Journal. Keep the esplanade rows separate.
// https://news.berkeley.edu/2014/09/02/a-splendid-esplanade-major-overhaul-beneath-campanile/
import * as T from 'three';
import {plantSculpt} from '../../../wildlife/plantSculpt.js';
import {seasonMonth} from './calendar.js';

const trees=new Map([
  ['-11,-11',['Thuja plicata','Cupressaceae']],
  ['-11,23',['Thuja plicata','Cupressaceae']],
  ['-40,-27',['Magnolia grandiflora','Magnoliaceae']],
  ['-32,-10',['Aesculus × carnea','Sapindaceae']],
  ['-38,4',['Aesculus × carnea','Sapindaceae']],
  ['-31,28',['Aesculus × carnea','Sapindaceae']],
  ['4,35',['Sequoia sempervirens','Cupressaceae']],
  ['-119,234',['Magnolia grandiflora','Magnoliaceae']],
  ['-109,258',['Magnolia grandiflora','Magnoliaceae']],
  ['-117,223',['Magnolia grandiflora','Magnoliaceae']]
]);

// Profiles use metres. Terminal flowering sprays stay attached to the
// branching wood. The seasonal groups only change the visible draw range.
const beds=new Map([
  ['Rosa × hybrida',[.91,.52,0x426b39,0xfffaf0,4,11]],
  ['Camellia japonica',[1.36,.74,0x234e34,0xef8eaa,12,4]],
  ['Cistus ladanifer',[1.12,.73,0x65763d,0xfffbee,3,6]],
  ['Bougainvillea spectabilis',[1.65,1.05,0x426e39,0xce2871,5,11]],
  ['Trachelospermum jasminoides',[.32,.6,0x2e5734,0xfffae9,5,8]]
]);
const nearTower=(x,z)=>x>=-18&&x<=21&&z>=-14&&z<=25;
const westSproul=(x,z)=>x>=-181&&x<=-154&&z>=249&&z<=290;
export function approachPlanting(city,kit,ground,soil,fits){
  const batches=new Map(),color=new T.Color();
  function face(a,b,c,tint,season='all'){
    const key=(a[0]<-90?'sproul':'tower')+season;
    if(!batches.has(key))batches.set(key,{p:[],rgb:[],season});
    const {p,rgb}=batches.get(key);
    p.push(...a,...b,...c);
    color.setHex(tint);
    for(let i=0;i<3;i++)rgb.push(color.r,color.g,color.b);
  }
  const move=([x,y,z],a,r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
  function shoot(p,q,a,w){
    const l=move(p,a+1.57,w,0),r=move(p,a-1.57,w,0);
    const tip=move(q,a+1.57,w*.42,0);
    face(l,r,q,0x775339);face(l,q,tip,0x67432c);
    face(move(p,a,w,0),move(p,a,-w,0),q,0x68432b);
  }
  function blade(p,a,l,w,h,tint,season){
    const mid=move(p,a,l*.48,h*.62),tip=move(p,a,l,h);
    for(const side of [-1,1]){
      const edge=move(mid,a+side*1.57,w,-w*.28);
      face(p,edge,mid,tint,season);face(mid,edge,tip,tint,season);
    }
  }
  function shrub(id,x,z,phase){
    const [h,r,leaf,petal]=beds.get(id);
    if(!soil(x,z,r+.1)||!fits(x,z,r+.12))return;
    const rose=id==='Rosa × hybrida',vine=id==='Bougainvillea spectabilis';
    const jasmine=id==='Trachelospermum jasminoides',rock=id==='Cistus ladanifer';
    const root=[x,ground(x,z)-.04,z];
    for(let i=0;i<15;i++){
      const a=phase+i*2.4,u=(i+.5)/15;
      const fork=move(root,a-.34,r*u*.45,h*(vine?.65:.34)*(1-.44*u));
      const end=move(root,a,r*u*.76,h*(1-(jasmine?.25:.48)*u));
      shoot(root,fork,a,.014);shoot(fork,end,a,.008);
      for(let j=0;j<8;j++){
        const t=(j+1)/9,p=fork.map((v,k)=>v+(end[k]-v)*t);
        const dir=a+(j%2?1:-1)*1.2;
        const tip=move(p,dir,.078,.045);
        shoot(p,tip,dir,.004);
        for(let k=-1;k<=1;k++){
          const angle=dir+k*1.26;
          if(rose){
            for(let n=-1;n<=1;n++)blade(tip,angle+n*.64,.062,.018,.026,leaf,'roseLeaf');
          }else blade(tip,angle,rock?.103:.118,rock?.014:.044,.035+.028*k,leaf);
        }
      }
      if(i%3===1)continue;
      const petals=vine?3:rock||jasmine?5:16;
      for(let j=0;j<petals;j++){
        const b=a+j*2.4,size=jasmine?.022:vine?.066:.048;
        const scale=1-.54*j/petals;
        blade(end,vine?a+j*2.094:b,size*scale,size*.53,size*(.44+j/petals),petal,id);
        if(rock)blade(end,b,.018,.008,.013,0x662539,id);
      }
    }
    kit.lowPlant?.(x,root[1],z,'Shrub','shrub',0,0);
  }
  // West lawn. Sweep rings perpendicular to each segment, with a shared
  // frame at bends so the bark stays closed all the way to the branch tips.
  function bough(path,sides){
    let last,side=new T.Vector3(1,0,0);
    const pts=path.map(([p])=>new T.Vector3(...p));
    for(let i=0;i<pts.length;i++){
      const axis=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(i-1,0)]).normalize();
      if(Math.abs(side.dot(axis))>.98)side.set(0,0,1);
      const normal=new T.Vector3().crossVectors(axis,side).normalize();
      side.crossVectors(normal,axis).normalize();
      const ring=[];
      for(let j=0;j<sides;j++){
        const a=j*2*Math.PI/sides,r=path[i][1]*(1+.064*Math.sin(5*a+.31*i));
        ring.push(pts[i].clone().addScaledVector(side,r*Math.cos(a)).addScaledVector(normal,r*Math.sin(a)).toArray());
      }
      if(last)for(let j=0;j<sides;j++){
        const k=(j+1)%sides,tint=[0x796052,0x71594a,0x856d59,0x685348,0x806556][j%5];
        face(last[j],last[k],ring[j],tint);face(last[k],ring[k],ring[j],tint);
      }
      if(i===path.length-1)for(let j=0;j<sides;j++)
        face(ring[j],ring[(j+1)%sides],path[i][0],0x705647);
      last=ring;
    }
  }
  function lawnTree(x,y,z,h,r,yaw,magnolia){
    const R=Math.min(r*.94,h*.57),w=Math.min(.39,.038*h);
    const axis=t=>move([x,y,z],yaw+.72*Math.sin(7*t),R*.075*t,h*t);
    const spine=[[axis(-.04),1.65*w],[axis(.035),1.18*w],[axis(.16),w]];
    let seed=Math.abs(137*x+923*z);
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    for(let i=0;i<6;i++){
      const a=yaw+i*1.047;
      bough([[axis(.095),w*.55],[move(axis(.028),a,w*.96,0),w*.42],
        [move(axis(-.012),a,w*(1.7+.34*Math.sin(i*4)),0),w*.09]],6);
    }
    const count=magnolia?19:10;
    for(let i=0;i<count;i++){
      const u=i/(count-1),t=.275+.51*u,a=yaw+2.39996*i+.23*rand();
      const base=axis(t),width=w*(.91-.69*u);
      spine.push([base,width]);
      const span=R*(.66+.15*Math.sin(4*u)-.34*u*u)*(.88+.12*rand());
      const rise=h*(magnolia?.16:.32)*(1-.65*u);
      const joint=move(base,a-.17,span*.31,rise*.35);
      const elbow=move(joint,a+.11,span*.27,rise*.26);
      bough([[base,width*.69],[joint,width*.51],[elbow,width*.33]],8);
      for(let j=-2;j<=2;j++){
        const dir=a+j*.46+.19*rand(),start=j%2?joint:elbow;
        const mid=move(start,dir,span*(.18+.15*rand()),rise*(.12+.23*rand()));
        const tip=move(mid,dir-.22,span*.18,h*(.046+.07*rand())*(1-.44*u));
        bough([[start,width*.29],[mid,width*.16],[tip,.012]],5);
        for(let n=0;n<5;n++){
          const d=dir+n*2.4,origin=n<2?mid:tip;
          const p=move(origin,d,R*(.043+.08*rand()),h*(.018+.047*rand()));
          bough([[origin,.014],[p,.002]],3);
          if(magnolia){
            for(let k=0;k<9;k++){
              const b=d+k*2.4,l=R*(.061+.065*rand());
              blade(p,b,l,l*.29,l*(rand()-.36),[0x346542,0x42764a,0x5d894c,0x29593a][k%4],'all');
            }
            if(n===3&&j===0)for(let k=0;k<7;k++)blade(p,k*.898,.105,.047,.11,0xfff6d4,'magnolia');
            continue;
          }
          for(let k=-2;k<=2;k++)
            blade(p,d+.55*k,r*(.16-.018*Math.abs(k)),.034*r,h*(.028+.022*n),
              n%2?0x4e803a:0x649843,'chestnut');
          if(n===4&&j%2===0)for(let m=0;m<9;m++){
            const q=move(p,d,0,m*.029);
            blade(q,m*2.4,.09-m*.008,.026,.05,m%2?0xec8c92:0xb94460,'panicle');
          }
        }
      }
    }
    spine.push([axis(.868),.004]);
    bough(spine,14);
  }
  // Palmate compounds emerge at the tips. Upright pink panicles sit
  // above the outer leaf fans, never scattered over the trunk.
  function chestnut(x,y,z,h,r,yaw){
    const root=[x,y,z],fork=[x,y+.32*h,z];
    shoot(root,fork,yaw,.038*h);
    for(let i=0;i<12;i++){
      const a=yaw+2.4*i,t=i/12;
      const elbow=move(fork,a,r*.36,h*(.13+.34*t));
      shoot(fork,elbow,a,.024*h);
      for(let j=-2;j<=2;j++){
        const dir=a+j*.34;
        const tip=move(elbow,dir,r*(.36-.14*t),h*(.15+.045*Math.cos(j*2+i)));
        shoot(elbow,tip,dir,.008*h);
        for(let n=0;n<5;n++){
          const d=dir+n*2.4,p=move(tip,d,.08*r,.046*h);
          shoot(tip,p,d,.003*h);
          for(let k=-2;k<=2;k++)
            blade(p,d+.55*k,r*(.16-.018*Math.abs(k)),.034*r,h*(.028+.022*n),
              n%2?0x4e803a:0x649843,'chestnut');
          if(n===4&&j%2===0)for(let m=0;m<9;m++){
            const q=move(p,d,0,m*.029);
            blade(q,m*2.4,.09-m*.008,.026,.05,m%2?0xec8c92:0xb94460,'panicle');
          }
        }
      }
    }
  }
  function tree(x,z,height,reach,yaw){
    const candidate=trees.get(x+','+z);
    if(!candidate)return false;
    const [name,family]=candidate;
    if((x===-40&&z===-27)||(x===-32&&z===-10)||(x===-38&&z===4)){
      const y=ground(x,z)-.06;
      lawnTree(x,y,z,Math.min(height,reach*2.25),reach,yaw,family==='Magnoliaceae');
      kit.trunk?.(x,y,z,.038*height,height*.32,'Broadleaf tree','tree');
      return true;
    }
    if(family==='Sapindaceae'){
      const y=ground(x,z)-.06;
      chestnut(x,y,z,height,reach,yaw);
      kit.trunk?.(x,y,z,.038*height,height*.32,'Broadleaf tree','tree');
      return true;
    }
    const raw=[];
    let top=0,r=0;
    plantSculpt([null,name,null,null,'plant',null,family,null,null,{form:'tree'}],(a,b,c,tint)=>{
      for(const p of [a,b,c]){
        top=Math.max(top,p[1]);r=Math.max(r,Math.hypot(p[0],p[2]));
      }
      raw.push([a,b,c,tint]);
    },true);
    if(!top||!r)return false;
    const rise=height/top,width=Math.min(rise,reach/r),y=ground(x,z)-.06;
    const co=Math.cos(yaw)*width,si=Math.sin(yaw)*width;
    const at=([u,v,w])=>[x+co*u-si*w,y+rise*v,z+si*u+co*w];
    for(const [p,q,s,tint] of raw){
      const flower=family==='Magnoliaceae'&&(tint>>16)>200&&(tint&255)>140;
      face(at(p),at(q),at(s),tint,flower?'magnolia':'all');
    }
    kit.trunk?.(x,y,z,Math.max(.2,Math.min(.54,.03*height)),height*.35,
      family==='Cupressaceae'?'Conifer':'Broadleaf tree',family==='Cupressaceae'?'pine':'tree');
    return true;
  }
  function finish(){
    // Coordinates are planting runs, not surveyed specimen IDs. Leave
    // the paths, stairs, surveyed clearances and plaza paving untouched.
    const runs=[
      ['Rosa × hybrida',-6,8.9,5,6,9],
      ['Camellia japonica',4.8,10.8,10.5,17.4,5],
      ['Trachelospermum jasminoides',10.7,4.8,16.5,10.6,6],
      ['Bougainvillea spectabilis',-169,251,-164,262,5],
      ['Cistus ladanifer',-179,282,-162,288,8]
    ];
    for(const [id,x,z,u,v,n] of runs)for(let j=0;j<n;j++){
      const t=j/(n-1);
      shrub(id,x+(u-x)*t,z+(v-z)*t,j*2.4);
    }
    const windows=new Map([['chestnut',[3,11]],['panicle',[4,5]],['magnolia',[5,9]],['roseLeaf',[3,12]]]);
    for(const [id,profile] of beds)windows.set(id,profile.slice(4));
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    for(const {p,rgb,season} of batches.values()){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      geo.computeVertexNormals();
      const mesh=new T.Mesh(geo,mat);
      mesh.receiveShadow=true;
      if(windows.has(season)){
        const [first,last]=windows.get(season),count=p.length/3;
        mesh.onBeforeRender=()=>{
          const visible=first<=last?seasonMonth>=first&&seasonMonth<=last:seasonMonth>=first||seasonMonth<=last;
          geo.setDrawRange(0,visible?count:0);
        };
      }
      city.add(mesh);
    }
  }
  return {tree,finish,reserved:(x,z)=>nearTower(x,z)||westSproul(x,z)};
}
