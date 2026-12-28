// Haviland and the academic buildings beyond the East Asian Library.
// Pairing ledger, recorded before photo review. Zero-based campus.json building,
// model.json building, centre, rim size. Neither array is reordered or rewritten.
// East Asian (12/11), McLaughlin and North Gate already have dedicated art.
// Wellman and Giannini are outside this set. Preserve other authored overrides.
import {surveyRoof} from './surveyRoof.js';
import {box as solid} from '../climb/solids.js';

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

export function havilandArt(b,{i,ring,sign,ground,box,quad,signs,store,offset}){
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
    box(px,y,pz,w,h,t,yaw,color);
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
    const entry={x:px,z:pz,length:w,normal:yaw,primary};
    // Preserve the drawn sill. At the west portico the stair landing
    // is raised above the terrain used by ordinary street entrances.
    if(key==='haviland')entry.havilandSill=y;
    b.doors.push(entry);
    if(primary)b.entry={...entry,id:'cal-'+key+'-'+side,side,approach:key==='haviland'?10:5,
      evidence:key==='hesse'||key==='obrien'?'estimated from campus entrance description':'surveyed path endpoint'};
    block(a,y+h/2,.15,w+.34,h+.2,.35,finish);
    for(const s of sides){
      const c=a+s*w/4;
      block(c,y+h*.49,.34,w*.47,h*.96,.105,finish===wood?0x80503c:0x565551);
      light(c,y+h*.62,w*.39,h*.61,.42,1,finish===wood?3:1,finish);
      block(a+s*.14,y+1.06,.62,.055,.49,.085,brass);
    }
  }
  function title(a,y,d,w,name){
    // signs.js applies projection from the wall origin, including the plaque depth.
    const [px,,pz]=point(a,y,0);
    block(a,y,d-.07,w,.52,.14,metal);
    signs.push({name,engraved:true,theme:{tint:'#efe2c1'},plaque:y,projection:d+.025,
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
    title(a,deck-.055,2.4,4.15,'HAVILAND HALL');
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
    band(top-.13,.26,.29,shade);
    band(top-.32,.12,.17,metal);
    // East wall meets Hesse. Keep the exposed upper rows above its roof.
    bays(-half+.22,half-.22,3.63,(c,w)=>{
      const low=grade(c);
      if(i!==2)block(c-w/2,top-(top-low)/2,.055,.065,top-low,.145,shade);
      for(let k=0;k<7;k++){
        const y=top-1.97-3.22*k;
        if(y<low+1.17||(i===2&&y<12.6))break;
        if((south||west)&&Math.abs(c-a)<5.32&&y<grade(a)+4.43)continue;
        light(c,y,Math.min(w*.52,1.73),1.69,.12,2,2);
        block(c,y-.97,.17,w*.56,.1,.39,shade);
      }
    });
    if(!south&&!west)return true;
    // Paths 1596 (south) and 510 (west) hit the surveyed splits.
    const y=grade(a),span=south?9.72:8.34;
    door(a,y,2.21,2.46,south?'south':'west',south);
    block(a,y+3.1,1.43,span,.24,3.07,stone,true);
    block(a,y+2.94,2.91,span,.11,.15,metal);
    title(a,y+3.16,3.03,3.47,'MCCONE HALL');
    // McCone south balcony, ODAC south approach. Estimated rail dimensions.
    // Keep the narrow pickets decorative. Three continuous guard contacts.
    if(south){
      const floor=y+3.22,rail=0x817e75,run=span/2-.1;
      const guard=(u,d,w,t)=>{
        if(!store||!offset)return;
        const [x,,z]=point(u,0,d);
        store.add(solid(x+offset.x,z+offset.z,w/2,t/2,yaw,
          floor+offset.y,floor+offset.y+1.04,'wall',{noGrip:true}));
      };
      for(const h of [.12,1.01])block(a,floor+h,2.87,2*run,.06,.06,rail);
      guard(a,2.87,2*run,.075);
      for(let j=0;j<=48;j++)block(a+run*(j/24-1),floor+.49,2.87,j%6?.023:.052,.98,.04,rail);
      for(const side of sides){
        const u=a+side*run;
        guard(u,1.51,.075,2.72);
        for(const h of [.12,1.01])block(u,floor+h,1.51,.06,.06,2.72,rail);
        for(let j=0;j<14;j++)block(u,floor+.49,.15+j*2.72/14,.04,.98,j%7?.023:.052,rail);
      }
    }
    for(const s of sides){
      light(a+s*2.59,y+1.59,2.36,2.42,.22,2,1);
      block(a+s*(span/2-.25),y+1.51,2.42,.42,3.02,.46,stone,true);
    }
    if(west){
      // Projecting glazed landing above the ground-floor recess.
      block(a,y+6.19,1.39,span,.26,3.02,stone,true);
      light(a,y+4.68,span-.38,2.6,2.81,7,2);
      for(const s of sides)block(a+s*(span/2-.12),y+4.71,1.45,.16,2.89,2.9,pane);
    }else{
      const far=grade(a,6.4)+.04;
      quad(point(a-1.28,y+.05,.58),point(a-1.28,far,6.4),
        point(a+1.28,far,6.4),point(a+1.28,y+.05,.58),shade);
      for(const s of sides){
        planter(a+s*3.28,4.07,2.74);
        for(let j=0;j<=4;j++){
          const d=.58+5.82*j/4,h=y+.05+(far-y-.05)*j/4;
          block(a+s*1.29,h+.44,d,.057,.88,.057,metal);
          if(j<4)block(a+s*1.29,h+.88+(far-y-.05)/8,d+.7275,.07,.07,1.49,metal);
        }
      }
    }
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
    bays(-half+.36,half-.36,7.1,(c,w,j)=>{
      const y=grade(c),high=top-y;
      for(const s of sides){
        const p=c+s*(w/2-.42);
        for(let h=top-.76;h>y-.32;h-=.54)block(p,h,.12,.73,.49,.3,stone);
      }
      const gate=i===0&&j%2===0;
      if(gate){
        const primary=Math.abs(c)<.5;
        const h=Math.max(2.33,Math.min(3.63,high-1.76));
        door(c,y,2.67,h,'north',primary,wood);
        light(c,y+h+.61,2.72,.91,.25,6,2,ivory);
        if(primary){
          title(c+2.16,y+1.63,.2,1.38,'HESSE HALL');
          for(const s of sides)block(c+s*1.77,y+.4,.83,.17,.8,.17,metal,true);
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
