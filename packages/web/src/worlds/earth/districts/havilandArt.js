import {G} from '../../../core.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';
import {LANTERN} from '../../../characters/look/palette.js';
import {mcconeExterior} from './mcconeExterior.js';
import {mcconeEntry} from './mcconeEntry.js';
// Haviland and the academic buildings beyond the East Asian Library.
// Pairing ledger, recorded before photo review. Zero-based campus.json building,
// model.json building, centre, rim size. Neither array is reordered or rewritten.
// East Asian (12/11), McLaughlin and North Gate already have dedicated art.
// Wellman and Giannini are outside this set. Preserve other authored overrides.
import {surveyRoof} from '../../../buildings/architecture/roofs/surveyRoof.js';
import {box as solid} from '../../../mechanics/climb/solids.js';

const sites=new Map([
  ['Haviland Hall', [42,39,-286,-185.9,8,'haviland','classical','#e3ded2','#526358']],
  ['McCone Hall', [64,56,-163.2,-229.4,13,'mccone','modern','#cbbfa8','#848177']],
  ['Moffitt Undergraduate Library', [32,29,-266,-54.5,8,'moffitt','modern','#c7bba8','#77746f']],
  ['Hesse Hall', [65,57,-135.9,-250,5,'hesse','modern','#dad7ce','#84827c']],
  ["O'Brien Hall", [62,54,-110.6,-257.9,9,'obrien','modern','#b9b1a5','#777675']]
]);

export function havilandStyle(b,style){
  const site=sites.get(b.name);
  if(!site||!style||style.spec||style.west||style.north||b.model||b.campusArt||b.authored)return style;
  const [,,x,z,count,key,type,coat,tile]=site;
  if(b.x!==x||b.z!==z||b.rim[0].length!==count)return style;
  return {...style,haviland:key,mode:'scan',type,coat,tile};
}

const ivory=0xf5efdf,stone=0xded8c9,shade=0xa89e8d,metal=0x373939;
const pane=0x384950,wood=0x59392c,brass=0xc79e61,brick=0x9e5240;
const sides=[-1,1];
// Each run ends before the next index. Keep surveyed splits as door anchors.
const runs={
  haviland:[0,2,5,6,8],mccone:[0,1,2,3,5,7,8,9,11,12,13],
  moffitt:[0,1,2,5,8],hesse:[0,1,2,4,5],obrien:[0,2,3,6,7,8,9]
};

// One permanent pair per fitted sill. District cuts the west wall once,
// the joinery is independent of both the shell batch and the visiting room.
// https://socialwelfare.berkeley.edu/sites/default/files/havilandsteps600px.jpg
// West shows an open leaf. North motion and both travel angles are estimates.
function havilandLeaves(parent,entry,side,y,w,h,offset,store){
  const {x,z,normal:yaw}=entry,nx=Math.sin(yaw),nz=Math.cos(yaw);
  const id='cal-haviland-'+side,hinge=w*.485,span=hinge-.005;
  const leaves=[],contacts=[],bound=new WeakSet();
  const X=x+offset.x,Y=y+offset.y,Z=z+offset.z;
  // These individual moving meshes are high-detail fittings, never a wall
  // or fixed window that the pilot should perforate on entry.
  function fitting(mesh,label,px=x,pz=z){
    mesh.name=id+'/'+label;
    mesh.userData.detailTier=1;
    mesh.position.set(px,y,pz);
    mesh.rotation.y=yaw;
    return mesh;
  }
  const frame=miniature();
  for(const s of sides){
    const edge=Math.max(1.2,w/2+.17),width=edge-hinge;
    frame.box(wood,s*(hinge+width/2),h/2,.15,width,h,.35);
    contacts.push(solid(X+nz*s*(hinge+width/2)+nx*.15,Z-nx*s*(hinge+width/2)+nz*.15,
      width/2,.175,yaw,Y,Y+h,'smooth',{noGrip:true}));
    const px=x+nz*s*hinge+nx*.34,pz=z-nx*s*hinge+nz*.34;
    const kit=miniature(),glass=miniature(),cx=-s*span/2;
    const lo=.315*h,hi=.925*h,lightWidth=.39*w,stile=(span-lightWidth)/2;
    // Preserve the original divided light, lower timber panel and brass
    // pull. The clear area has no wooden rectangle behind its glass.
    kit.box(0x80503c,cx,(lo+.01)/2,0,span,lo-.01,.105);
    kit.box(wood,cx,(hi+h)/2,0,span,h-hi,.105);
    for(const edge of sides)kit.box(wood,cx+edge*(span-stile)/2,(hi+lo)/2,0,stile,hi-lo,.105);
    for(const j of [1,2])kit.box(wood,cx,lo+(hi-lo)*j/3,0,lightWidth,.055,.105);
    const grip=s*(.14-hinge);
    kit.box(brass,grip,1.06,.092,.055,.49,.085);
    const label=s<0?'left':'right';
    const leaf=fitting(kit.mesh(parent),label,px,pz);
    glass.surface(1,1,(u,v)=>[cx+(u-.5)*lightWidth,lo+v*(hi-lo),0,pane],false);
    const window=fitting(sheet(glass,parent,[{id:id+'/'+label+'/glass',first:0,count:6,
      collision:'moving-leaf'}]),label+'/glass',px,pz);
    window.userData.glazing.evidence='Haviland existing divided lights, tint estimated';
    const contact=solid(px+offset.x,pz+offset.z,span/2,.06,yaw,Y,Y+h,'smooth',
      {noGrip:true,sweepRadius:span+.16});
    const pull=solid(px+offset.x,pz+offset.z,.0275,.0425,yaw,Y+.815,Y+1.305,'smooth',
      {noGrip:true,sweepRadius:2*span+.16});
    contacts.push(contact,pull);
    leaves.push({leaf,window,contact,pull,grip,s,cx,px:px+offset.x,pz:pz+offset.z});
  }
  frame.box(wood,0,h+.05,.15,w+.34,.1,.35);
  // The common cut is taller than the basement entry. Retain the wall
  // between its head and the existing canopy when the opening is active.
  if(h+.1<2.76)frame.box(stone,0,(h+.1+2.76)/2,-.065,2.4,2.76-h-.1,.12);
  fitting(frame.mesh(parent),'frame');
  function bind(target){
    if(!target||bound.has(target))return;
    bound.add(target);
    for(const q of contacts)target.add(q);
  }
  function pose(t){
    for(const part of leaves){
      const angle=yaw+part.s*t*(88*Math.PI/180);
      part.leaf.rotation.y=part.window.rotation.y=angle;
      const q=part.contact;
      q.c=Math.cos(angle);q.s=Math.sin(angle);
      q.x=part.px+q.c*part.cx;q.z=part.pz-q.s*part.cx;
      const pull=part.pull;
      pull.c=q.c;pull.s=q.s;
      pull.x=part.px+q.c*part.grip+q.s*.092;
      pull.z=part.pz-q.s*part.grip+q.c*.092;
    }
  }
  pose(0);
  bind(store);
  entry.entranceId=id;
  entry.doorType='hinged';
  // Live motion must not be copied into serialized building descriptions.
  Object.defineProperty(entry,'setEntranceProgress',{value(t){
    // The pilot temporarily substitutes the visit store near the sill.
    // Index the same swept contacts there once, including on a new visit.
    if(t>0)bind(G.sys.climb?.solids?.localSource?.(X,Z,Y));
    pose(t);
  }});
}

export function havilandArt(b,{i,ring,sign,ground,box,quad,signs,store,offset,parent,doorOwner}){
  const key=b.styleInfo?.haviland;
  if(ring!==b.rim[0]||!runs[key])return false;
  const breaks=runs[key],index=breaks.indexOf(i);
  if(index<0)return true;
  const end=breaks[index+1];
  const [x,z]=ring[i],[u,v]=ring[end%ring.length],length=Math.hypot(u-x,v-z);
  if(length<1)return true;
  const nx=sign*(v-z)/length,nz=sign*(x-u)/length,yaw=Math.atan2(nx,nz);
  const mx=(x+u)/2,mz=(z+v)/2,half=length/2;
  const point=(a,y,d)=>[mx+nz*a+nx*d,y,mz-nx*a+nz*d];
  const grade=(a,d=0)=>ground(mx+nz*a+nx*d,mz-nx*a+nz*d);
  const anchor=k=>(ring[k][0]-mx)*nz-(ring[k][1]-mz)*nx;
  const top=surveyRoof(b).edge(0,i);
  function block(a,y,d,w,h,t,color,contact=false){
    if(w<=0||h<=0||t<=0)return;
    const [px,,pz]=point(a,y,d);
    box(px,y,pz,w,h,t,yaw,color,color===pane?'pane':undefined);
    if(contact&&store&&offset)store.add(solid(px+offset.x,pz+offset.z,w/2,t/2,yaw,
      y+offset.y-h/2,y+offset.y+h/2,'wall'));
  }
  function band(y,h,d,color){block(0,y,d/2-.04,length+.12,h,d+.08,color)}
  function light(a,y,w,h,d,cols,rows,frame=metal){
    block(a,y,d,w+.16,h+.18,.17,frame);
    block(a,y,d+.094,w,h,.055,pane);
    for(let j=1;j<cols;j++)block(a+w*(j/cols-.5),y,d+.14,.052,h,.052,frame);
    for(let j=1;j<rows;j++)block(a,y+h*(j/rows-.5),d+.14,w,.055,.056,frame);
  }
  function door(a,y,w,h,side,primary,finish=metal){
    const [px,,pz]=point(a,y,0);
    const entry={x:px,z:pz,length:w,normal:yaw,primary,glazedEntry:true};
    // Preserve the drawn sill. At the west portico the stair landing
    // is raised above the terrain used by ordinary street entrances.
    if(key==='haviland')entry.havilandSill=y;
    b.doors.push(entry);
    if(primary)b.entry={...entry,id:'cal-'+key+'-'+side,side,approach:key==='haviland'?10:5,
      evidence:key==='hesse'||key==='obrien'?'estimated from campus entrance description':'surveyed path endpoint'};
    if(key==='haviland'&&parent&&offset){
      havilandLeaves(parent,entry,side,y,w,h,offset,store);
      return;
    }
    block(a,y+h/2,.15,w+.34,h+.2,.35,finish);
    for(const s of sides){
      const c=a+s*w/4;
      block(c,y+h*.49,.34,w*.47,h*.96,.105,finish===wood?0x80503c:0x565551);
      light(c,y+h*.62,w*.39,h*.61,.42,1,finish===wood?3:1,finish);
      block(a+s*.14,y+1.06,.62,.055,.49,.085,brass);
    }
  }
  function title(a,y,d,w,name,depth=.14,gap=.025){
    // signs.js applies projection from the wall origin, including the plaque depth.
    const [px,,pz]=point(a,y,0);
    block(a,y,d-depth/2,w,.52,depth,metal);
    signs.push({name,engraved:true,theme:{tint:'#efe2c1'},plaque:y,projection:d+gap,
      letterHeight:Math.min(.27,w/(name.length*.83)),front:{a:px,c:pz,nx,nz,l:w}});
  }
  function planter(a,d,w){
    const y=grade(a,d);
    block(a,y+.16,d,w,.58,.87,shade,true);
    block(a,y+.45,d,w+.08,.11,.94,stone);
    for(let j=-2;j<=2;j++){
      const h=.43+.17*Math.cos(j*4+a);
      block(a+j*w*.19,y+.48+h/2,d,w*.22,h,.71,j%2?0x556b38:0x697f40);
    }
  }
  function bays(lo,hi,pitch,draw){
    const count=Math.max(1,Math.round((hi-lo)/pitch)),span=(hi-lo)/count;
    for(let j=0;j<count;j++)draw(lo+span*(j+.5),span,j);
  }

  // https://odac.berkeley.edu/wayfinding/campus-buildings/haviland-hall
  // https://commons.wikimedia.org/wiki/File:Haviland_Hall_main_entrance.JPG
  // https://commons.wikimedia.org/wiki/File:Haviland_Hall_(Berkeley,_CA).JPG
  // West stair, paired columns, balcony rail, attic panels and sash are visible.
  // North basement access is documented. The five listed levels include spaces
  // below the visible facade. All dimensions, planting and unseen bays estimated.
  if(key==='haviland'){
    const west=i===6,north=i===0,a=west?anchor(7):north?anchor(1):0;
    const floor=Math.min(top-6.7,grade(a)+1.42);
    band(top-.08,.15,.63,metal);
    band(top-.28,.23,.47,ivory);
    band(top-1.81,.16,.51,shade);
    band(top-2.03,.26,.77,stone);
    band(top-2.22,.1,.62,ivory);
    band(top-5.49,.14,.26,stone);
    // Raised lozenges set into the attic band.
    bays(-half+.45,half-.45,3.15,(c,w)=>{
      block(c,top-1,.09,w-.33,1.12,.21,shade);
      block(c,top-1,.21,w-.48,.95,.1,stone);
      for(const s of sides){
        quad(point(c,top-1-s*.39,.28),point(c+s*.65,top-1,.28),
          point(c,top-1+s*.39,.28),point(c,top-1,.43),s<0?ivory:0xbfb6a4);
      }
    });
    for(const s of sides){
      const c=s*(half-.43),low=grade(c);
      for(let y=top-2.58;y>low-.33;y-=.55)block(c,y,.09,.86,.51,.22,stone);
    }
    function windows(lo,hi){
      bays(lo,hi,3.18,(c,w)=>{
        for(let j=0;j<4;j++){
          const y=top-3.88-j*3.38,h=j<2?2.17:1.52;
          if(y-h/2<grade(c)+.14)continue;
          const width=Math.min(1.47,w*.55);
          light(c,y,width,h,.15,3,4);
          block(c,y-h/2-.14,.22,width+.45,.18,.54,ivory);
          block(c,y+h/2+.15,.12,width+.33,.16,.29,stone);
        }
      });
    }
    if(!west&&!north){windows(-half+.9,half-.9);return true}
    const gap=west?3.09:1.9;
    windows(-half+.9,a-gap);windows(a+gap,half-.9);
    if(north){
      // Path 1567 terminates at rim 1. Keep the approach at local grade.
      const y=grade(a);
      door(a,y,1.94,2.32,'north',false,wood);
      block(a,y+2.68,.65,3.64,.22,1.52,stone,true);
      for(const s of sides)block(a+s*1.5,y+1.31,.22,.35,2.62,.52,ivory);
      if(top-y>7)light(a,top-3.88,1.6,2.1,.17,3,4);
      return true;
    }
    // West path 1618 meets rim 7. Fit brick treads to the approach slope.
    const y=Math.max(grade(a),floor),deck=Math.max(top-2.45,y+3.53);
    const rise=Math.max(0,y-grade(a,5.8)),steps=Math.max(1,Math.ceil(rise/.16));
    const foot=Math.min(y-.24,grade(a,2.3)-.12);
    block(a,(y+foot)/2,1.17,5.72,y-foot,2.4,stone,true);
    // The body can touch the next riser before the foot probe reaches it.
    // Keep the flat landing, but sample one approach beneath the brick treads.
    if(store&&offset){
      const [cx,,cz]=point(a,y,2.37+3.43/2);
      const left=grade(a-2.23,5.8),center=grade(a,5.8),right=grade(a+2.23,5.8);
      store.add(solid(cx+offset.x,cz+offset.z,2.23,3.43/2,yaw,
        offset.y+Math.min(left,center,right,y)-.35,offset.y+y,'smooth',{noGrip:true,
          sampleTop(px,pz){
            const dx=px-offset.x-cx,dz=pz-offset.z-cz;
            const u=Math.max(-1,Math.min(1,(dx*nz-dz*nx)/2.23));
            const toe=center+Math.abs(u)*((u<0?left:right)-center);
            const t=Math.max(0,Math.min(1,.5+(dx*nx+dz*nz)/3.43));
            return offset.y+y+t*(Math.min(y,toe)-y);
          }}));
    }
    for(let k=0;k<steps;k++){
      const d=2.37+3.43*(k+.5)/steps,h=y-rise*k/steps;
      const base=Math.min(grade(a,d)-.15,h-.18);
      block(a,(base+h)/2,d,4.46,h-base,3.43/steps+.008,k%2?brick:0xa95e48);
      for(const s of sides)block(a+s*2.36,h+.035,d,.31,.42,3.43/steps+.01,stone);
    }
    door(a,y,2.42,2.78,'west',true,wood);
    // Close the foundation and head across just the gap between jambs.
    if(store&&offset){
      const [dx,,dz]=point(a,y,0),Y=offset.y+y;
      for(const [lo,hi] of [[-Infinity,Y],[Y+2.78,offset.y+top]])
        store.add(solid(dx+offset.x,dz+offset.z,1.17,.18,yaw,lo,hi,'smooth',{noGrip:true}));
    }
    // The lit pendant and twin outer rails are visible in the two UC
    // photographs. Follow the existing stair pitch, keeping its full width.
    block(a,deck-.285,1.01,.19,.18,.19,brass);
    block(a,deck-.46,1.01,.27,.17,.27,LANTERN);
    const rails=miniature();
    for(const s of sides){
      const c=a+s*2.36;
      const rail=d=>point(c,y+.92-rise*((d-2.37)/3.43-.5/steps),d);
      rails.rod(metal,rail(2.37),rail(5.8),.035);
      for(let k=0;k<steps;k++){
        const d=2.37+3.43*(k+.5)/steps,h=y-rise*k/steps;
        if(k%4===0||k===steps-1)block(c,h+.55,d,.063,.72,.063,metal);
        if(store&&offset){
          const [px,,pz]=point(c,h,d);
          store.add(solid(offset.x+px,offset.z+pz,.155,3.43/steps/2,yaw,
            offset.y+h-.2,offset.y+h+.955,'smooth',{noGrip:true}));
        }
      }
    }
    if(parent)rails.mesh(parent);
    if(deck-y>3.55)light(a,y+3.23,2.42,.65,.26,5,1,wood);
    for(const s of sides){
      planter(a+s*3.55,3.87,1.65);
      for(const da of [1.76,2.39]){
        const c=a+s*da;
        block(c,y+.19,1.79,.64,.38,.69,shade,true);
        block(c,deck-.22,1.79,.71,.33,.71,ivory);
        // Tapered limestone shafts, with a faceted shadow on the returns.
        const shaft=(j,r,h)=>point(c+r*Math.cos(j*Math.PI/6),h,1.79+r*Math.sin(j*Math.PI/6));
        for(let j=0;j<12;j++)quad(shaft(j,.28,y+.38),shaft(j,.23,deck-.38),
          shaft(j+1,.23,deck-.38),shaft(j+1,.28,y+.38),stone);
      }
      block(a+s*2.65,deck+.55,1.12,.07,.98,.07,metal);
      block(a+s*2.65,deck+1.14,1.12,.08,.08,2.23,metal);
    }
    block(a,deck,1.12,5.96,.39,2.49,stone,true);
    // Keep the backing in the structural batch with the balcony when trim
    // fades out. Extra depth goes into the deck, preserving the outer face.
    title(a,deck-.055,2.4,4.15,'HAVILAND HALL',.21,.005);
    for(let j=-13;j<=13;j++)block(a+j*.204,deck+.67,2.21,.044,.95,.054,metal);
    for(const h of [.32,1.14])block(a,deck+h,2.21,5.42,.08,.09,metal);
    return true;
  }

  // UC records and the photographs in each page gallery establish the
  // entrances and materials. Bay counts, back walls, planting, ramp length,
  // soffit depths and the distribution of partly buried floors are estimates.
  // https://odac.berkeley.edu/navigating-cal/buildings/mccone-hall
  if(key==='mccone'){
    const south=i===5,west=i===9,a=south?anchor(6):west?anchor(10):0;
    const fixedGlass=mcconeExterior(b,{i,parent,doorOwner,store,offset,ground,grade,point,yaw,top,half,a});
    if(!south&&!west)return true;
    if(south){
      // The ramp meets the landing on its open side. Keep the toe approach
      // and stair runout clear, with no legacy posts or ghost rail contacts.
      mcconeEntry(b,{a,point,grade,block,light:fixedGlass,quad,yaw,store,offset,
        planter:(u,d,w)=>planter(u+(u-a>10?.9:0),d,w)});
      return true;
    }
    // Path 510, west entrance.
    const y=grade(a),span=8.34;
    door(a,y,2.21,2.46,'west',false);
    block(a,y+3.1,1.43,span,.24,3.07,stone,true);
    block(a,y+2.94,2.91,span,.11,.15,metal);
    // The west facade above this canopy belongs to the terrace bay.
    for(const s of sides)block(a+s*(span/2-.25),y+1.51,2.42,.42,3.02,.46,stone,true);
    return true;
  }

  // https://odac.berkeley.edu/wayfinding/campus-buildings/moffitt-library
  // South level-three doors, strip windows, massive horizontal projecting
  // concrete edges and open supports. Only the south bank is a public entry.
  if(key==='moffitt'){
    const south=i===2,a=south?anchor(3):0;
    const y=grade(a);
    band(top-.16,.32,1.46,stone);
    band(top-.39,.14,1.17,shade);
    bays(-half+.36,half-.36,5.82,(c,w,j)=>{
      const low=grade(c,1);
      for(let k=0;k<5;k++){
        const h=top-3.34*(k+1);
        if(h+1.2<low)break;
        if(south&&Math.abs(c-a)<8.6&&h<y+3.51)continue;
        block(c,h+.39,.61,w+.025,.79,1.55,0xc4b9a5,true);
        block(c,h+.86,.76,w,.12,1.62,ivory);
        if(j%6===0){
          block(c,h+1.97,.22,w-.05,2.03,.54,shade);
        }else{
          light(c,h+1.96,w-.21,1.82,.22,4,1);
          block(c,h+2.94,.47,w,.14,1.06,metal);
        }
      }
      if(!south||Math.abs(c-a)>8.6)
        block(c-w/2,(top+low)/2,.77,.44,top-low,1.03,stone,true);
    });
    if(south){
      // Paths 41 and 140 converge at rim 3.
      for(const s of [-1,0,1])door(a+s*3.28,y,2.88,2.54,'south',s===0);
      block(a,y+3.13,1.88,16.86,.46,4.03,shade,true);
      block(a,y+3.54,3.78,16.92,.65,.38,stone);
      light(a,y+4.28,16.29,.61,3.68,11,1);
      title(a,y+3.51,4.01,4.64,'MOFFITT LIBRARY');
      for(const s of sides){
        block(a+s*6.45,y+1.51,3.15,.83,3.02,.83,stone,true);
        for(let k=0;k<4;k++){
          const c=a+s*(5.15+k*.22);
          block(c,y+1.32,.43,.092,2.64,.49,metal);
        }
        planter(a+s*7.5,4.84,2.85);
      }
    }
    return true;
  }

  // https://odac.berkeley.edu/navigating-cal/buildings/hesse-hall
  // North grade entry, rusticated pale returns, tall timber leaves and
  // square transom lights. No mapped north path split; centre is inferred.
  if(key==='hesse'){
    if(i===1||i===4)return true; // Party walls with O'Brien and McCone.
    band(top-.14,.28,.41,stone);
    band(top-.37,.17,.26,shade);
    // UC Berkeley BEP p27 (2016) shows three north exits in thirds.
    // ODAC 0372 and 0373: rustication, divided leaves and high transom.
    // Only the centre bay has confirmed public entry at grade.
    bays(-half+.36,half-.36,i===0?12.1:7.1,(c,w,j)=>{
      const y=grade(c),high=top-y;
      for(const s of sides){
        const p=c+s*(w/2-.42);
        for(let h=top-.76;h>y-.32;h-=.54)block(p,h,.12,.73,.49,.3,stone);
      }
      if(i===0){
        const primary=j===1,width=j===2?2.4:3.27;
        const h=Math.max(2.87,Math.min(j===2?4.06:5.25,high-1.81));
        const col=j===2?4:6,pitch=width/col;
        if(primary){
          const [x,,z]=point(c,y,0),entry={x,z,length:2.4,normal:yaw,primary:true,
            glazedEntry:true,hesseSill:y,doorType:'hinged'};
          b.doors.push(entry);
          b.entry={...entry,id:'cal-hesse-north',side:'north',approach:5,evidence:'UC BEP p27 and ODAC 0373'};
          title(c+3.04,y+3.13,.2,1.44,'HESSE HALL');
          for(const s of sides)block(c+s*1.96,y+.41,.73,.11,.82,.11,metal,true);
        }
        for(const s of sides)for(let k=0;k<Math.floor((h+.97)/.52);k++){
          block(c+s*(width/2+.39),y+.26+.52*k,.16,.69,.49,.28,stone);
        }
        // A clipped closed proxy behind the swinging leaves. Retain the
        // tall fixed timber panel and divided upper lights above the sill.
        block(c,y+h/2,.12,width,h,.16,wood);
        for(let n=0;n<col;n++)for(let r=0;r<7;r++){
          const x=c+(n+.5-col/2)*pitch,t=y+(r+.5)*h/7;
          block(x,t,.214,pitch-.082,h/7-.09,.05,0x553322);
          block(x,t,.253,pitch-.145,h/7-.16,.039,r>1?pane:wood);
        }
        if(j!==2)light(c,y+h+.58,width,1.05,.18,7,3,ivory);
        if(primary){
          block(c,y+h+.03,.41,.2,.16,.28,metal);
          block(c,y+h-.065,.47,.16,.04,.15,LANTERN);
        }
      }else if(high>3.3){
        light(c,top-1.96,w*.53,1.89,.16,5,3,stone);
        block(c,top-3.06,.21,w*.6,.15,.47,ivory);
        if(high>6.6)light(c,top-4.82,w*.53,2.19,.15,4,4,stone);
      }
    });
    return true;
  }

  // https://odac.berkeley.edu/navigating-cal/buildings/obrien-hall
  // Glass stair wall, sparse punched openings, bronze entrance. UC describes
  // east access in the breezeway. Its surveyed tie is actually at the SE
  // return (rim 4–5, campus building 88). Leave the breezeway itself alone.
  if(i===7)return true;
  band(top-.14,.28,.36,shade);
  const stair=i===0||i===3,entry=i===3?(anchor(4)+anchor(5))/2:0;
  bays(-half+.23,half-.23,stair?3.08:5.4,(c,w,j)=>{
    const low=grade(c);
    if(stair)block(c-w/2,(top+low)/2,.29,.17,top-low,.58,metal);
    for(let k=0;k<6;k++){
      const h=top-1.84-k*3.18;
      if(h<low+.94)break;
      if(i===3&&Math.abs(c-entry)<3.61&&h<grade(entry)+4.15)continue;
      if(stair){
        light(c,h,w-.24,2.94,.18,2,3);
        block(c,h-1.5,.37,w,.16,.29,shade);
      }else if((j+k)%3!==1){
        light(c,h,w*.58,1.28,.14,3,1,stone);
        block(c,h-.83,.18,w*.63,.13,.39,ivory);
      }
    }
  });
  if(i===3){
    const y=grade(entry);
    door(entry,y,2.77,2.58,'southeast',true);
    light(entry,y+3.06,3.14,.66,.25,3,1);
    for(const s of sides)light(entry+s*2.12,y+1.72,1.06,3.27,.23,1,2);
    title(entry,y+3.85,.57,4.22,"O'BRIEN HALL");
  }
  return true;
}
