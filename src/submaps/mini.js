
import {floorDetails,floorName} from './circulation.js';
// Draw the existing room plan. Cache only immutable drawing paths, never player positions.
const paths=new WeakMap();
const lift=new Path2D('M-4 -1l2 -2 2 2M-2 -3v7M0 1l2 2 2 -2M2 3v-7');
const symbols={
  lift,elevator:lift,
  stairs:new Path2D('M-4 3h3v-3h3v-3h2'),
  entrance:new Path2D('M-4 0h6M0 -2l2 2-2 2M1 -4h3v8H1'),
  exit:new Path2D('M-1 -4h-3v8h3M-2 0h6M2 -2l2 2-2 2'),
  restroom:new Path2D('M-2.5 -4v1.5M2.5 -4v1.5M-4 1v-2h3v2M-2.5 -1v5M2.5 -1l-1.6 3h3.2zM2.5 2v2')
};
function compile(level){
  const base=new Path2D(),stairs=new Path2D(),doors=new Path2D(),windows=new Path2D(),items=new Path2D();
  for(const r of level.rooms){
    base.rect(r.x,r.z,r.w,r.d);
    if(r.kind==='stairs')stairs.rect(r.x,r.z,r.w,r.d);
  }
  for(const [x,z,w,d] of level.doors||[]){doors.moveTo(x-w/2,z-d/2);doors.lineTo(x+w/2,z+d/2)}
  for(const w of level.windows||[]){windows.moveTo(w.x-w.width/2,-1);windows.lineTo(w.x+w.width/2,-1)}
  for(const [x,z,w,d] of [...(level.shelves||[]),...floorDetails(level).furniture])items.rect(x-w/2,z-d/2,w,d);
  const xs=[],zs=[];
  for(const r of level.rooms){xs.push(r.x,r.x+r.w);zs.push(r.z,r.z+r.d)}
  for(const f of floorDetails(level).features)if(Number.isFinite(f.x)&&Number.isFinite(f.z)){xs.push(f.x);zs.push(f.z)}
  const l=Math.min(...xs),t=Math.min(...zs),r=Math.max(...xs),b=Math.max(...zs);
  const span=Math.max(6,Math.hypot((r-l)*(level.frame?.xScale||1),b-t)*1.19);
  const p={base,stairs,doors,windows,items,span,cx:(l+r)/2,cz:(t+b)/2};paths.set(level,p);return p;
}
export function indoorMini(ctx,size,site,yaw,player){
  if(!site||!Number.isFinite(site.x)||!Number.isFinite(site.z))return false;
  const level=site.plans?.find(f=>f.id===site.id);
  if(!level?.rooms?.length)return false;
  const p=paths.get(level)||compile(level),half=size/2,scale=size/p.span;
  ctx.save();
  ctx.fillStyle='#354857';ctx.fillRect(0,0,size,size);
  ctx.translate(half,half);
  const north=yaw+Math.PI,angle=north+(site.planAngle||0);
  ctx.rotate(angle);
  ctx.scale(scale*(level.frame?.xScale||1),scale);ctx.translate(-p.cx,-p.cz);
  ctx.fillStyle='#f6eed6';ctx.fill(p.base);
  ctx.fillStyle='#78c5b4';ctx.fill(p.stairs);
  ctx.fillStyle='#bd9873';ctx.fill(p.items);
  ctx.strokeStyle='#283e52';ctx.lineWidth=.52;ctx.stroke(p.base);
  ctx.strokeStyle='#fff9ec';ctx.lineWidth=Math.max(.87,3/scale);ctx.stroke(p.doors);
  ctx.strokeStyle='#087a70';ctx.lineWidth=1.6/scale;ctx.stroke(p.doors);
  ctx.strokeStyle='#4195bf';ctx.lineWidth=.7;ctx.stroke(p.windows);
  ctx.restore();
  ctx.save();
  const c=Math.cos(angle),s=Math.sin(angle),sx=scale*(level.frame?.xScale||1);
  const X=(x,z)=>half+(x-p.cx)*sx*c-(z-p.cz)*scale*s;
  const Y=(x,z)=>half+(x-p.cx)*sx*s+(z-p.cz)*scale*c;
  // Fit labels once in floor space, using circular clearance so rotating the
  // plan cannot make adjacent labels overlap, flip, or swap positions.
  const font=Math.max(10,Math.min(12,size*.074));
  ctx.font='bold '+font+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  if(p.captionSize!==size){
    const occupied=[],labels=[];
    for(const f of floorDetails(level).features){
      if(symbols[f.kind])occupied.push({x:f.x,z:f.z,r:8});
    }
    const add=(name,x,z)=>{
      if(!name||labels.length>=6||!Number.isFinite(x+z))return;
      const text=name.split(' · ')[0].replace(/ Memorial Library$| Library$/,'').replace('Bernice Layne Brown Gallery','Brown Gallery').replace('Reading Room','Room');
      const words=text.trim().split(/\s+/),lines=[];
      const maxWidth=size*.36;
      let line='';
      for(const word of words){
        if(line&&ctx.measureText(line+' '+word).width>maxWidth){lines.push(line);line=''}
        line=line?line+' '+word:word;
      }
      if(line)lines.push(line);
      if(!lines.length||lines.length>2)return;
      const width=Math.min(maxWidth,Math.max(...lines.map(l=>ctx.measureText(l).width)));
      const r=Math.hypot(width/2,lines.length*(font+1)/2)+2;
      if(Math.hypot((x-p.cx)*sx,(z-p.cz)*scale)+r>half-2)return;
      if(occupied.some(q=>Math.hypot((x-q.x)*sx,(z-q.z)*scale)<r+q.r))return;
      occupied.push({x,z,r});labels.push({x,z,lines,width});
    };
    for(const r of level.rooms)if(r.kind!=='stairs'&&r.kind!=='hall')add(r.name,r.x+r.w/2,r.z+r.d/2);
    for(const f of floorDetails(level).features)if(['art','shop','store'].includes(f.kind))add(f.name,f.x,f.z);
    for(const r of level.rooms)if(r.kind==='hall')add(r.name,r.x+r.w/2,r.z+r.d/2);
    p.captionSize=size;p.captions=labels;
  }
  ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle='#fff8e5';ctx.fillStyle='#142b40';
  for(const label of p.captions){
    const x=X(label.x,label.z),y=Y(label.x,label.z);
    label.lines.forEach((line,i)=>{
      const baseline=y+(i-(label.lines.length-1)/2)*(font+1);
      ctx.strokeText(line,x,baseline,label.width);ctx.fillText(line,x,baseline,label.width);
    });
  }
  // Posted floor names can be much longer than F1. Fit the badge to
  // the circular map and keep the landing name legible below its number.
  const floor=floorName(level);
  if(p.badgeSize!==size||p.badgeName!==floor){
    const lines=ctx.measureText(floor).width>size*.49?floor.split(/ · (.+)/,2):[floor];
    const width=Math.min(size*.60,Math.max(size*.27,...lines.map(s=>ctx.measureText(s).width+12)));
    const h=lines.length*(font+1)+6;
    const bottom=half+Math.sqrt(Math.max(0,(half-3)**2-(width/2)**2));
    p.badge={width,h,lines,y:Math.min(size*.89,bottom-h/2)};
    p.badgeSize=size;p.badgeName=floor;
  }
  const badge=p.badge;
  ctx.fillStyle='#18344d';ctx.beginPath();ctx.roundRect(half-badge.width/2,badge.y-badge.h/2,badge.width,badge.h,5);ctx.fill();
  ctx.fillStyle='white';
  badge.lines.forEach((s,i)=>ctx.fillText(s,half,badge.y+(i-(badge.lines.length-1)/2)*(font+1),badge.width-10));
  for(const f of floorDetails(level).features){
    const icon=symbols[f.kind];
    if(!icon||!Number.isFinite(f.x)||!Number.isFinite(f.z))continue;
    ctx.save();
    ctx.translate(X(f.x,f.z),Y(f.x,f.z));
    ctx.fillStyle=f.planOnly?'#604c7c':'#0a6459';
    ctx.beginPath();ctx.roundRect(-6,-6,12,12,3);ctx.fill();
    ctx.strokeStyle='white';ctx.lineWidth=1.3;ctx.lineJoin='round';ctx.stroke(icon);
    ctx.restore();
  }
  ctx.restore();
  player?.(X(site.x,site.z),Y(site.x,site.z),north);
  return true;
}
