// Emeryville, OSM via OpenFreeMap 2626/6329. Tier 3 inferred roof details.
// Keep the existing deck, window heads, entrances and ground contacts.
import {preserved} from '../handmade.js';
import {box as solid} from '../../../../mechanics/climb/solids.js';

function available(h){
  return !preserved(h)&&!(h.detailTier<3||h.coverageTier<3||h.protected||
    h.authored||h.handmade||h.edited||h.hidden||h.claimed||h.owner||h.reserved||
    h.named||h.name||h.model||h.plan||h.profile||h.landmark||h.campusArt||
    h.measured||h.surveyHeight||h.reviewedShell||h.heritage||h.styleInfo?.spec||
    h.anchor||h.draw||h.part||h.lift||h.tiered||h.stepped||h.fittings?.length||
    h.metadata?.historic||h.metadata?.wikidata||h.metadata?.roofMaterial||
    h.metadata?.roofShape||h.roofHeight||h.roofEvidence||h.roofPhoto||
    h.pitchedRoof||(h.shape&&h.shape!=='flat'));
}

export function apply(data,frame,i,j){
  if(i!==2626||j!==6329)return;
  const targets=[
    ['37836623,-122287288','2228,772;2385,724;2438,896;2282,945',9.235],
    ['37835308,-122286789','2549,1269;2395,1317;2303,1020;2458,972',6.595]
  ];
  const hits=[[],[]],installed=new Set();
  for(const cell of data.cells.values()){
    for(const site of cell.sites||[])installed.add(site.id);
    for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length!==4)continue;
      const ring=h.rim[0].map(([x,z])=>[
        Math.round((frame.ox-i+x/frame.span)*4096),
        Math.round((frame.oz-j+z/frame.span)*4096)
      ].join(','));
      for(let n=0;n<2;n++){
        const start=ring.indexOf(targets[n][1].split(';')[0]);
        if(start<0)continue;
        const order=[0,1,2,3].map(k=>(start+k)%4);
        if(order.map(k=>ring[k]).join(';')===targets[n][1])
          hits[n].push({cell,h,points:order.map(k=>h.rim[0][k])});
      }
    }
  }
  for(const [n,list] of hits.entries()){
    if(list.length!==1)continue;
    const {cell,h,points}=list[0],id='pacific-roof-'+targets[n][0];
    if(!cell.sites||installed.has(id)||!available(h))continue;
    cell.sites.push({id,kind:'monument',x:h.x,z:h.z,draw(site,ground,{box},store,offset){
      if(!cell.houses.includes(h)||!available(h)||Math.abs(h.height-targets[n][2])>.35)return;
      let grade=ground(h.x,h.z);
      for(const [x,z] of h.supportPoints||[]){
        const y=ground(x,z);
        if(Number.isFinite(y))grade=Math.max(grade,y);
      }
      const roof=grade+h.height;
      if(!Number.isFinite(roof))return;
      function edge(index,build){
        const [x,z]=points[index],[a,b]=points[(index+1)%4];
        const length=Math.hypot(a-x,b-z),dx=(a-x)/length,dz=(b-z)/length;
        const yaw=Math.atan2(-dz,dx);
        build(length,(lo,hi,inset,depth,base,top,tint)=>{
          const t=(lo+hi)/2,X=x+t*dx-inset*dz,Z=z+t*dz+inset*dx;
          box(X,roof+(base+top)/2,Z,hi-lo,top-base,depth,yaw,tint);
          if(store)store.add(solid(X+offset.x,Z+offset.z,(hi-lo)/2,depth/2,yaw,
            roof+base+offset.y,roof+top+offset.y,'wall'));
        });
      }
      if(n===0){
        // West brick cornice, with raised terminal piers and a south return.
        for(const k of [3,2])edge(k,(l,run)=>{
          const end=k===3?l:l-.39;
          run(0,end,.11,.47,0,.17,'#743d35');
          run(0,end,.08,.59,.17,.30,'#a65c46');
          run(0,end,.17,.33,.30,.86,'#8d493d');
          run(0,end,.15,.47,.86,1.02,'#b7a596');
          if(k===3)for(const u of [0,l-1.42]){
            run(u,u+1.42,.14,.44,1.02,1.52,'#894338');
            run(u-.06,u+1.48,.14,.57,1.52,1.68,'#c0aea0');
          }
        });
      }else{
        // Folded perimeter cap and an inset L-shaped louvred screen.
        for(const k of [1,2])edge(k,(l,run)=>{
          const from=k===2?.26:0;
          run(from,l,.12,.24,0,.42,'#68747c');
          run(from,l,.11,.38,.42,.53,'#a9b4ba');
          const u=k===1?l-15:2.55,v=k===1?l-2.5:12;
          run(u,v,2.5,.12,0,1.43,'#526069');
          for(let j=0;j<5;j++)run(u,v,2.44,.2,.24+j*.26,.31+j*.26,'#91a0a8');
          run(u,v,2.5,.28,1.43,1.52,'#bdc6c8');
        });
      }
    }});
  }
}
