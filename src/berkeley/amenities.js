import {athletics} from './athletics.js';
import {winding,shopDoorOffset,shopElevation} from './shops.js';
import {display} from './displays.js';
// Fit equipment inside the mapped polygon. Use its long edge for orientation.
export function layout(ring,inside){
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
    for(const [p,q] of paths){
      const dx=p-a,dz=q-c;
      if(Math.abs(dx)>45||Math.abs(dz)>45||dx*nx+dz*nz<0)continue;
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
export function storefront(b,{ground,box,put,quad,sheet}){
  const {a,c,nx,nz,l,yaw}=b.front;
  const y=ground(a,c),w=Math.min(l-.6,7.4),h=Math.min(3.45,b.eave-y-.56);
  if(h<2.45)return;
  const point=(u,v,d)=>[a+nz*u+nx*d,y+v,c-nx*u+nz*d];
  const piece=(u,v,d,width,height,depth,color)=>box(...point(u,v,d),width,height,depth,yaw,color);
  const {type,tint,stock=type,cover,service,pane}=b.theme;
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
  piece(0,(.12-drop)/2,.4,w-.13,.12+drop,.86,'#8f8277');
  // Deep frames, a recessed warm shop window and a continuous stone sill.
  piece(0,h*.47,.38,w,h*.94,.25,wood);
  piece(0,h*.48,.54,w-.24,h*.82,.13,cafe?'#653343':'#65414b');
  // Keep the sill and outer posts with the permanent frame.
  if(b.theme.estimated){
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
  if(b.theme.estimated){
    // Permanent frame. Only the two inset panes and closed leaves are
    // replaced at entry. All distant details fit inside those openings.
    const {edge,inner,lo,hi,lit,windows}=shopElevation(b,y);
    const glass=lit?'#d9b28b':'#617789',oak='#633e2c';
    for(const side of [-1,1]){
      piece(side*1.39,1.38,.33,.38,2.76,.72,wood);
      face(side*.6,1.38,.622,1.198,2.75,oak);
      face(side*.6,.68,.63,.94,1.06,'#a86940');
      face(side*.6,1.975,.63,.94,1.21,glass);
      face(side*.16,1.13,.645,.05,.34,brass);
      if(!windows)continue;
      const span=edge-inner,mid=side*(edge+inner)/2,cy=(lo+hi)/2;
      piece(side*edge,cy,.33,.095,hi-lo+.1,.72,wood);
      for(const level of [lo,hi])piece(mid,level,.33,span+.08,.09,.72,wood);
      // Keep the ceiling shade and low counter inside the glazing.
      face(mid,cy,.63,span-.01,hi-lo-.01,glass);
      face(mid,hi-(hi-lo)*.12,.635,span-.02,(hi-lo)*.22,lit?'#b68c6e':'#415774');
      face(mid,lo+(hi-lo)*.15,.64,span-.02,(hi-lo)*.28,wood);
      face(mid,lo+(hi-lo)*.29,.645,span-.02,.047,tint);
      if(span>.78){
        const top=lo+(hi-lo)*.29+.024;
        if(cafe||stock==='bakery'||food){
          face(mid+side*span*.18,top+.08,.647,.12,.16,cream);
          face(mid-side*span*.13,top+.045,.647,span*.25,.09,stock==='bakery'?'#c4773e':brass);
        }else{
          for(const k of [-1,0,1]){
            const height=(hi-lo)*(.13+((seed>>>((k+1)*3))%4)*.04);
            face(mid+k*span*.23,top+height/2,.647,span*.16,height,k?tint:wood);
          }
        }
      }
      if(edge>3.45)piece(mid,cy,.71,.064,hi-lo,.075,wood);
    }
  }else{
    // Recess the lit back wall behind the hand-built displays and counter.
    const corner=(u,v)=>point(u,v,.627);
    const a0=corner(.19-w/2,.42),a1=corner(w/2-.19,.42),a2=corner(w/2-.19,h-.28),a3=corner(.19-w/2,h-.28);
    sheet.v.push(...a0,...a1,...a2,...a0,...a2,...a3);
    sheet.uv.push(.753,.253,.997,.253,.997,.497,.753,.253,.997,.497,.753,.497);
    // Keep a single batched window and vary the existing atlas sample.
    // No illuminated merchandise shelves behind every restaurant.
    if(pane!=null)for(let i=sheet.uv.length-12;i<sheet.uv.length;i+=2){
      sheet.uv[i]+=(pane%4-3)*.25;sheet.uv[i+1]+=(2-(pane>>2))*.25;
    }
    const cool=stock==='devices'||stock==='salon'||stock==='jewelry';
    if(cool)for(let i=sheet.uv.length-11;i<sheet.uv.length;i+=2)sheet.uv[i]+=.25;
    const shade=dessert?[.98,.91,.96]:grill?[.61,.84,.78]:dining?[.83,.52,.32]:
      noodle?[.87,.66,.45]:cool?[.52,.65,.69]:[.72,.64,.55];
    for(let i=0;i<6;i++)sheet.c.push(...shade);
    const door=shopDoorOffset(b);
    // Keep the threshold and clear width consistent with room entry.
    piece(door,h*.44,.69,1.25,h*.88,.15,grill||noodle?wood:tint);
    const paneH=h*(grill||dessert ? .67 : dining ? .49 : .39),paneY=h*(grill||dessert ? .46 : .55);
    piece(door,paneY,.8,.94,paneH,.09,grill?'#88aca5':dessert?'#c3dbe1':'#ffda8a');
    if(grill||dessert)piece(door,h*.31,.87,.96,.07,.06,wood);
    else piece(door,paneY,.87,.06,paneH,.06,wood);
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
