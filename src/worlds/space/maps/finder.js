import * as T from 'three';
import {Constellation} from '../astronomy/astronomy.js';
import {stellarSize} from '../sky/sky.js';
import {PC} from '../objects/models.js';
import {t} from '../../../i18n.js';

// Same J2000 direction, projection and star buffers as the play camera.
// IAU regions describe directions in Earth's sky, not lines joining stars.
function region(v){
  return Constellation(Math.atan2(-v.z,v.x)*12/Math.PI,Math.asin(T.MathUtils.clamp(v.y,-1,1))*180/Math.PI).name;
}
export function finder(){
  let hits=[],chosen=null,targets=[];
  function pick(x,y){
    const caption=targets.find(t=>Math.abs(t.x-x)<t.r&&Math.abs(t.y-y)<10);
    if(caption){chosen=caption.body.id;return caption.body;}
    chosen=null;
    let limit=144,picked=null;
    for(const star of hits){
      const d=(star.x-x)**2+(star.y-y)**2;
      if(d<limit){limit=d;chosen=star.name;picked=star.body;}
    }
    if(picked?.star&&!picked.radius)stellarSize(picked,picked.center.length()/PC,picked.bv);
    return picked;
  }
  function draw(ctx,w,h,view,zoom,entries,observer,captionFont,bodyFont){
    targets=[];hits=[];
    if(!view?.camera)return t('space.waitSky','Waiting for the star catalog');
    const {camera,field,frame,ground,model,flight,current}=view;
    const q=camera.quaternion.clone();
    if(frame)q.premultiply(frame.clone().invert());
    const inverse=q.clone().invert(),ray=new T.Vector3();
    const focal=Math.min(w/camera.aspect,h)*zoom*camera.projectionMatrix.elements[5]/2;
    const width=Math.min(w,h*camera.aspect),height=width/camera.aspect;
    const left=(w-width)/2,top=(h-height)/2;
    const direction=(x,y)=>ray.set((x-w/2)/focal,(h/2-y)/focal,-1).normalize().applyQuaternion(q);
    const zones=new Map(),masks=[];
    for(const body of [model,model?.userData.earth,flight?.next,...(view.passing?.values()||[])]){
      if(!body?.visible||ground)continue;
      const local=body.position.clone().sub(camera.position);
      const radius=body.scale.x/local.length();
      masks.push({axis:local.normalize(),edge:Math.sqrt(Math.max(0,1-radius*radius))});
    }
    const hidden=v=>ground ? (current.id==='Mars'||(frame?v.clone().applyQuaternion(frame):v).y<0)
      : masks.some(m=>v.dot(m.axis)>m.edge);
    ctx.save();
    ctx.beginPath();ctx.rect(left,top,width,height);ctx.clip();
    ctx.fillStyle='#08132b';ctx.fillRect(left,top,width,height);
    // Sample the boundary lookup across the viewport for readable region labels.
    const cell=9,prev=[];
    ctx.fillStyle='#79aec68a';
    for(let y=top+cell/2;y<h-top;y+=cell){
      let last=null,i=0;
      for(let x=left+cell/2;x<w-left;x+=cell,i++){
        const v=direction(x,y),name=hidden(v)?null:region(v);
        if(name){
          if((last&&last!==name)||(prev[i]&&prev[i]!==name))ctx.fillRect(x-1,y-1,2,2);
          if(!zones.has(name))zones.set(name,[]);
          zones.get(name).push({x,y});
        }
        prev[i]=last=name;
      }
    }
    const pattern=field?.patterns;
    const sky=pattern?.draw(ctx,v=>{
      if(hidden(v)||v.applyQuaternion(inverse).z>=-.02)return;
      return {x:w/2-focal*v.x/v.z,y:h/2+focal*v.y/v.z};
    });
    const drawn=new Set();
    field?.each((stars,positions,colors)=>{
      for(let i=0;i<stars.length;i++){
        ray.fromBufferAttribute(positions,i).normalize();
        if(hidden(ray))continue;
        ray.applyQuaternion(inverse);
        if(ray.z>=0)continue;
        const x=w/2-focal*ray.x/ray.z,y=h/2+focal*ray.y/ray.z;
        if(x<left||x>w-left||y<top||y>h-top)continue;
        const b=Math.max(colors.getX(i),colors.getY(i),colors.getZ(i));
        if(!b)continue;
        const star=stars[i];
        drawn.add(star.id);
        hits.push({x,y,b,name:star.id,body:star});
        ctx.fillStyle=star.color.getStyle();ctx.globalAlpha=Math.min(1,.06+1.12*Math.sqrt(b));
        ctx.beginPath();ctx.arc(x,y,.35+1.9*Math.sqrt(b),0,Math.PI*2);ctx.fill();
      }
    });
    if(sky)sky.forEach((p,i)=>{
      const star=pattern.points[i];
      if(!p||drawn.has(star.id)||p.x<left||p.x>w-left||p.y<top||p.y>h-top)return;
      ctx.globalAlpha=.82;ctx.fillStyle='#cedbff';
      ctx.beginPath();ctx.arc(p.x,p.y,1.65,0,2*Math.PI);ctx.fill();
      if(star.center)hits.push({...p,b:.48,name:star.id,body:star});
    });
    ctx.globalAlpha=1;ctx.textAlign='center';ctx.textBaseline='middle';
    const labels=[];
    function label(text,x,y,color,body){
      const r=ctx.measureText(text).width/2+3;
      if(r*2>width)return;
      x=Math.min(w-left-r,Math.max(left+r,x));
      if(y<top+9||y>h-top-9||labels.some(l=>Math.abs(l.x-x)<l.r+r&&Math.abs(l.y-y)<17))return;
      if(body)targets.push({x,y,r,body});
      labels.push({x,y,r});ctx.strokeStyle='#08132b';ctx.lineWidth=3;ctx.strokeText(text,x,y);
      ctx.fillStyle=color;ctx.fillText(text,x,y);
    }
    ctx.font=captionFont;
    // Render actual angular radii on the same rays as the camera. Small
    // objects keep a separate hollow locator, so the label remains tappable.
    if(!ground)for(const {body,v,km} of entries){
      if(body.center||!body.radius||km<=body.radius)continue;
      ray.subVectors(v,observer).normalize();
      if(entries.some(other=>{
        if(other.body===body||other.body.center||!other.body.radius||other.km>=km)return false;
        const to=other.v.clone().sub(observer);
        return to.dot(ray)>0&&to.cross(ray).length()<other.body.radius;
      }))continue;
      if(ray.applyQuaternion(inverse).z>=0)continue;
      const x=w/2-focal*ray.x/ray.z,y=h/2+focal*ray.y/ray.z;
      const radius=focal*body.radius/Math.sqrt(km*km-body.radius**2);
      if(x<left||x>w-left||y<top||y>h-top)continue;
      const name=t('space.'+body.id,body.id);
      ctx.strokeStyle=body.craft?'#87ffce':'#ffdf9a';
      ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,Math.max(3,radius),0,7);ctx.stroke();
      label(name,x,y-14,ctx.strokeStyle,body);
      hits.push({x,y,b:10,name,body});
    }
    for(const [name,pts] of [...zones].sort((a,b)=>b[1].length-a[1].length)){
      if(pts.length<35)continue;
      const mid=pts[pts.length>>1];
      label(name,mid.x,mid.y,'#ffdb8d');
    }
    ctx.font='600 13px '+bodyFont;
    // Overlay only catalog galaxies that actually fall inside this camera.
    for(const {body,v} of entries){
      if(!body.galaxy)continue;
      ray.subVectors(v,observer).normalize();
      if(hidden(ray)||ray.applyQuaternion(inverse).z>=0)continue;
      const x=w/2-focal*ray.x/ray.z,y=h/2+focal*ray.y/ray.z;
      if(x<left||x>w-left||y<top||y>h-top)continue;
      ctx.strokeStyle='#78ffe2';ctx.beginPath();ctx.ellipse(x,y,5,2,-.5,0,Math.PI*2);ctx.stroke();
      label(body.id,x,y-12,'#78ffe2',body);
    }
    hits.sort((a,b)=>b.b-a.b);
    for(const star of hits.slice(0,16)){
      if(star.body.star&&(!/^(HIP|HYG) /.test(star.name)||pattern?.byName.has(star.name)))label(star.name,star.x,star.y+12,'#c3ebff',star.body);
    }
    const target=hits.find(s=>s.name===chosen)||hits[0];
    if(target){
      ctx.strokeStyle='#75ffdf';ctx.lineWidth=1;ctx.beginPath();ctx.arc(target.x,target.y,6,0,Math.PI*2);ctx.stroke();
    }
    ctx.strokeStyle='#11263e';ctx.lineWidth=1.7;ctx.fillStyle='#ffdf95';
    ctx.beginPath();ctx.moveTo(w/2,h/2-10);ctx.lineTo(w/2+6,h/2+8);ctx.lineTo(w/2,h/2+4);ctx.lineTo(w/2-6,h/2+8);ctx.closePath();ctx.stroke();ctx.fill();
    ctx.restore();
    if(!target)return t('space.noStars','No catalog stars visible');
    return target.name+' · '+region(direction(target.x,target.y))+' · '+t('space.skyHint','Tap a star');
  }
  return {pick,draw};
}
