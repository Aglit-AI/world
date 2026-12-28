// Campus entrances on the original OpenStreetMap building outlines.
// https://www.openstreetmap.org/way/406923885
// https://today.usc.edu/bovard-administration-building-a-usc-campus-cornerstone/
// https://international.usc.edu/economics-popular-major-dornsife/
// https://www.openstreetmap.org/way/422876632
// https://alc.ucla.edu/undergraduate/contract-courses/attachment/royce-hall-vertical/
// https://www.capitalprograms.ucla.edu/file/pdf/SeismicSafety/ROYCEHALL.pdf
import {arcade,royceFront,royceStairs} from './royceArcade.js';
import {surface} from './campusMasonry.js';
import {bovardWindows,bovardLanterns} from './bovardWindows.js';

const pale='#f4d8a8',trim='#d7ac7e',sill='#875445',glass='#354253',tile='#ab4b36';
export function bovard(data,frame){
  hall(data,frame,false,34.020987,-118.285575,34.020895,-118.285361,34.1);
}
export function royce(data,frame){
  hall(data,frame,true,34.072917,-118.442194,34.072483,-118.442182,35.6);
}

function hall(data,frame,ucla,lat,lon,frontLat,frontLon,peak){
  const [cx,cz]=frame.position(lat,lon),[fx,fz]=frame.position(frontLat,frontLon);
  for(const part of data.cells.values())for(const h of part.houses){
    if(h.part||h.lift||h.size<1500||Math.hypot(h.x-cx,h.z-cz)>13)continue;
    const ring=h.rim[0],edge=ring.findIndex(([x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length];
      return Math.abs(Math.hypot(u-x,v-z)-(ucla?32.6:12.6))<2.5&&
        Math.hypot((x+u)/2-fx,(z+v)/2-fz)<3;
    });
    if(edge<0)continue;
    const [a,c]=ring[edge],[u,v]=ring[(edge+1)%ring.length],l=Math.hypot(u-a,v-c);
    const dx=(u-a)/l,dz=(v-c)/l,anchor={x:(u+a)/2,z:(v+c)/2};
    const at=(along,out)=>[anchor.x+dx*along+dz*out,anchor.z+dz*along-dx*out];
    const towerSize=ucla?l*.223:l,body=ucla?18.4:15.9,opening=l-(ucla?2*towerSize:0);
    const common={anchor,tiered:true,unknown:false,colour:ucla?'#bc674e':'#a45441',
      metadata:{'building:material':'brick'},shape:'flat',tile};
    const name=ucla?'Royce Hall':'Bovard Auditorium';
    Object.assign(h,common,{height:body,name,levels:3,
      campusArt:{wall:facade,fixtures:!ucla,drawElevation:ucla?null:bovardWindows,entryId:ucla?"ucla-royce-south":"usc-bovard-east",edge,ucla,opening,dx,dz,roof:ucla?gable:null}});
    if(!data.names.some(([n])=>n===name))data.names.push([name,anchor.x,anchor.z,true]);
    // Keep the original walls below the roof. Upper levels use the same
    // floor, wall, and climbing system as other stacked building parts.
    function piece(s,d,w,t,fields){
      const [x,z]=at(s,d);
      const r=[at(s-w/2,d+t/2),at(s+w/2,d+t/2),at(s+w/2,d-t/2),at(s-w/2,d-t/2)];
      part.houses.push({...common,x,z,rim:[r],size:w*t,...fields});
    }
    for(const side of ucla?[-1,1]:[0]){
      piece(side*(l-towerSize)/2,-towerSize/2,towerSize,towerSize,{
        lift:body,height:peak-(ucla?1.8:0),levels:2,
        campusArt:{wall:belfry,towerFront:!ucla,drawElevation:ucla?null:bovardWindows,ucla,side,dx,dz,roof:ucla?hip:null}});
    }
    if(ucla)arcade(h,at,piece);
    const run=ucla?4.8:3.2;
    piece(0,run/2,opening,run,{steps:{w:opening,dx,dz,run,flight:ucla?royceStairs:null},part:'stairs',
      height:ucla?1.22:.88,levels:1,colour:trim});
    return;
  }
}

function facade(b,kit){
  const {i,x,z,u,v,l,wall,base,signs}=kit;
  if(l<1.5)return;
  const {ucla,edge,opening}=b.campusArt,dx=(u-x)/l,dz=(v-z)/l;
  const {arch,band}=surface(x,z,dx,dz,kit),c=l/2;
  if(ucla&&!kit.courtyard&&Math.abs(i-edge)<=2)return royceFront(b,kit);
  band(c,wall-.32,.12,l+.18,.4,.56,trim);
  band(c,wall-.68,.06,l,.15,.24,sill);
  band(c,base+.62,.06,l,1.32,.2,trim);
  if(!ucla&&!kit.courtyard&&i!==edge&&l>16&&l<23&&dx*b.campusArt.dx+dz*b.campusArt.dz>.97){
    // BAEx-10 and BaEx-23: open-looking ground arcade with paired upper lights.
    for(let j=0;j<5;j++){
      const a=(j+.5)*l/5;
      arch(a,base+.86,base+4.15,1.12,.2,.16,'#452926');
      for(const h of [base+7.1,base+11.15]){
        for(const s of [-1,1])arch(a+s*.54,h,h+1.47,.42,.12,.13,glass);
        band(a,h,.2,2.36,.16,.3,pale);
      }
    }
    return;
  }
  if(i!==edge||kit.courtyard){
    if(l<3.4)return;
    const n=Math.floor(l/3.85)||1;
    for(let j=0;j<n;j++){
      const a=(j+.5)*l/n;
      for(const y of [base+3.2,base+7.35]){
        band(a,y,.07,1.54,2.7,.1,glass,'pane');
        band(a,y,.15,.09,2.7,.1,trim);
        band(a,y-1.32,.12,1.9,.2,.26,pale);
      }
      arch(a,wall-5.35,wall-2.45,.85,.27,.08,glass);
    }
    band(c,wall-5.52,.1,l,.24,.36,pale);
    return;
  }
  b.doors.push({x:(x+u)/2,z:(z+v)/2,normal:Math.atan2(dz,-dx),length:opening,primary:true,
    ...(!ucla&&{id:'usc-bovard-east',chemSill:base+.88})});
  const floor=base+(ucla?1.22:.88);
  if(ucla){
    for(const side of [-1,1]){
      const a=c+side*(l+opening)/4;
      band(a,base+8,.06,.98,14,.17,trim);
      arch(a,base+3.3,base+6.6,.7,.23,.22,glass);
      for(const j of [-1,1])arch(a+j*1.15,base+11.2,base+14.4,.66,.22,.22,glass);
    }
    for(let j=-2;j<=2;j++){
      const h=1.75-.5*Math.abs(j);
      arch(c+j*3.45,base+9.8,base+13.65+h,1.32,.33,.24,'#503638',true);
      band(c+j*3.45,base+11.4,.35,.19,3.2,.25,pale);
    }
  }else{
    if(kit.fixtureKit)bovardLanterns(kit.fixtureKit,surface(x,z,dx,dz,kit).p,c,base);
    arch(c,floor-.08,base+4.25,4.36,.87,.17,'#612d27',true);
    for(const side of [-1,1])band(c+5.45*side,base+5.2,.28,.72,10,.75,pale);
    if(!kit.cutPair)for(const s of [-1,1])arch(c+s*1.07,base+11.53,base+14.12,.88,.23,.19,glass);
  }
  for(const j of [-1,0,1]){
    const a=c+j*(ucla?opening/3:2.65);
    arch(a,floor-.12,floor+(ucla?3.73:2.92),ucla?2.35:1.09,ucla?.53:.22,.41,'#3b2526',true);
    for(const s of [-1,1]){
      band(a+s*.455,floor+1.49,.48,.86,3,.08,'#75402e');
      for(let k=0;k<3;k++)band(a+s*.455,floor+.51+.97*k,.54,.68,.79,.07,'#492823');
      band(a+s*.15,floor+1.15,.6,.055,.48,.08,'#daa34f');
    }
  }
  const plaque=base+(ucla?8.73:10.17);
  band(c,plaque,.23,opening,1.21,.53,pale);
  for(const y of [-.68,.68])band(c,plaque+y,.3,opening+.12,.13,.65,trim);
  signs.push({name:ucla?'ROYCE HALL':'BOVARD AUDITORIUM',engraved:true,theme:{tint:pale},
    plaque,letterHeight:1.04,projection:.52,front:{a:(x+u)/2,c:(z+v)/2,nx:dz,nz:-dx,l:8.6}});
}

function belfry(b,kit){
  const {x,z,u,v,l,wall,base}=kit,{ucla,side}=b.campusArt;
  const {arch,band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const c=l/2,n=ucla?(side>0?3:2):5,pitch=(l-1.3)/n;
  for(const h of [base+.26,wall-8.3,wall-1.47,wall-.19])
    band(c,h,.09,l+.49,.31,.53,pale);
  for(let j=0;j<n;j++){
    const a=ucla?.65+pitch*(j+.5):c+(j-2)*1.38;
    arch(a,wall-7.95,wall-3.69,ucla?pitch*.348:.56,.18,.095,'#382d30');
    if(!ucla)band(a,wall-5.6,.18,.12,4.85,.18,trim);
    if(ucla){
      band(a-pitch/2,wall-10.15,.09,.16,4.15,.24,pale);
      for(let k=0;k<3;k++)band(a+(k-1)*pitch*.31,wall-8.65,.09,.18,.33,.23,trim);
    }
  }
  if(!ucla){
    arch(c,base+1.2,base+6.72,2.74,.42,.08,'#563025',true,kit.cutPair);
    if(!kit.cutPair)for(const s of [-1,1]){
      arch(c+s*1.12,base+1.25,base+5.65,.94,.18,.33,glass);
      band(c+s*1.12,base+3.72,.46,.1,4.8,.14,pale);
    }
  }
  for(let j=0;j<13;j++)band((j+.5)*l/13,wall-.84,.09,.26,.54,.28,trim);
  for(const s of [-1,1]){
    const a=c+s*(c-.35);
    band(a,(base+wall)/2,.13,.55,wall-base,.42,trim);
    if(ucla)continue;
    // Two pale carved silhouettes per side recall the eight tower figures.
    band(a,wall-6.41,.38,1.15,.43,.94,pale);
    band(a,wall-4.76,.35,.65,3.06,.69,pale);
    band(a,wall-3.32,.42,.87,.47,.69,pale);
    band(a,wall-2.75,.42,.52,.7,.55,pale);
  }
}

function hip(b,top,{tri}){
  const ring=b.rim[0],w=Math.hypot(ring[1][0]-ring[0][0],ring[1][1]-ring[0][1])/2;
  const {x,z}=b,{dx,dz}=b.campusArt;
  for(let i=0;i<4;i++){
    const [a,c]=ring[i],[u,v]=ring[(i+1)%4];
    tri([a,top,c],[x,top+1.8,z],[u,top,v],tile,true);
  }
  return {x,z,w,d:w,yaw:-Math.atan2(dz,dx),top:top+1.8,height(a,c){
    const m=a-x,n=c-z;
    return top+1.8*Math.max(0,1-Math.max(Math.abs(m*dx+n*dz),Math.abs(m*dz-n*dx))/w);
  }};
}

function gable(b,top,kit){
  const {dx,dz,opening}=b.campusArt,{x,z}=b.anchor;
  const {p,yaw,band}=surface(x,z,dx,dz,kit),w=opening/2,d=8,rise=4.2;
  for(const s of [-1,1]){
    const a=p(0,top+rise,0),c=p(w*s,top,0),e=p(w*s,top,-2*d),f=p(0,top+rise,-2*d);
    kit.tri(a,c,e,tile,true);kit.tri(a,e,f,tile,true);
    for(const j of [0,.34,.68])kit.quad(p(0,top+rise-j,.17),p(w*s,top-j,.17),
      p(w*s,top-j-.24,.17),p(0,top+rise-j-.24,.17),j===.34?sill:pale);
    for(let j=0;j<8;j++)band(s*(j+.5),top+rise*(1-(j+.5)/w)-1.07,.11,.32,.52,.37,trim);
  }
  for(const out of [0,-2*d])kit.tri(p(-w,top,out),p(0,top+rise,out),p(w,top,out),b.colour);
  const [a,,c]=p(0,top,-d);
  return {x:a,z:c,w,d,yaw,top:top+rise,height(u,v){
    return top+rise*Math.max(0,1-Math.abs((u-a)*dx+(v-c)*dz)/w);
  }};
}
