import {stacksSurface} from './stacksSurface.js';
// Vector tiles often dissolve a building relation into several independently
// coloured polygons. Reassemble only where the geometry supports a shared
// structure. Never force a city's style onto unrelated nearby buildings.
export const minFootprint=1;

// A multi-level town centre may use the bottom parking level as level 0.
// The DEM and the pedestrian polygons describe the *top* of that slab.
// Infer a shared offset only from multiple unsupported solid buildings
// beside plazas with deep, mapped transport below. No global lift cutoff.
export function pedestrianDeck(inside){
  const plazas=[],tunnels=[],surface=[],candidates=[],supports=[];
  function transport(type,tags,paths){
    const kind=tags.subclass||tags.class;
    if(tags.brunnel==='tunnel'||tags.tunnel==='yes'||tags.location==='underground'){
      if(type===2&&Number(tags.layer)<=-2&&tags.class!=='path')tunnels.push(...paths);
    }else if(type===3&&kind==='pedestrian'&&!tags.brunnel&&!(tags.layer>0)){
      plazas.push(...paths);
    }else if(type===2&&!tags.brunnel&&!(tags.layer>0)&&!(tags.level>0)){
      surface.push(...paths);
    }
  }
  function building(h,tags){
    if(h.lift<.1||tags.hide_3d){supports.push(h);return}
    if(h.lift<3||h.height-h.lift<3||h.size<36||h.mappedCanopy||h.mappedPost||
      tags['building:part']||tags.min_height!=null||tags['building:min_height']!=null||
      tags.bridge||tags.building==='bridge'||tags.building==='roof')return;
    candidates.push(h);
  }
  function closeTo(paths,x,z,r){
    for(const path of paths)for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[u,v]=path[i];
      if(x<Math.min(a,u)-r||x>Math.max(a,u)+r||z<Math.min(b,v)-r||z>Math.max(b,v)+r)continue;
      const dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
      if((a+t*dx-x)**2+(b+t*dz-z)**2<=r*r)return true;
    }
    return false;
  }
  function covers(h,x,z){
    return inside(x,z,h.rim[0])&&!h.rim.slice(1).some(r=>inside(x,z,r));
  }
  // A street or path going through an elevated footprint can be a real
  // underpass. Keep even a long crossing with no vertex inside the ring.
  function crossing(h){
    const r=h.rim[0];
    let l=Infinity,t=Infinity,u=-Infinity,v=-Infinity;
    for(const [x,z] of r){l=Math.min(x,l);u=Math.max(x,u);t=Math.min(t,z);v=Math.max(v,z)}
    for(const path of surface)for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[a,b]=path[i];
      if(Math.max(x,a)<=l||Math.min(x,a)>=u||Math.max(z,b)<=t||Math.min(z,b)>=v)continue;
      const n=Math.ceil(Math.hypot(a-x,b-z)/2);
      for(let j=0;j<n;j++){
        const f=(j+.5)/n;
        if(covers(h,x+(a-x)*f,z+(b-z)*f))return true;
      }
    }
    return false;
  }
  function resolve(){
    if(!plazas.length||!tunnels.length||candidates.length<5)return;
    const groups=new Map();
    for(const h of candidates){
      if(h.authored||h.protected||h.campusArt||h.model||h.reviewedShell||h.tiered||h.part)continue;
      if(!groups.has(h.lift))groups.set(h.lift,[]);
      groups.get(h.lift).push(h);
    }
    for(const [lift,group] of groups){
      if(group.length<5)continue;
      const eligible=group.filter(h=>{
        if(!closeTo(tunnels,h.x,h.z,95))return false;
        if(!h.rim[0].some(([x,z])=>closeTo(plazas,x,z,1.5)))return false;
        if(supports.some(b=>Math.abs(b.height-lift)<.5&&
          (covers(b,h.x,h.z)||covers(h,b.x,b.z))))return false;
        return !crossing(h);
      });
      const grounded=[];
      for(const h of eligible){
        let count=0,deep=0;
        for(const b of eligible){
          if(b.size<120||b.height-lift<6||Math.hypot(h.x-b.x,h.z-b.z)>155)continue;
          count++;
          if(closeTo(tunnels,b.x,b.z,25))deep++;
          if(count>=4&&deep>=2)break;
        }
        if(count>=4&&deep>=2)grounded.push(h);
      }
      // Keep the neighbour census independent of vector feature order.
      for(const h of grounded){
        // Both heights are relative to the lower reference. Preserve the
        // storeys above the deck and let normal ground contacts take over.
        h.deckOffset=lift;
        h.height-=lift;
        h.lift=0;
      }
    }
  }
  return {building,transport,resolve};
}


// Some building relations hide their entire footprint to avoid drawing a
// duplicate extrusion. Keep the outline as a candidate when a tower starts
// at its exact mapped roofline and the map omits the lower building part.
export function towerParts(cells,hidden,inside,at){
  const tiers=[],byHeight=new Map();
  // A single-storey podium can carry several setbacks. Require a visible
  // supporting volume for low starts so open passages stay open.
  for(const {houses} of cells.values())for(const h of houses){
    if(h.lift>=6||h.lift>=3&&h.size>=45)tiers.push(h);
  }
  if(!tiers.length)return;
  for(const h of hidden){
    if(!byHeight.has(h.height))byHeight.set(h.height,[]);
    byHeight.get(h.height).push(h);
  }
  const covers=(b,x,z)=>inside(x,z,b.rim[0])&&!b.rim.slice(1).some(r=>inside(x,z,r));
  const spans=(b,h)=>covers(b,h.x,h.z)&&h.rim[0].some(([x,z])=>
    covers(b,.9*x+.1*h.x,.9*z+.1*h.z));
  function crossesRoute(base){
    // Keep passageways open. Test mapped road and rail samples, including
    // ones in neighbouring cells when an outline straddles a block edge.
    const xs=base.rim[0].map(p=>p[0]),zs=base.rim[0].map(p=>p[1]);
    const x0=Math.min(...xs),z0=Math.min(...zs),x1=Math.max(...xs),z1=Math.max(...zs);
    const across=([x,z])=>x>x0&&x<x1&&z>z0&&z<z1&&covers(base,x,z);
    for(let i=Math.floor(x0/128);i<=Math.floor(x1/128);i++)
      for(let j=Math.floor(z0/128);j<=Math.floor(z1/128);j++){
        const c=cells.get(i+','+j);
        if(c&&(c.roads.some(across)||c.rails.some(across)))return true;
      }
    return false;
  }
  // Resolve lower tiers first, so every setback inherits the same ground
  // sample. Rendering, roof collisions and climbing all use this datum.
  const moved=[];
  for(const h of tiers.sort((a,b)=>a.lift-b.lift||b.size-a.size)){
    const i=Math.floor(h.x/128),j=Math.floor(h.z/128);
    const candidates=h.lift>=6&&h.size>=45&&h.height-h.lift>=6?byHeight.get(h.lift):null;
    let base,occupied=false;
    for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
      for(const b of cells.get(u+','+v)?.houses||[]){
        if(b.lift>=h.lift||Math.abs(b.x-h.x)>115||Math.abs(b.z-h.z)>115)continue;
        // Only outline recovery needs to check occupancy at other heights.
        if(b.height!==h.lift&&(!candidates||occupied))continue;
        if(!covers(b,h.x,h.z))continue;
        occupied=true;
        if(b.height===h.lift&&b.size>=h.size*.5&&spans(b,h)&&(!base||b.size<base.size))base=b;
      }
    }
    if(!occupied&&candidates){
      for(const b of candidates){
        if(Math.abs(b.x-h.x)>115||Math.abs(b.z-h.z)>115||b.size<h.size*.75||b.size>h.size*16)continue;
        if(spans(b,h)&&!crossesRoute(b)&&(!base||b.size<base.size))base=b;
      }
      if(base)at(base.x,base.z).houses.push(base);
    }
    if(!base||base.lift&&!base.tiered)continue;
    const anchor=base.anchor??={x:base.x,z:base.z};
    // The upper part independently confirms the supporting roof elevation,
    // even when 5 m would otherwise be treated as a missing tile height.
    base.unknown=false;
    base.tiered=h.tiered=true;base.pitched=false;
    h.anchor=anchor;
    const from=at(h.x,h.z),to=at(anchor.x,anchor.z);
    if(from!==to)moved.push({from,to,h});
  }
  // Stream complete stacks together so a block boundary cannot leave just
  // the upper half of a tower visible while its neighbour is unloaded.
  for(const {from,to,h} of moved){
    from.houses.splice(from.houses.indexOf(h),1);to.houses.push(h);
  }
}

export function structuralParts(cells,inside){
  const roofs=[];
  for(const part of cells.values())for(const h of part.houses){
    if(h.mappedCanopy&&h.size>=8&&h.height-h.lift<=3||h.lift>=4&&h.size>65&&h.height-h.lift<=8)roofs.push(h);
  }
  // A hollow moulding can run along the edge of a second, larger slab.
  // Match the lower one first so the pillars meet the underside.
  for(const roof of roofs.sort((a,b)=>a.lift-b.lift)){
    if(roof.part)continue;
    const {x,z,rim,lift,height}=roof,near=[],posts=[];
    const reach=Math.min(180,Math.sqrt(roof.size)*1.3+8);
    for(let a=Math.floor((x-reach)/128);a<=Math.floor((x+reach)/128);a++)
      for(let b=Math.floor((z-reach)/128);b<=Math.floor((z+reach)/128);b++)
        for(const h of cells.get(a+','+b)?.houses||[]){
          if(h.part||h.inferred||Math.abs(h.x-x)>reach||Math.abs(h.z-z)>reach)continue;
          near.push(h);
          if(h.lift||h.size>16||h.height<lift-.4||h.height>height+.4||h.height<Math.sqrt(h.size)*2.6)continue;
          const onBand=(u,v)=>inside(u,v,rim[0])&&!rim.slice(1).some(r=>inside(u,v,r));
          if(onBand(h.x,h.z)||h.rim[0].some(([u,v])=>onBand(u,v)))posts.push(h);
        }
    // A small mapped canopy can stand on two distinct, mapped supports.
    // Never fabricate a row of columns from the length of a facade.
    if(posts.length<3&&!(posts.length===2&&(roof.mappedCanopy||posts.every(h=>h.mappedPost))&&
       Math.hypot(posts[0].x-posts[1].x,posts[0].z-posts[1].z)>1.5))continue;
    const anchor={x,z};
    const set=(h,part)=>Object.assign(h,{part,anchor,pitched:false});
    for(const h of posts)set(h,'post');
    set(roof,'band');
    // A colonnade alone could also be a carport. Require an identified
    // civic or religious building and its plinth for the ceremonial detailing.
    const central=near.filter(h=>!h.lift&&h.size>100&&inside(x,z,h.rim[0])&&
      !h.rim.slice(1).some(r=>inside(x,z,r)));
    const hall=central.find(h=>h.height>=lift&&['museum','bank','place_of_worship','library'].includes(h.kind));
    const decks=central.filter(h=>h.height<=Math.min(7,lift*.42)&&h.size>roof.size*.78)
      .sort((a,b)=>a.height-b.height);
    if(!hall||!decks.length)continue;
    const outer=decks[0],floor=decks.at(-1).height;
    const stairs=[];
    for(const h of near){
      if(h.part||h.lift||h.kind&&h.kind!==hall.kind||h.tenants?.length)continue;
      const n=decks.findIndex(d=>d.height===h.height&&(!d.colour||h.colour===d.colour));
      if(n<0)continue;
      const deck=decks[n];
      if(deck!==h&&(!h.rim[0].some(([u,v])=>inside(u,v,deck.rim[0])||
          deck.rim[0].some(([a,b])=>Math.hypot(a-u,b-v)<.8))))continue;
      set(h,'base');
      // A narrow rectangular projection sharing an edge with the deck is
      // a likely stair flight. Follow its real orientation and landing level.
      if(deck===h||h.rim[0].length!==4||h.size>deck.size*.17)continue;
      const r=h.rim[0];
      let w=0,dx,dz;
      for(let i=0;i<4;i++){
        const a=r[(i+1)%4][0]-r[i][0],b=r[(i+1)%4][1]-r[i][1],l=Math.hypot(a,b);
        if(l>w){w=l;dx=a/l;dz=b/l}
      }
      const run=h.size/w,start=n?decks[n-1].height:0;
      if(w<run*1.25||run<1.35*(h.height-start)||h.height<=start)continue;
      if((x-h.x)*(-dz)+(z-h.z)*dx<0){dx=-dx;dz=-dz}
      h.steps={w,dx,dz,run,start};
      stairs.push(h);
    }
    const approach=stairs.sort((a,b)=>b.size-a.size)[0];
    const axis=approach?[-approach.steps.dz,approach.steps.dx]:null;
    // A coarse elevation cell at the centre often includes the building.
    // Use the real approach as the common datum to avoid a wall under step one.
    if(approach){
      const {run,dx,dz}=approach.steps;
      anchor.x=approach.x+dz*run/2;
      anchor.z=approach.z-dx*run/2;
    }
    const name=hall.name;
    for(const h of near){
      if(h.lift&&h.height>=height&&h.size<outer.size&&inside(x,z,h.rim[0])&&
         Math.hypot(h.x-x,h.z-z)<Math.sqrt(h.size)*.22)set(h,'band');
      if(central.includes(h)&&h.height>=lift&&h.size<outer.size&&h.kind===hall.kind)set(h,'core');
      if(h.anchor===anchor)h.colonnade={floor,lift,axis,name,main:h===roof};
    }
  }
  for(const data of cells.values()){
    for(const h of data.houses)if(h.mappedPost&&!h.part&&!h.tiered){
      h.part='post';h.pitched=false;
    }
    data.houses=data.houses.filter(h=>h.size>=minFootprint||h.part);
  }
}

export function staircase(b,{box,coat,ground}){
  if(b.steps.flight)return b.steps.flight(b,{box,ground});
  if(b.steps.stacksTerrace){
    const {surface}=stacksSurface(ground);
    return (x,z)=>surface(x,z)??b.eave;
  }
  const {w,dx,dz,run,start}=b.steps,yaw=-Math.atan2(dz,dx);
  const foot=ground(b.x+dz*run/2,b.z-dx*run/2);
  const floor=start?b.base+start:Math.min(b.eave-.15,foot);
  const rise=b.eave-floor,n=Math.min(64,Math.ceil(rise/.18)),step=run/n;
  for(let i=0;i<n;i++){
    const t=(i+.5)*step-run/2,x=b.x-dz*t,z=b.z+dx*t,top=floor+rise*(i+1)/n;
    const lo=start?floor-.08:floor-2;
    box(x,(lo+top)/2,z,w,top-lo,step+.01,yaw,coat);
    box(x,top-.035,z,w+.06,.07,step+.055,yaw,'#e3d7c6');
    for(const s of [-1,1])box(x+s*dx*w*.48,top+.1,z+s*dz*w*.48,w*.04,.42,step+.02,yaw,'#bba993');
  }
  return (x,z)=>floor+rise*Math.max(0,Math.min(1,((z-b.z)*dx-(x-b.x)*dz)/run+.5));
}

export function structuralWall(b,{x,z,u,v,l,sign,wall,base,box,coat,signs,entry}){
  const dx=(u-x)/l,dz=(v-z)/l,nx=sign*dz,nz=-sign*dx,yaw=-Math.atan2(dz,dx);
  const at=(t,y,w,h,d,c,q=.03)=>box(x+dx*t+nx*q,y,z+dz*t+nz*q,w,h,d,yaw,c);
  const info=b.colonnade,accent='#a98b65',light='#ebddc6',shade='#756450';
  const front=info?.axis?Math.abs(nx*info.axis[0]+nz*info.axis[1])>.94:entry;
  if(b.part==='post'){
    const foot=base+(info?.floor||0),head=base+(info?.lift||b.height);
    at(l/2,foot+.24,l+.34,.48,.38,accent);
    at(l/2,foot+.56,l+.2,.17,.23,light);
    at(l/2,head-.35,l+.35,.65,.38,light);
  }else if(b.part==='band'){
    at(l/2,base+.16,l+.24,.32,.31,shade);
    at(l/2,wall-.37,l+.42,.35,.43,light);
    if(!info)return;
    const trim=/纪念堂|紀念堂/.test(info.name)?'#da9e41':accent;
    at(l/2,wall-.14,l+.7,.32,.7,trim);
    if(l>12&&wall-base>2.5){
      at(l/2,base+.57,l,.16,.24,accent);
      const bays=Math.min(40,Math.floor(l/2));
      for(let i=0;i<bays;i++)at((i+.5)*l/bays,wall-.72,.52,.29,.22,light);
      if(front&&info.main&&info.name)signs.push({name:info.name,theme:{tint:'#f8ecda'},
        plaque:(wall+base)/2,front:{nx,nz,a:(x+u)/2,c:(z+v)/2,l}});
    }
  }else if(b.part==='base'){
    at(l/2,wall-.17,l+.24,.34,.32,light);
    at(l/2,wall-.47,l,.15,.22,accent);
    for(let t=2.4;t<l;t+=2.4)at(t,wall-1.12,.035,1.15,.065,'#ab9b8c');
  }else if(b.part==='core'&&l>6){
    const floor=base+info.floor,head=base+info.lift,h=head-floor;
    const n=Math.max(3,Math.min(17,Math.floor(l/4)|1)),pitch=l/n;
    at(l/2,floor+h*.5,l,h,.09,'#897865');
    for(let i=0;i<n;i++){
      const t=pitch*(i+.5),door=front&&Math.abs(i-(n-1)/2)<=1;
      at(t-pitch/2,head-h*.5,.56,h,.4,coat);
      if(!door)continue;
      const H=Math.min(6,h*.61);
      at(t,floor+H/2,pitch-.6,H,.29,'#623333',.15);
      for(const d of [-1,1])at(t+d*pitch*.19,floor+H*.58,pitch*.32,H*.71,.18,'#413e40',.28);
      at(t,floor+H,pitch,.23,.6,accent,.24);
    }
    at(l/2,head-.41,l,.81,.94,shade);
    if(wall-head>6)at(l/2,wall-2,l,.44,.56,accent);
  }
}
