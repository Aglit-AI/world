// St Andrew's, Suffolk Street. OSM contributors via OpenFreeMap
// 20261227, 14/7907/5311. Tower doorway, corner piers and broach from
// Commons: Irlanda - Dublino - St Andrew's Church con la statua di Molly Malone.
// Intermediate courses and setbacks estimated from the street photograph.
import {handmade,preserved} from '../handmade.js';

const towerRing='243,97;264,95;266,115;245,118';
const roofRing='246,111;245,104;250,97;257,96;263,101;264,109;259,115;252,116';
const id='suffolk-st-andrews-belfry';

export function apply(data,{ox,oz,span},key,i,j){
  if(i!==7907||j!==5311)return;
  const unit=span/4096,x0=(i-ox)*span,z0=(j-oz)*span;
  const pixel=([x,z])=>[Math.round((x-x0)/unit),Math.round((z-z0)/unit)];
  let tower,roof,host;
  for(const cell of data.cells.values()){
    if(cell.sites.some(s=>s.id===id))return;
    for(const h of cell.houses){
      if(h.rim?.length!==1)continue;
      if(h.height===25&&!h.lift&&h.rim[0].map(pixel).join(';')===towerRing){
        if(tower)return;
        tower=h;host=cell;
      }
      if(h.height===40&&h.lift===25&&h.rim[0].map(pixel).join(';')===roofRing){
        if(roof)return;
        roof=h;
      }
    }
  }
  if(!tower||!roof||[tower,roof].some(h=>preserved(h)||h.authored||h.model||
    h.edited||h.reviewedShell||h.draw||h.hidden||h.plan||h.heritage||h.shape||
    h.campusArt||h.entryId||h.measured||h.part))return;
  const [a,b]=tower.rim[0],dx=b[0]-a[0],dz=b[1]-a[1],width=Math.hypot(dx,dz);
  if(!(width>7&&width<8))return;
  const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const ring=roof.rim[0],triangles=[];
  // Work in metres above the lifted part. Keep the original footprint,
  // grade and maximum height for the shared roof sampler.
  for(let n=0;n<ring.length;n++){
    const [x,z]=ring[n],[u,v]=ring[(n+1)%ring.length];
    triangles.push(x,0,z,roof.x,15,roof.z,u,0,v);
  }
  Object.assign(roof,handmade,{anchor:tower,tile:'#454857',pitched:false,
    model:{triangles,height:15,levels:1}});
  // The normal facade owns the operable entrance, sightlines and glass.
  Object.assign(tower,handmade,{shape:'flat',pitched:false,
    colour:tower.colour||'#8b8478',tile:tower.tile||'#706e6a'});
  if(!tower.mappedEntry&&tower.front?.entrance==null)tower.mappedEntry=mid;
  host.sites.push({...handmade,id,kind:'monument',x:tower.x,z:tower.z,
    draw(site,ground,{tri}){
      const base=Math.max(ground(tower.x,tower.z),
        ...(tower.supportPoints||[]).map(([x,z])=>ground(x,z)).filter(Number.isFinite));
      const pt=(s,y,d)=>[mid[0]+(s*dx+d*dz)/width,base+y,mid[1]+(s*dz-d*dx)/width];
      function quad(p,q,r,t,color){
        tri(p,q,r,color);tri(p,r,t,color);
      }
      // Folded stone courses return into the wall at both ends. Keep
      // the street plane and the entire ground-level approach clear.
      function stone(s,w,y,h,d,color){
        const l=s-w/2,r=s+w/2;
        const face=[pt(l,y,d),pt(l,y+h,d),pt(r,y+h,d),pt(r,y,d)];
        const back=[pt(l,y,-.04),pt(l,y+h,-.04),pt(r,y+h,-.04),pt(r,y,-.04)];
        quad(...face,color);
        for(let k=0;k<4;k++){
          const m=(k+1)%4;
          quad(back[k],back[m],face[m],face[k],color);
        }
      }
      const ashlar='#aaa294',cap='#c3bba9';
      for(const side of [-1,1]){
        const s=side*(width/2-.22);
        stone(s,.44,3.65,16.9,.24,ashlar);
        stone(s,.55,20.55,.32,.32,cap);
        stone(s,.34,20.87,4.2,.19,ashlar);
        stone(s,.5,25.07,.23,.27,cap);
        const tip=pt(s,26.45,.08);
        const foot=[pt(s-.23,25.3,.31),pt(s+.23,25.3,.31),
          pt(s+.23,25.3,-.15),pt(s-.23,25.3,-.15)];
        foot.forEach((p,k)=>tri(p,foot[(k+1)%4],tip,'#60616a'));
      }
      stone(0,width,24.75,.25,.28,cap);
      stone(0,width-.48,3.65,.17,.18,cap);
    }
  });
}
