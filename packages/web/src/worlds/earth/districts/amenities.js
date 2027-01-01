import {athletics} from './athletics.js';
import {winding,shopDoorOffset,shopElevation} from './shops.js';
import {display} from './displays.js';
// Fit equipment inside the mapped polygon. Use its long edge for orientation.
export function layout(ring,inside){
  // Point amenities and streamed placeholders have no equipment footprint.
  if(!Array.isArray(ring)||ring.length<3||!ring.every(p=>p&&Number.isFinite(p[0])&&Number.isFinite(p[1])))return;
  let longest=0,angle=0;
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],length=Math.hypot(u-x,v-z);
    if(length>longest){longest=length;angle=Math.atan2(z-v,u-x)}
  }
  const c=Math.cos(angle),s=Math.sin(angle);
  const a=ring.map(([x,z])=>x*c-z*s),b=ring.map(([x,z])=>x*s+z*c);
  const mid=l=>(Math.max(...l)+Math.min(...l))/2;
  const x=mid(a)*c+mid(b)*s,z=mid(b)*c-mid(a)*s;
  let w=(Math.max(...a)-Math.min(...a))*.46,d=(Math.max(...b)-Math.min(...b))*.46;
  if(!inside(x,z,ring))return;
  const valid=()=>[-1,0,1].every(i=>[-1,0,1].every(j=>inside(x+i*w*c+j*d*s,z-i*w*s+j*d*c,ring)));
  while(Math.min(w,d)>2&&!valid()){w*=.83;d*=.83}
  if(Math.min(w,d)<=2)return;
  return {x,z,w:Math.max(w,d),d:Math.min(w,d),angle:angle+(d>w?Math.PI/2:0)};
}

export function recreation(site,kit){
  const {box,quad,put,ground,inside}=kit;
  if(site.kind==='track')return athletics(site,kit);
  const fit=layout(site.ring,inside);
  if(!fit)return;
  if(site.kind==='pitch')return athletics(site,kit,fit);
  const {x,z,angle}=fit,c=Math.cos(angle),s=Math.sin(angle);
  const w=Math.min(65,fit.w),d=Math.min(40,fit.d);
  const point=(i,j,h=0)=>{const a=x+i*c+j*s,b=z-i*s+j*c;return [a,ground(a,b)+h,b]};
  const piece=(i,j,h,width,height,depth,color)=>box(...point(i,j,h),width,height,depth,angle,color);
  function patch(i,j,u,v,col,h=.07){
    const nx=Math.ceil((u-i)/3),nz=Math.ceil((v-j)/3);
    for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){
      const left=i+(u-i)*a/nx,right=i+(u-i)*(a+1)/nx,top=j+(v-j)*b/nz,bottom=j+(v-j)*(b+1)/nz;
      quad(point(left,top,h),point(left,bottom,h),point(right,bottom,h),point(right,top,h),col);
    }
  }
  if(site.kind==='playground'){
    patch(-w,-d,w,d,'#d5a570');
    const wood='#874b3d',gold='#ffb841',mint='#248f94',red='#d4544a';
    const a=-Math.min(3,w*.47);
    for(const i of [-.72,.72])for(const j of [-.72,.72])piece(a+i,j,1.32,.13,2.56,.13,wood);
    piece(a,0,1.46,1.65,.2,1.65,mint);
    for(let k=0;k<4;k++)piece(a,0,2.64+.19*k,2.15-.45*k,.21,2.15-.45*k,k%2?red:'#ed7951');
    for(let k=0;k<6;k++)piece(a-.93,-.02,.24+k*.21,.48,.09,1.06,gold);
    // Inclined chute and contrasting side rails.
    const ramp=(t,j)=>point(a+.76+2.32*t,j,1.56-1.39*t*t*(3-2*t));
    for(let i=0;i<10;i++){
      const u=i/10,v=(i+1)/10;
      quad(ramp(u,-.44),ramp(u,.44),ramp(v,.44),ramp(v,-.44),'#48bfd0');
      for(const j of [-.46,.46])piece(a+.88+2.32*u,j,1.6-1.38*u*u*(3-2*u),.26,.19,.1,mint);
    }
    if(w>5){
      for(const i of [2.1,5])piece(i,0,1.41,.17,2.7,.17,red);
      piece(3.55,0,2.8,3.28,.2,.22,gold);
      for(const i of [2.9,4.2]){
        for(const k of [-.33,.33])piece(i+k,0,1.7,.046,2.12,.046,wood);
        piece(i,0,.64,.83,.14,.41,mint);
      }
    }
    if(d>3.4)put('bench',...point(0,-d+.65,.09),angle,1,1,1,wood);
  }
}

// A facade faces the nearest street when one is mapped in its block.
// Use coincident, opposite edges of separate footprints. A close parallel
// street or a gap between detached houses is not a shared wall.
export function sharedWalls(shells){
  const edges=new Map();
  for(const b of shells){
    if(b.lift||b.model||b.profile||b.authored||b.campusArt||b.tiered||b.part||b.heritage||
       b.stepped||b.surveyHeight||b.rim[0].length>96)continue;
    const r=b.rim[0],sign=winding(r);
    for(let i=0;i<r.length;i++){
      const [x,z]=r[i],[u,v]=r[(i+1)%r.length];
      if((x-u)**2+(z-v)**2<4)continue;
      const a=Math.round(x*20)+','+Math.round(z*20),c=Math.round(u*20)+','+Math.round(v*20);
      const key=sign>0?a+'/'+c:c+'/'+a,reverse=sign>0?c+'/'+a:a+'/'+c;
      const other=edges.get(reverse);
      if(other&&other.b!==b){
        (b.shared??=new Map()).set(i,other.b.eave);
        (other.b.shared??=new Map()).set(other.i,b.eave);
      }else edges.set(key,{b,i});
    }
  }
}
export function frontage(b,paths){
  const rim=b.rim[0],sign=winding(rim);let best=-Infinity,front;
  const ordinary=!b.lift&&!b.part&&!b.model&&!b.authored&&!b.campusArt&&!b.profile&&!b.tiered;
  for(let i=0;i<rim.length;i++){
    const [x,z]=rim[i],[u,v]=rim[(i+1)%rim.length],l=Math.hypot(u-x,v-z);
    if(l<(ordinary?3.2:4.5))continue;
    const a=(x+u)/2,c=(z+v)/2,nx=sign*(v-z)/l,nz=sign*(x-u)/l;
    let distance=45;
    // Either axis bounds the distance from below. As the nearest
    // lane improves, skip the other coordinate and norm where possible.
    for(const path of paths){
      const dx=path[0]-a;
      if(Math.abs(dx)>distance)continue;
      const dz=path[1]-c;
      if(Math.abs(dz)>distance||dx*nx+dz*nz<0)continue;
      distance=Math.min(distance,Math.hypot(dx,dz));
    }
    // A mapped entrance is often a vertex on an otherwise straight wall.
    // Check the adjoining segment before treating it as a usable threshold.
    let entrance;
    if(ordinary&&b.mappedEntry){
      const [px,pz]=b.mappedEntry,dx=(u-x)/l,dz=(v-z)/l;
      const d=(px-x)*dx+(pz-z)*dz;
      const continuation=(j,a,c,s)=>{
        const [q,r]=rim[(j+rim.length)%rim.length];
        return s*((q-a)*dx+(r-c)*dz)>1.55&&Math.abs((q-a)*nx+(r-c)*nz)<.14;
      };
      if(d>=-.04&&d<=l+.04&&Math.abs((px-x)*nx+(pz-z)*nz)<.6&&
         (d>=1.5||continuation(i-1,x,z,-1))&&(l-d>=1.5||continuation(i+2,u,v,1)))
        entrance=Math.max(0,Math.min(l,d));
    }
    const score=Math.min(l,18)*.6-distance+(entrance==null?0:200)-(b.shared?.has(i)?80:0);
    if(score>best){best=score;front={i,a,c,nx,nz,l,entrance,yaw:Math.atan2(nx,nz),nearPath:distance<45}}
  }
  return front;
}
export function storefront(b,{ground,box,put,quad,glassSheet,space,doorType,geoCoords}){
  const {a,c,nx,nz,l,yaw}=b.front;
  const y=ground(a,c),w=Math.min(l-.6,7.4),h=Math.min(3.45,b.eave-y-.56);
  if(h<2.45)return;
  const point=(u,v,d)=>[a+nz*u+nx*d,y+v,c-nx*u+nz*d];
  const piece=(u,v,d,width,height,depth,color)=>box(...point(u,v,d),width,height,depth,yaw,color);
  const {type,tint,stock=type,cover,service}=b.theme;
  const face=(u,v,d,w,h,color)=>{
    const l=u-w/2,r=u+w/2,b=v-h/2,t=v+h/2;
    quad(point(l,b,d),point(r,b,d),point(r,t,d),point(l,t,d),color);
  };
  const dining=service==='dining',grill=service==='grill',dessert=service==='dessert';
  const noodle=service==='noodle',food=!!service;
  const cream='#fff0d1',wood=b.theme.frame||'#603844',brass=cover==='fascia'?'#c9c2ad':'#dda447';
  let seed=17;
  for(const letter of b.name||type)seed=(seed*31+letter.charCodeAt(0))>>>0;
  const cafe=type==='coffee',curtain=cover?cover==='curtain':type==='noodles'||type==='tea'&&b.design==='court';
  const canopy=!curtain&&(cover?cover!=='fascia':!['books','pharmacy','bike'].includes(type));
  const reach=Math.max(.98,Math.min(b.front.space-.15,canopy?1.85:1.28));
  // A level sill projects beyond the wall. Support its downhill end on
  // the terrain without raising the doorway or blocking the public walk.
  let low=y;
  for(const u of [-w/2,0,w/2]){
    const [x,,z]=point(u,0,.85);
    const grade=ground(x,z);
    if(Number.isFinite(grade))low=Math.min(low,grade);
  }
  const drop=Math.min(3,y-low)+.08;
  const sill=space?.sill??.12;
  piece(0,(sill-drop)/2,.4,w-.13,sill+drop,.86,'#8f8277');
  const solidDoor=/^(garage|overhead|loading|service|solid|wood|metal|emergency|exit)$/i.test(
    b.doorType??b.listing?.door??doorType??'');
  const top=b.theme.estimated?Math.max(space?.hi??shopElevation(b,y).hi,sill+2.76):h-.28;
  if(h>top)piece(0,(top+h)/2,.38,w,h-top,.25,wood);
  // Keep the sill and outer posts with the permanent frame.
  if(b.theme.estimated&&!b.front.displayOnly){
    // Leave the threshold clear even while the moving door is unloaded.
    const span=w/2-1.2;
    for(const side of [-1,1]){
      piece(side*(1.2+(span-.08)/2),.21,.7,span-.08,.39,.32,tint);
      piece(side*(1.2+span/2),.44,.79,span,.07,.54,cream);
    }
  }else{
    piece(0,.21,.7,w-.16,.39,.32,tint);
    piece(0,.44,.79,w,.07,.54,cream);
  }
  for(const side of [-1,1]){
    piece(side*(w/2-.15),h*.45,.7,.16,h*.9,.19,wood);
    piece(side*(w/2-.15),.29,.74,.26,.54,.34,brass);
  }
  if(b.front.displayOnly){
    const {edge,lo,hi}=shopElevation(b,y);
    if(edge>0&&hi>lo){
      for(const level of [lo,hi])piece(0,level,.33,edge*2,.09,.72,wood);
      for(const s of [-1,1])piece(s*edge/3,(lo+hi)/2,.7,.07,hi-lo,.08,wood);
      if(space)space.glass(0,(lo+hi)/2,edge*2,hi-lo);
      else glassSheet(point(-edge,lo,.63),point(edge,lo,.63),hi-lo,.63);
      // La Tienda on the Boedo sculpture walk. Recess the clothing rails
      // into the outer lights, leaving a full pane clear through the shop.
      if(geoCoords&&b.name==='La Tienda'&&edge>1.7&&hi-lo>1.2){
        const [lat,lon]=geoCoords(a,c);
        if(Math.hypot((lat+34.623505)*111100,(lon+58.416145)*91600)<45){
          const span=edge*2/3-.16;
          // The stock template starts .8 m off center at a .45 m sill.
          const inset=(u,v,d)=>point(u+Math.sign(u)*(edge/3+.08-.8),lo+.05+v-.45,d-.57);
          display('fashion',{seed,quad,point:inset,w:2*(span+1.06),h:hi-lo+1.2,
            piece:(u,v,d,width,height,depth,color)=>
              box(...inset(u,v,d),width,height,depth,yaw,color)});
        }
      }
    }
  }else if(b.theme.estimated){
    // Fitted bays keep their panes and moving leaves in the street batch.
    const {edge,inner,lo,hi,windows}=shopElevation(b,y);
    const oak='#633e2c';
    for(const side of [-1,1]){
      piece(side*1.39,1.38,.33,.38,2.76,.72,wood);
      if(space)space.leaf(-side,oak,brass);
      else{
        if(!solidDoor){
          for(const s of [-1,1])face(side*.6+s*.535,1.38,.622,.13,2.75,oak);
          face(side*.6,.685,.622,.94,1.37,oak);
          face(side*.6,2.67,.622,.94,.18,oak);
        }else face(side*.6,1.38,.622,1.198,2.75,oak);
        face(side*.6,.68,.63,.94,1.06,'#a86940');
        if(!solidDoor)glassSheet(point(side*.6-.47,1.37,.63),point(side*.6+.47,1.37,.63),1.21,.63);
        face(side*.16,1.13,.645,.05,.34,brass);
      }
      if(!windows)continue;
      const span=edge-inner,mid=side*(edge+inner)/2,cy=(lo+hi)/2;
      piece(side*edge,cy,.33,.095,hi-lo+.1,.72,wood);
      for(const level of [lo,hi])piece(mid,level,.33,span+.08,.09,.72,wood);
      if(space)space.glass(mid,cy,span,hi-lo);
      else glassSheet(point(mid-span/2,lo,.63),point(mid+span/2,lo,.63),hi-lo,.63);
      if(edge>3.45)piece(mid,cy,.71,.064,hi-lo,.075,wood);
    }
  }else{
    // Existing counters and displays sit in front of clear, open bays.
    const door=shopDoorOffset(b),finish=grill||noodle?wood:tint;
    for(const [l,r] of [[.19-w/2,door-.625],[door+.625,w/2-.19]]){
      if(r-l>.05)glassSheet(point(l,.48,.627),point(r,.48,.627),top-.48,.627);
    }
    const paneH=h*(grill||dessert ? .67 : dining ? .49 : .39),paneY=h*(grill||dessert ? .46 : .55);
    if(solidDoor)piece(door,h*.44,.69,1.25,h*.88,.15,finish);
    else{
      const lo=paneY-paneH/2,hi=paneY+paneH/2;
      for(const side of [-1,1])piece(door+side*.5475,h*.44,.69,.155,h*.88,.15,finish);
      piece(door,lo/2,.69,.94,lo,.15,finish);
      piece(door,(hi+h*.88)/2,.69,.94,h*.88-hi,.15,finish);
      glassSheet(point(door-.47,lo,.8),point(door+.47,lo,.8),paneH,.8);
    }
    if(!solidDoor&&(grill||dessert))piece(door,h*.31,.87,.96,.07,.06,wood);
    else if(!solidDoor)piece(door,paneY,.87,.06,paneH,.06,wood);
    piece(door+.43,1,.93,.075,.22,.13,brass);
    if(cafe&&door!==0){
      const scale=Math.min(1,(w*.66)/4.2);
      put('coffeeCounter',...point(w*.12,0,1.09),yaw,scale,Math.min(1,h/2.65),.88,'#eeeeee');
      piece(w*.12,h-.92,.77,3.95*scale,.09,.36,wood);
      for(let i=-4;i<=4;i++){
        const u=w*.12+i*.41*scale,r=.14+(i+4)%3*.042;
        piece(u,h-.87+r/2,.79,.22*scale,r,.18,[brass,'#cc8f87',cream][(i+4)%3]);
        piece(u,h-.85+r,.79,.2*scale,.035,.18,wood);
      }
    }else if(food){
      // Side displays sit behind the sill, outside the central door.
      const span=(w-1.88)/2,mid=.71+span/2;
      for(const side of [-1,1]){
        const x=mid*side;
        const panel=(u,v,width,height,depth,color)=>{
          const center=x+u*span*side;
          if(width>=.9&&height>=.4)piece(center,v,depth,width*span,height,.075,color);
          else face(center,v,depth+.0375,width*span,height,color);
        };
        if(dining){
          // Upholstered booths, brass lamps and a divided transom.
          panel(0,.81,.96,.64,.71,'#854332');
          panel(0,1.02,.79,.08,.84,cream);
          panel(0,1.15,.12,.22,.86,'#d1a054');
          panel(0,h-.82,.02,.85,.71,wood);
          panel(0,h-1.21,.28,.18,.78,'#ffce79');
          for(const u of [-.32,.32])panel(u,h*.49,.036,h*.75,.8,wood);
          panel(0,h*.73,1,.09,.86,brass);
        }else if(grill||service==='counter'){
          panel(0,.79,1,.63,.74,grill?'#57756d':wood);
          panel(0,1.13,1,.085,.87,cream);
          panel(0,h-.85,.86,.63,.73,'#253737');
          for(let n=0;n<3;n++)panel(-.1,h-.69-n*.14,.45-n*.065,.036,.8,cream);
          panel(.28,h-.84,.18,.36,.8,brass);
          for(const u of [-.3,0,.3])panel(u,1.26,.19,.17,.78,u?brass:'#984c37');
        }else if(dessert){
          panel(0,.75,1,.56,.74,'#f2ddd0');
          panel(0,1.06,1,.08,.85,'#7eae95');
          for(let j=0;j<3;j++){
            const u=(j-1)*.29;
            panel(u,1.23,.21,.29,.79,['#de7594','#7cae8e','#efb651'][j]);
            panel(u,1.4,.24,.055,.8,cream);
          }
          panel(0,h-.71,1,.13,.82,'#edf4c9');
        }else{
          panel(0,.82,.99,.53,.73,wood);
          panel(0,1.1,1,.09,.82,brass);
          for(const u of [-.33,0,.33]){
            panel(u,h*.48,.025,h*.69,.79,wood);
            panel(u+.12,1.25,.16,.17,.76,cream);
          }
          panel(0,h*.65,1,.08,.84,wood);
        }
      }
    }else display(cafe?'bakery':stock,{piece,quad,point,w,h,seed});
  }
  piece(0,h-.12,.61,w+.08,.2,.84,wood);
  piece(0,h-.24,.8,w,.05,.59,brass);
  if(canopy){
    const count=cover==='canvas'?1:cover==='valance'?3:w>5?11:7;
    for(let i=0;i<count;i++){
      const left=(i/count-.5)*w,right=((i+1)/count-.5)*w,col=i%2?cream:tint;
      quad(point(left,h-.22,.66),point(left,h-.53,reach),point(right,h-.53,reach),point(right,h-.22,.66),col);
      if(cover==='canvas'||cover==='stripe'){
        quad(point(left,h-.53,reach),point(left,h-.69,reach),point(right,h-.69,reach),point(right,h-.53,reach),col);
        continue;
      }
      for(let j=0;j<5;j++){
        const x=k=>left+(right-left)*k/5;
        const lip=k=>point(x(k),h-.66-.1*Math.sin(k*Math.PI/5),reach);
        quad(point(x(j),h-.53,reach),lip(j),lip(j+1),point(x(j+1),h-.53,reach),col);
      }
    }
    piece(0,h-.51,reach-.035,w,.048,.06,brass);
  }else if(curtain){
    piece(0,h-.28,reach,w,.08,.12,wood);
    for(let j=0;j<7;j++){
      const u=(j-3)*w/7;
      piece(u,h-.64,reach,w/7-.034,.69,.04,tint);
      piece(u,h-.91,reach+.027,w/7-.04,.05,.024,cream);
    }
  }else if(food){
    // Respect narrow sidewalks. Change the face of the lintel in place.
    piece(0,h-.26,.77,w+.04,.16,.24,dessert?cream:tint);
    if(noodle||dessert){
      const n=noodle?6:9;
      for(let j=0;j<n;j++)face(((j+.5)/n-.5)*w,h-.49,.915,w/n-.04,noodle ? .44 : .28,
        dessert&&j%2?cream:tint);
    }else if(dining){
      piece(0,h-.39,.85,w,.12,.19,brass);
      piece(0,h-.51,.91,w,.15,.12,tint);
    }else piece(0,h-.36,.88,w,.045,.09,cream);
  }else{
    piece(0,h-.26,reach*.64,w+.14,.18,reach,tint);
    piece(0,h-.34,reach,w,.06,.11,brass);
  }
  for(const side of [-1,1]){
    const u=side*(w/2-.22);
    if(cover==='fascia')piece(u,h-.63,.92,.08,.43,.09,'#ffedd1');
    else put('lantern',...point(u,h-1.15,1.02),yaw,.38,.38,.38,tint);
    if(b.front.space<2.9||w<5.7)continue;
    const [px,,pz]=point(u*.74,0,2.1),py=ground(px,pz);
    if(Math.abs(py-y)>.32)continue;
    if(cafe||type==='tea'){
      put('table',px,py,pz,yaw,.54,.9,.82,wood);
      put('vase_tall',px,py+.74,pz,yaw,.48,.48,.48,cream);
    }else if(type==='florist')put('bush_flowers',px,py,pz,yaw,.7,.75,.7,'#68a04c');
    else if(type==='bar')put('barrel',px,py,pz,yaw,.78,.78,.78,wood);
  }
}
