// UC Davis Domestic Water Tower 1, at the Arboretum, not the stadium.
// https://www.openstreetmap.org/node/378657301 (omitted by the vector tile)
// https://facilities.ucdavis.edu/news/protecting-landmark-uc-davis-water-tower-restoration-underway
// https://neuroscience.ucdavis.edu/history%20of%20cns
import {box as boxSolid,round} from '../../../mechanics/climb/solids.js';

export function davis(data,frame,key){
  const [x,z]=frame.position(38.5350885,-121.750919),k=key(x,z);
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]});
  const part=data.cells.get(k),near=p=>Math.hypot(p.x-x,p.z-z)<7;
  if(part.sites.some(s=>s.kind==='monument'&&near(s))||part.houses.some(near))return;
  part.trees=part.trees.filter(([u,v])=>Math.hypot(u-x,v-z)>7.5);
  part.sites.push({kind:'monument',x,z,draw:tower});
  data.names.push(['UC Davis Water Tower',x,z,true]);
}

// The university gives 155 ft and 200,000 US gallons. The tank profile,
// lattice and lettering are approximations, batched with the street.
function tower({x,z},ground,{quad,box,tri},store,offset){
  const base=ground(x,z),height=155*.3048,tau=2*Math.PI;
  const white='#faf8ec',steel='#cbd4da',shadow='#8da0ae',blue='#123e67';
  const p=(a,r,h)=>[x+r*Math.sin(a),base+h,z+r*Math.cos(a)];
  const solid=([u,y,v],r,lo,top,dome=0)=>{
    if(store)store.add(round(offset.x+u,offset.z+v,r,offset.y+y+lo,offset.y+y+top,'wall',{dome}));
  };
  function ring(h,r,k,s,color){
    for(let i=0;i<40;i++){
      const a=tau*i/40,b=tau*(i+1)/40;
      if(s)quad(p(a,r,h),p(b,r,h),p(b,s,k),p(a,s,k),color);
      else tri(p(a,r,h),p(b,r,h),p(0,0,k),color);
    }
  }
  // 2021 UC Davis Campus Map Book, sheet 14 B6, CAAN 4322. Trace the
  // yard paving joint from the walk around the west and north returns.
  // At 1:2000 the eight-pixels-per-point sheet gives .0882 m per pixel.
  // Only a flush seam is inferred here, not a gate or a public entrance.
  const yard=[[-10,15.7],[-11.7,3.9],[-8.4,-8.5],[3.4,-11.2],[8.1,-5.4]];
  for(let i=1;i<yard.length;i++){
    const [u,v]=yard[i-1],[a,b]=yard[i],length=Math.hypot(a-u,b-v);
    const steps=Math.ceil(length/.6);
    const edge=(j,w)=>{
      const X=x+u+(a-u)*j/steps-(b-v)*w/length,Z=z+v+(b-v)*j/steps+(a-u)*w/length;
      return [X,ground(X,Z)+.018,Z];
    };
    for(let j=0;j<steps;j++){
      quad(edge(j,-.09),edge(j,.09),edge(j+1,.09),edge(j+1,-.09),'#aaa89e');
    }
  }
  // Open lattice under a suspended bulb. A player can walk between legs.
  function brace([u,y,v],[a,h,b],t,color){
    quad([u-t,y,v],[u+t,y,v],[a+t,h,b],[a-t,h,b],color);
    quad([u,y,v-t],[u,y,v+t],[a,h,b+t],[a,h,b-t],color);
  }
  for(let i=0;i<6;i++){
    const a=tau*i/6,b=tau*(i+1)/6,foot=p(a,5,0);
    const [u,,v]=foot,grade=ground(u,v),cap=Math.max(base,grade)+.57;
    // Keep climb contacts flush with each square face, including the downhill footing.
    const support=(width,bottom,top,color)=>{
      box(u,(bottom+top)/2,v,width,top-bottom,width,0,color);
      if(store)store.add(boxSolid(offset.x+u,offset.z+v,width/2,width/2,0,
        offset.y+bottom,offset.y+top,'wall'));
    };
    support(1.22,grade-1.5,cap-.08,shadow);
    support(.76,cap-.08,cap,steel);
    support(.42,cap,base+37.5,white);
    for(const y of [.8,10,19.2,28.4]){
      const c=p(a,5,y),d=p(b,5,y);
      brace(c,p(b,5,y+9.2),.061,steel);
      brace(d,p(a,5,y+9.2),.061,steel);
      box(...p((a+b)/2,4.33,y),5,.23,.25,(a+b)/2,white);
      box(...c,.56,.49,.56,0,steel);
    }
  }
  box(x,base+17,z,.78,36,.78,0,steel);
  if(store)store.add(boxSolid(offset.x+x,offset.z+z,.39,.39,0,
    offset.y+base-1,offset.y+base+35,'wall'));
  // Climbing ladder on the south face and a rimmed maintenance catwalk.
  for(const s of [-1,1])box(x+s*.32,base+19,z+5.56,.075,38,.075,0,steel);
  for(let i=1;i<96;i++)box(x,base+i*.39,z+5.56,.68,.047,.07,0,white);
  // CNS banner and UC Davis 2019 autumn view (0891): a narrow railed
  // service deck bridges the riser to the ladder below the bowl. Estimated
  // height and width. End before the rungs and leave the foot route intact.
  const deck=31.6;
  box(x,base+deck-.07,z+2.2,2.32,.14,6.4,0,shadow);
  if(store)store.add(boxSolid(offset.x+x,offset.z+z+2.2,1.16,3.2,0,
    offset.y+base+deck-.14,offset.y+base+deck,'wall'));
  for(const side of [-1,1]){
    for(let i=0;i<=4;i++)box(x+side*1.13,base+deck+.55,z-1+i*1.6,.06,1.1,.06,0,white);
    for(const h of [.52,1.07])box(x+side*1.13,base+deck+h,z+2.2,.055,.06,6.4,0,steel);
    if(store)store.add(boxSolid(offset.x+x+side*1.13,offset.z+z+2.2,.03,3.2,0,
      offset.y+base+deck,offset.y+base+deck+1.1,'wall'));
  }
  for(const h of [.52,1.07])box(x,base+deck+h,z-1,2.26,.06,.055,0,steel);
  if(store)store.add(boxSolid(offset.x+x,offset.z+z-1,1.13,.03,0,
    offset.y+base+deck,offset.y+base+deck+1.1,'wall'));
  const bands=[[34,.36],[34.5,2.25],[35.4,3.83],[36.48,4.87],[37.47,5.29],
    [37.5,6.1],[37.72,6.1],[37.72,5.35],[38.6,5.58],[39.42,5.63],[44.46,5.63],
    [44.53,5.76],[44.76,5.76],[44.8,5.63]];
  for(let i=1;i<bands.length;i++)ring(...bands[i-1],...bands[i],i<5?steel:i===6?shadow:white);
  for(let i=0;i<6;i++){
    const arc=j=>[44.8+(height-44.8)*Math.sin(j*tau/24),j===6?0:5.63*Math.cos(j*tau/24)];
    ring(...arc(i),...arc(i+1),white);
  }
  // The Arboretum tower has triangular infill under a single continuous rail.
  ring(38.8,6.04,38.86,6.04,steel);
  for(let i=0;i<16;i++){
    const toe=p((i+.5)*tau/16,6.04,37.72);
    for(const j of [i,i+1])brace(toe,p(j*tau/16,6.04,38.82),.032,steel);
  }
  solid(p(0,0,0),3.72,34.7,36.5);
  solid(p(0,0,0),5.02,36.5,37.5);
  solid(p(0,0,0),6.1,37.49,37.72);
  solid(p(0,0,0),5.63,37.72,44.8,height-44.8);

  // Hand-lettered strokes wrap the tank, without a canvas or logo asset.
  const glyphs=['000617374640','401001061747','07003041463707','072047 1434','002740','0040 2027 0747','401001031444463707'];
  for(const face of [0,Math.PI])glyphs.forEach((str,i)=>{
    const at=(u,v)=>p(face+(i*1.55+(i>1?.32:0)-5.32+u*.26)/5.68,5.68,43.05-v*.315);
    const stroke=(u,v,a,b)=>{
      const f=.42/Math.hypot(a-u,b-v),dx=(v-b)*f,dy=(a-u)*f;
      quad(at(u+dx,v+dy),at(a+dx,b+dy),at(a-dx,b-dy),at(u-dx,v-dy),blue);
    };
    const paths=str.split(' ');
    for(const path of paths)for(let j=2;j<path.length;j+=2)
      stroke(+path[j-2],+path[j-1],+path[j],+path[j+1]);
  });
}
