// Stanford Oval and the southern Palm Drive approach.
// OpenFreeMap 20261227 14/2631/6352: paths 247724980, 307755170,
// 310118640 and 89637170, planting 195286963 and 14251234652.
// https://www.hoover.org/sites/default/files/research/images/050704-006.jpg
// https://trees.stanford.edu/ENCYC/PHOca.htm
// The changing display follows the red S planting. Crown stations estimated
// from Esri World Imagery. Local positive depth points toward Memorial Court.
import {round} from '../../../../../mechanics/climb/solids.js';

const turn=.261,c=Math.cos(turn),s=Math.sin(turn);
const prefix='stanford-oval/';
export function stanfordOval(data,frame,pave){
  const [x,z]=frame.position(37.429851,-122.169474);
  const point=(a,d)=>[x+a*c-d*s,z+a*s+d*c];
  const tile=(u,v)=>data.cells.get(Math.floor(u/128)+','+Math.floor(v/128));
  const path=(id,ring)=>pave(data,point,ring,prefix+id);
  // Leave both service lanes and the Jane Stanford Way crossing to roads.
  for(const k of [-1,1]){
    const strip=(d,e,a,b)=>path('walk/'+k+'/'+d,
      [[k*a-1.38,d],[k*a+1.38,d],[k*b+1.38,e],[k*b-1.38,e]]);
    strip(-127,-10.6,k<0?12.6:13.2,k<0?12.2:12.9);
    strip(11.5,85.2,12.6,k<0?13:12.5);
    path('fork/'+k,[[k*12,-129],[k*14.2,-128],[k*16.6,-132.3],
      [k*3.9,-145.8],[0,-147.3],[0,-144.8],[k*3.2,-143.1],[k*13.8,-132]]);
  }
  path('court-apron',[[-11.6,104.7],[12.3,104.7],[12,112.5],[6.1,115.2],
    [5.9,131.8],[-5.5,131.8],[-5.5,115.2],[-11.6,112.5]]);
  path('court-landing',[[-5.4,136.7],[6.1,136.7],[6.1,144.4],[-5.4,144.4]]);
  // Retain surveyed trees and exclude only synthetic infill from the
  // open axis and the two narrow palm verges. Avoid crowding mapped stems.
  const known=[];
  for(const part of data.cells.values()){
    if(!part.trees?.length)continue;
    part.trees=part.trees.filter(([u,v,kind])=>{
      const a=(u-x)*c+(v-z)*s,d=(v-z)*c-(u-x)*s;
      if(kind==='mapped'){
        if(Math.abs(a)<18&&d< -160)known.push([a,d]);
        return true;
      }
      if(d< -170&&d> -475&&Math.abs(a)<12)return false;
      return !(d>=-131&&d<=84&&Math.abs(a)<(d< -111?12:19));
    });
  }
  const rows=[
    [-9.1,[173,197,219,236,248,262,274,287,299,325,338,351,363,377,389,402,415,428,440,453,466]],
    [8.8,[206,219,232,245,258,271,283,296,324,334,347,360,374,385,398,411,423,436,448,461]]
  ];
  for(const [a,stations] of rows)for(const station of stations){
    if(known.some(([u,v])=>(u-a)**2+(v+station)**2<16))continue;
    const [u,v]=point(a,-station);
    const part=tile(u,v);
    if(!part?.trees)continue;
    part.trees.push([u,v,'garden',{kind:'featherPalm',height:14+station%5,
      label:'Canary Island date palm',footwayRadius:.85}]);
  }
  const sites=tile(x,z)?.sites,id=prefix+'garden';
  if(!sites||sites.some(site=>site.id===id))return;
  sites.push({id,kind:'monument',type:'ovalGarden',x,z,draw:drawGarden,
    components:['walk','edge','display','beds','benches','bins'].map(name=>({
      id:prefix+name,glass:false,lightSource:false
    }))});
}

function drawGarden({x,z},ground,{quad,tri,box,put},store,o){
  const terrain=ground.pavingBase??ground;
  const at=(a,d,h)=>{
    const u=x+c*a-s*d,v=z+s*a+c*d;
    return [u,terrain(u,v)+h,v];
  };
  const sand='#ddc9a9',green='#778648',earth='#684b37';
  const rose=['#962634','#b62939','#862232'],cream=['#f8edcd','#e9d6b3','#fff3db'];
  const n=80,tau=2*Math.PI;
  const polar=(a,d,r,t)=>[r*a*Math.sin(t),.5+r*d*Math.cos(t)];
  // Terrain-following annuli. The four cutouts between the beds are
  // continuous diagonal walks connecting both long paths to the seats.
  for(let j=0;j<n;j++){
    const t=j*tau/n,w=(j+1)*tau/n;
    const ring=(a,d,h)=>[at(...polar(a,d,1,t),h),at(...polar(a,d,1,w),h)];
    const band=(p,q,tint)=>quad(p[0],q[0],q[1],p[1],tint);
    const rim=ring(5.1,6.85,.21),outer=ring(17.1,17.7,.096);
    band(ring(5.1,6.85,.094),outer,j%5?sand:'#d8c4a6');
    band(outer,ring(17.1,17.7,-.03),'#b09c7f');
    band(ring(5.1,6.85,.07),rim,earth);
    band(rim,ring(4.71,6.4,.22),green);
    const inner=ring(4.71,6.4,.22);
    tri(at(0,.5,.22),inner[0],inner[1],cream[j%3]);
    if((j+10)%20>=2&&(j+10)%20<18){
      const side=(j+10)%40>=20;
      const r=side?8.6:10.3;
      const p=ring(r,r,.19),q=ring(14.6,14.6,.21);
      band(p,q,green);
      band(ring(r,r,.075),p,earth);
      band(q,ring(14.6,14.6,.075),earth);
    }
  }
  // Small overlapping flower heads batched with the street triangles.
  const letter=['0111110','1100011','1100000','1100000','0111110',
    '0000011','0000011','1100011','0111110'];
  for(let i=-33;i<=33;i++)for(let j=-33;j<=33;j++){
    const a=i*.45+.065*Math.sin(i+3*j),d=j*.45+.06*Math.cos(3*i-j);
    const r=Math.hypot(a,d),phi=Math.atan2(a,d);
    const b=Math.abs(Math.sin(2*phi));
    const center=(a/4.61)**2+(d/6.29)**2<1;
    const inside=Math.abs(a)>Math.abs(d)?8.6:10.3;
    if(!center&&(r<inside+.13||r>14.48||b>.928))continue;
    const red=center?letter[Math.floor((5-d)/1.11)]?.[Math.floor((3.45-a)/.985)]==='1':
      Math.abs(r-(11.8+1.05*Math.cos(4*phi)))<1.42;
    const tint=(red?rose:cream)[Math.abs(i+2*j)%3],y=.26+.035*Math.sin(i*j+1);
    const p=(u,v)=>at(a+u,d+.5+v,y);
    const tip=at(a,d+.5,y+.115);
    const A=p(-.265,-.23),B=p(-.24,.255),C=p(.26,.245),D=p(.255,-.245);
    tri(A,B,tip,tint);tri(B,C,tip,tint);
    tri(C,D,tip,tint);tri(D,A,tip,tint);
  }
  for(const k of [-1,1]){
    for(const j of [-1,0,1]){
      const t=k*Math.PI/2+j*.346;
      const [u,y,v]=at(8.14*Math.sin(t),.5+8.14*Math.cos(t),.096);
      put('bench',u,y,v,t-turn,.8,1,1,'#985932');
    }
    const [u,y,v]=at(k*9.96,-12.3,.096);
    box(u,y+.43,v,.56,.86,.56,-turn,'#41443a');
    box(u,y+.89,v,.62,.09,.62,-turn,'#282f2b');
    if(store&&o)store.add(round(o.x+u,o.z+v,.33,o.y+y,o.y+y+.935,'smooth',{noGrip:true}));
  }
}
