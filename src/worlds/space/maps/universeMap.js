import * as T from 'three';
import {LY} from '../objects/models.js';
import {HORIZON,loadGalaxies,loadBeacons} from '../astronomy/universe.js';
import {mapCaption} from './planetMap.js';
import {t,locale} from '../../../i18n.js';

// Orthographic projection of present-day catalogue coordinates. The screen
// plane passes through Earth. The horizon is the limb of a sphere, so a
// point on the rim has an unambiguous direction even after a rotation.
const clamp=T.MathUtils.clamp;
const radius=55000*LY,hostSpan=200000*LY;
const shell=5e6*LY;
const lightYears=new Intl.NumberFormat(locale,{notation:'compact',maximumFractionDigits:2});
function basis(yaw,pitch){
  const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch);
  return [new T.Vector3(c,0,-s),new T.Vector3(-s*b,a,-c*b)];
}
function face(v,yaw){
  return Math.atan2(-v.x*Math.sin(yaw)-v.z*Math.cos(yaw),v.y);
}
export function universeMap(signal,invalidate,label,addCatalog){
  const eye=new T.Vector3(),earth=new T.Vector3();
  const hits=[],shells=new Map();
  let northAngle=0;
  let catalog=[],pending=false,retry=0,local=[],host,core,ring,used=0,miniDirty=true,level=0;
  let sample,sampleRetry=0,releaseTimer,controller;
  const release=()=>{
    clearTimeout(releaseTimer);
    controller?.abort();controller=null;
    hits.length=used=0;shells.clear();catalog=[];addCatalog([]);
  };
  signal.addEventListener('abort',release,{once:true});
  function hide(){
    clearTimeout(releaseTimer);
    if(!signal.aborted&&(pending||catalog.length))releaseTimer=setTimeout(release,15000);
  }
  function request(){
    clearTimeout(releaseTimer);
    if(signal.aborted||pending||catalog.length||performance.now()<retry)return;
    pending=true;
    const request=controller=new AbortController();
    loadGalaxies(request.signal).then(rows=>{
      if(request.signal.aborted)return;
      catalog=rows;miniDirty=true;
      // Use radial shells to avoid checking every survey galaxy when
      // looking up the local host or projecting a zoomed-in view.
      for(const body of catalog){
        const i=Math.floor(body.center.length()/shell);
        if(!shells.has(i))shells.set(i,[]);
        shells.get(i).push(body);
      }
      addCatalog(rows);invalidate();
    }).catch(()=>{if(!request.signal.aborted)retry=performance.now()+15000;}).finally(()=>{pending=false;});
  }
  function update(entries,observer,layer){
    level=layer;
    eye.copy(observer);
    earth.copy(entries.find(q=>q.body.id==='Earth').v);
    if(!level){host=null;return;}
    core=entries.find(q=>q.body.id==='Sagittarius A*')?.body;
    local=entries.filter(q=>q.body.center||q.body.id==='Sun');
    miniDirty=true;host=null;
    if(level!==2)return;
    if(!sample&&performance.now()>sampleRetry){
      sampleRetry=performance.now()+15000;
      loadBeacons(signal).then(rows=>{sample=rows;miniDirty=true;}).catch(()=>{});
    }
    // The catalogue has centres, not measured galaxy boundaries. The
    // neighbourhood is a framing choice only and never a collision radius.
    let closest=radius*radius;
    function check(body){
      if(!body.galaxy)return;
      const d=body.center.distanceToSquared(eye);
      if(d<closest){closest=d;host=body;}
    }
    for(const q of local)check(q.body);
    if(sample)for(const body of sample)check(body);
    const i=Math.floor(eye.length()/shell);
    for(let j=i-1;j<=i+1;j++)for(const body of shells.get(j)||[])check(body);
  }
  // The camera controls only the projection. Rebuild the observer-relative
  // vectors at the atlas sampling cadence, never on a pitch, roll or yaw.
  const right=new T.Vector3(1,0,0),up=new T.Vector3(0,1,0),ahead=new T.Vector3(0,0,-1);
  const rotation=new T.Quaternion(),inverse=new T.Quaternion();
  function turn(camera,frame){
    rotation.copy(camera.quaternion);
    if(frame)rotation.premultiply(inverse.copy(frame).invert());
    right.set(1,0,0).applyQuaternion(rotation);
    up.set(0,1,0).applyQuaternion(rotation);
    ahead.set(0,0,-1).applyQuaternion(rotation);
  }

  const surroundings=[];
  function neighborhood(){
    miniDirty=false;
    surroundings.length=0;
    const home=level===1,near=home&&eye.distanceTo(earth)<1e4*LY;
    const span=near?Math.max(35*LY,eye.distanceTo(earth)*1.4):
      home?Math.max(radius*1.5,eye.distanceTo(core.center)*1.15):
      host?hostSpan:Math.min(2*HORIZON,Math.max(1e7*LY,eye.distanceTo(earth)*1.3));
    const anchor=near?earth:host?.center||core.center;
    const candidates=[];
    function point(center){
      const km=center.distanceTo(eye);
      if(km&&km<=span&&center!==anchor)candidates.push({center,km});
    }
    for(const {body,v} of local){
      if(home?body.galaxy:!body.galaxy&&!body.host)continue;
      if(near&&body.id==='Sun')continue;
      point(v);
    }
    if(host){
      const i=Math.floor(eye.length()/shell);
      for(let j=i-1;j<=i+1;j++)for(const b of shells.get(j)||[])point(b.center);
    }else if(!home&&sample)for(const body of sample)point(body.center);
    candidates.sort((a,b)=>a.km-b.km);
    const count=Math.min(42,candidates.length);
    for(let i=0;i<count;i++){
      const {center,km}=candidates[i];
      const r=.2+.224*Math.log1p(100*km/span)/Math.log(101);
      const offset=new T.Vector3().subVectors(center,eye).multiplyScalar(r/km);
      surroundings.push({offset,color:home?'#c5e6ff':'#9df2e8',size:i<6?.024:.012});
    }
    const km=eye.distanceTo(anchor);
    if(km){
      const r=.225+.195*Math.log1p(100*Math.min(1,km/span))/Math.log(101);
      surroundings.unshift({offset:new T.Vector3().subVectors(anchor,eye).multiplyScalar(r/km),
        size:.035,color:'#ffcd75'});
    }
  }

  function mini(ctx,S,solar){
    if(level&&core&&miniDirty)neighborhood();
    const dots=level&&core?surroundings:solar;
    // Tilt the plane of flight into the screen. A contact straight ahead
    // always lies along the gold cursor. A stalk shows its height above
    // or below that plane, so the sign survives a complete camera roll.
    const tilt=.76,lift=.649923;
    ctx.lineWidth=1;
    ctx.strokeStyle='#8ecbf43c';
    ctx.beginPath();
    ctx.moveTo(-.445*S,0);ctx.lineTo(.445*S,0);
    ctx.moveTo(0,-.45*S*tilt);ctx.lineTo(0,.45*S*tilt);
    ctx.stroke();
    for(const k of [.255,.445]){
      const r=k*S;
      ctx.strokeStyle='#8ecbf449';
      ctx.beginPath();ctx.ellipse(0,0,r,r*tilt,0,Math.PI,Math.PI*2);ctx.stroke();
      ctx.strokeStyle='#98dcff8c';
      ctx.beginPath();ctx.ellipse(0,0,r,r*tilt,0,0,Math.PI);ctx.stroke();
    }
    for(let i=dots.length-1;i>=0;i--){
      const {offset,color,size}=dots[i];
      const forward=offset.dot(ahead),elevation=offset.dot(up);
      const x=S*offset.dot(right),base=-S*forward*tilt,y=base-S*elevation*lift;
      const r=S*size;
      ctx.globalAlpha=clamp(.85+1.3*(elevation*tilt-forward*lift),.57,1);
      if(i<7&&Math.abs(base-y)>2.5){
        ctx.strokeStyle=elevation>0?'#96ebffac':'#efc1999c';
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,base);ctx.stroke();
        ctx.fillStyle=ctx.strokeStyle;ctx.fillRect(x-1.45,base-.5,2.9,1);
      }
      ctx.fillStyle=color;
      if(i>=7&&dots!==solar)ctx.fillRect(x-r,y-r,2*r,2*r);
      else{
        ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);
        ctx.strokeStyle='#102338';ctx.stroke();ctx.fill();
      }
    }
    ctx.globalAlpha=1;
    // North is the projected J2000 pole. It rotates independently of the
    // camera-up cursor and retains its previous bearing when viewed end on.
    const vertical=ahead.y*tilt+up.y*lift;
    if(Math.abs(right.y)+Math.abs(vertical)>.001)northAngle=Math.atan2(right.y,vertical);
    return northAngle;
  }

  function draw(ctx,w,h,view){
    request();
    const {yaw,pitch,zoom,anchor,observer,aim,entries,priority,dest,current,date,font,boxes,arrow}=view;
    const origin=entries.find(q=>q.body.id==='Earth').v;
    const center=entries.find(q=>q.body.id==='Sagittarius A*')?.body;
    const [east,north]=basis(yaw,pitch),v=new T.Vector3();
    const outer=Math.max(20,Math.min(w-42,h-82)*.5),R=outer*zoom,k=R/HORIZON;
    let cx=w/2,cy=h/2;
    const focus=anchor?.body?.center;
    if(focus){
      v.subVectors(focus,origin);
      const blend=clamp((zoom-1)/2,0,1);
      cx+=(anchor.x-w/2-k*v.dot(east))*blend;
      cy+=(anchor.y-h/2+k*v.dot(north))*blend;
    }
    ctx.save();ctx.textAlign='left';ctx.font=font;ctx.textBaseline='middle';ctx.lineJoin='round';
    ring={cx,cy,R,east,north,date};
    if(R<Math.max(w,h)*2){
      ctx.lineWidth=1;
      for(const f of [.25,.5,.75,1]){
        ctx.strokeStyle=f===1?'#b7dbffcc':'#99c8ff2c';
        ctx.beginPath();ctx.arc(cx,cy,R*f,0,Math.PI*2);ctx.stroke();
      }
    }
    v.subVectors(observer,origin);
    const km=v.length();
    if(focus&&zoom>3)v.subVectors(observer,focus);
    const dx=(focus&&zoom>3?anchor.x:cx)+k*v.dot(east)-w/2;
    const dy=(focus&&zoom>3?anchor.y:cy)-k*v.dot(north)-h/2;
    const scale=Math.max(1,Math.abs(dx)/Math.max(1,w/2-22),Math.abs(dy)/Math.max(1,h/2-26));
    const x=w/2+dx/scale,y=h/2+dy/scale;
    const caption=t('map.you','You')+(km>1e5*LY?' · '+lightYears.format(km/LY)+' '+t('space.ly','ly'):'');
    const width=ctx.measureText(caption).width,tx=clamp(x-width/2,6,w-width-6),ty=y<74?y+29:y-29;
    boxes.push({left:x-17,right:x+17,top:y-18,bottom:y+18},{left:tx,right:tx+width,top:ty-11,bottom:ty+11});
    if(zoom<=1.02){
      const title=t('space.horizon','Observable horizon · 46 billion ly');
      // Keep clear of the actual zoom, exit and attribution controls on
      // narrow screens, including when a translated title is longer.
      const width=Math.min(Math.max(1,w-78),ctx.measureText(title).width);
      const slots=[cy+R*.8,cy-R*.78,Math.max(14,cy-R-17),Math.min(h-14,cy+R+17),
        ...boxes.map(b=>b.bottom+16)];
      let y=slots[0],left=Math.max(62,(w-width)*.5);
      for(const line of slots){
        if(line>h-13||line<13||Math.abs(line-cy)<34)continue;
        let lo=6,hi=w-6;
        for(const box of boxes){
          if(line-12>box.bottom||line+12<box.top)continue;
          if(box.left<w*.5)lo=Math.max(lo,box.right+6);
          else hi=Math.min(hi,box.left-6);
        }
        if(hi-lo>=width){y=line;left=clamp((w-width)/2,lo,hi-width);break;}
      }
      ctx.lineWidth=4;ctx.strokeStyle='#071630';ctx.fillStyle='#cae5ff';
      ctx.strokeText(title,left,y,width);ctx.fillText(title,left,y,width);
      ring.title={left,right:left+width,top:y-12,bottom:y+12};
      boxes.push(ring.title);
    }
    // Each hit record is reused on subsequent frames. Only a spatially
    // separated sample needs text layout. Merge marks sharing one pixel.
    const best=[],bins=new Set(),known=new Set();
    const focusCenter=focus||origin,range=HORIZON*3/zoom,limit=range*range;
    const step=view.moving?Math.max(1,Math.ceil(catalog.length/6500)):1;
    const pixels=new Set();
    used=0;ctx.fillStyle='#a3ceff92';
    function point(body,center,major){
      v.subVectors(center,origin);
      if(v.lengthSq()>HORIZON*HORIZON)return;
      if(zoom>3&&v.subVectors(center,focusCenter).lengthSq()>limit)return;
      const x=focus&&zoom>3?anchor.x+k*v.dot(east):cx+k*v.dot(east);
      const y=focus&&zoom>3?anchor.y-k*v.dot(north):cy-k*v.dot(north);
      if(x<0||y<0||x>w||y>h)return;
      const pixel=(x>>1)+65536*(y>>1);
      if(!major&&body!==priority&&body!==host&&pixels.has(pixel))return;
      const m=hits[used++]??={};
      m.x=x;m.y=y;m.body=body;
      const cell=Math.floor(x/72)+65536*Math.floor(y/62);
      const rank=body===priority?0:body===host||body===anchor?.body?1:body.id==='Sagittarius A*'?2:
        body===current?3:body===dest?4:major?5:6;
      if(rank<5||!bins.has(cell)){
        bins.add(cell);best.push({x,y,body,rank});
      }
      if(!pixels.has(pixel)){ctx.fillRect(x-1,y-1,2,2);pixels.add(pixel);}
    }
    for(const {body,v} of entries){
      if(body.galaxy)known.add(body.id);
      if(body.galaxy||body===center||body.host||zoom>5000&&body.center)point(body,v,true);
    }
    const depth=focusCenter.length();
    function plot(rows){
      for(let i=0;i<rows.length;i+=step){
        const body=rows[i];
        if(!known.has(body.id))point(body,body.center,false);
      }
    }
    // Subsample only during gestures. Restore the complete field on
    // release. Zooming separates points that occupied one screen pixel.
    if(zoom<=3)plot(catalog);
    else for(const [j,rows] of shells){
      if((j+1)*shell>=depth-range&&j*shell<=depth+range)plot(rows);
    }

    const marks=[];
    best.sort((a,b)=>a.rank-b.rank);
    for(const m of best){
      if(marks.length>=(w<550?6:11))break;
      if(marks.some(other=>Math.hypot(m.x-other.x,m.y-other.y)<6))continue;
      const name=m.body===center?t('space.milky','Milky Way'):label(m.body);
      if(!mapCaption(m,ctx.measureText(name).width,w,h,marks,boxes,14))continue;
      marks.push(m);
      ctx.lineWidth=1;ctx.strokeStyle='#9ad6ff9c';
      ctx.beginPath();ctx.moveTo(m.x,m.y);ctx.lineTo(clamp(m.x,m.left-2,m.right+2),m.line);ctx.stroke();
      ctx.fillStyle=m.body===center?'#ffda82':'#9cdcff';
      ctx.beginPath();ctx.arc(m.x,m.y,3.1,0,7);ctx.fill();
      ctx.lineWidth=4;ctx.strokeStyle='#071630';ctx.strokeText(name,m.left,m.line);
      ctx.fillStyle='#fff9e7';ctx.fillText(name,m.left,m.line);
    }
    ctx.strokeStyle='#092238';ctx.fillStyle='#7affe3';ctx.lineWidth=3;
    ctx.strokeText(caption,tx,ty);ctx.fillText(caption,tx,ty);
    arrow(ctx,x,y,Math.atan2(aim.dot(east),aim.dot(north)));
    ctx.restore();
    return marks;
  }
  function pick(x,y){
    let point=null,best=81;
    for(let i=0;i<used;i++){
      const m=hits[i],d=(x-m.x)**2+(y-m.y)**2;
      if(d<best){best=d;point=m;}
    }
    return point;
  }
  function horizon(x,y){
    if(!ring)return;
    const {cx,cy,R,east,north,date,title}=ring;
    let dx=x-cx,dy=cy-y;
    const onTitle=title&&x>=title.left&&x<=title.right&&y>=title.top&&y<=title.bottom;
    if(onTitle){dx=0;dy=1;}
    else if(Math.abs(Math.hypot(dx,dy)-R)>12)return;
    return {direction:east.clone().multiplyScalar(dx).addScaledVector(north,dy).normalize(),date,onTitle};
  }
  function frame(yaw,local){
    const target=local&&host?host:null;
    return {pitch:face(eye.clone().sub(target?.center||earth),yaw),target,zoom:target?HORIZON/hostSpan:1};
  }
  return {draw,pick,horizon,frame,mini,turn,update,hide,get host(){return host;}};
}
