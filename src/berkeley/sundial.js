import * as T from 'three';
import {miniature} from './miniatures.js';

// Class of 1877 sundial. The horizontal plate points north, independently
// of the esplanade grid. Angles of the hour lines use the site's latitude.
// Reference https://www.sfog.us/solar/UC_Berkeley_sundial.jpg
const phi=37.871808*Math.PI/180,tau=2*Math.PI;
const point=(hour)=>Math.atan2(Math.sin(phi)*Math.sin(hour*tau/24),Math.cos(hour*tau/24));
function chapterRing(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const g=canvas.getContext('2d');
  g.translate(256,256);
  const bronze=g.createRadialGradient(45,-67,16,0,0,266);
  bronze.addColorStop(0,'#93a78a');bronze.addColorStop(.55,'#63806a');bronze.addColorStop(1,'#314c3f');
  g.fillStyle=bronze;
  g.fillRect(-256,-256,512,512);
  let sum=1915;
  const rnd=()=>((sum=sum*16807%2147483647)/2147483647);
  for(let n=0;n<2900;n++){
    g.fillStyle=n%3?'#bfd8ad23':'#191b0d22';
    g.fillRect(rnd()*512-256,rnd()*512-256,rnd()*4+1,rnd()*3+1);
  }
  const gold='#ffe2a5';
  g.strokeStyle=g.fillStyle=gold;
  for(const r of [60,173,184,230,248]){
    g.beginPath();g.arc(0,0,r,0,tau);g.stroke();
  }
  g.textAlign='center';
  g.font='bold 25px Georgia,serif';
  const romans=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  for(let i=-84;i<=84;i++){
    g.save();g.rotate(point(i/12));
    g.fillRect(-1,-184,1.7,i%3?6:11);
    if(!(i%12)){
      g.fillRect(-1,-194,2,10);
      g.fillRect(-1,-235,2,6);
      const hour=i/12;
      const span=Math.min(point(hour+1)-point(hour),point(hour)-point(hour-1));
      g.fillText(romans[(hour+12)%12],0,-202,Math.min(43,span*169));
    }
    g.restore();
  }
  // Split the engraved calendar around the foot of the gnomon. Render
  // approximate monthly solar corrections for standard time in minutes.
  const dates=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  // Each line runs radially across its own sector, so the three dates
  // engraved for each month remain distinct near the narrow inner edge.
  g.font='bold 11px Georgia,serif';
  for(let m=0;m<12;m++)for(let row=0;row<3;row++){
    const d=1+row*10,n=(Date.UTC(1915,m,d)-Date.UTC(1915,0,0))/86400000;
    const b=tau*(n-81)/364;
    const correction=Math.round(4*2.2577354-9.87*Math.sin(2*b)+7.53*Math.cos(b)+1.5*Math.sin(b));
    const alpha=(m%6*3+row-8.5)*.136;
    const left=m<6;
    g.save();g.rotate(left?-Math.PI/2-alpha:Math.PI/2+alpha);
    if(row===0){
      g.save();g.rotate(left?.068:-.068);
      g.globalAlpha=.55;g.fillRect(-.5,-165,1,91);g.restore();
    }
    g.translate(0,-121);g.rotate(left?Math.PI/2:-Math.PI/2);
    g.fillText(dates[m],-24,4,28);
    g.fillText(String(d),0,4,15);
    g.fillText((correction>0?'+':'')+correction,24,4,24);
    g.restore();
  }
  g.font='bold 17px Georgia,serif';g.fillText('CLASS OF',0,153);
  g.font='bold 36px Georgia,serif';g.fillText('1877',0,218);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

// The stepped plinth has rounded ears and four shallow projecting risers.
// Course widths and heights estimated from the BrokenSphere overview:
// https://commons.wikimedia.org/wiki/File:Sather_Tower_sundial.JPG
export function sundialStone(art,x,y,z){
  const yaw=.285,c=Math.cos(yaw),s=Math.sin(yaw);
  const stone='#d4cdbd',ivory='#efe8d9',shade='#aaa696',jade='#556d5a',gold='#a58c58';
  const slab=(h,w,t,d,color)=>art.box(color,x,y+h,z,w,t,d,0,yaw);
  for(const [v,w,h,d,color] of [[.061,1.57,.232,1.35,shade],[.188,1.62,.058,1.4,stone],
    [.227,1.6,.034,1.385,ivory],[.303,.596,.119,.575,stone],[.376,.61,.03,.59,ivory],
    [.42,.527,.062,.51,stone],[.468,.447,.036,.44,shade],[.731,.384,.492,.384,stone],
    [.983,.43,.04,.43,shade],[1.02,.486,.045,.486,stone],[1.059,.562,.037,.562,ivory],
    [1.124,.637,.094,.637,stone],[1.18,.67,.024,.67,ivory],[1.196,.64,.012,.64,shade]]){
    slab(v,w,h,d,color);
  }
  for(const sign of [-1,1]){
    for(const [v,r,t,color] of [[.061,.303,.232,shade],[.188,.324,.058,stone],[.227,.314,.034,ivory]]){
      const a=x+sign*c*.674,b=z-sign*s*.674;
      art.surface(24,3,(u,w)=>{
        const ring=(w===0||w===1) ? .002 : r;
        return [a+Math.cos(tau*u)*ring,y+v+(w>.5?.5:-.5)*t,b+Math.sin(tau*u)*ring,color];
      });
    }
  }
  for(let side=0;side<4;side++){
    const a=yaw+side*Math.PI/2,C=Math.cos(a),S=Math.sin(a);
    const strip=(u,v,d,w,h,l,color)=>art.box(color,x+C*u+S*d,y+v,z-S*u+C*d,w,h,l,0,a);
    strip(0,.344,.302,.271,.199,.12,stone);
    strip(0,.457,.279,.28,.05,.123,ivory);
    strip(0,.526,.21,.327,.08,.061,stone);
    strip(0,.64,.199,.302,.219,.032,ivory);
    strip(0,.635,.218,.268,.185,.009,stone);
    strip(0,1.125,.319,.617,.057,.002,shade);
    for(let i=-4;i<=4;i++){
      const u=i*.068;
      strip(u,1.144,.322,.054,.009,.005,ivory);
      strip(u-.022,1.126,.322,.009,.043,.005,ivory);
      strip(u-.002,1.109,.322,.046,.009,.005,ivory);
      strip(u+.016,1.119,.322,.009,.023,.005,ivory);
    }
  }
  const ring=[[.001,1.201,shade],[.277,1.201,jade],[.28,1.216,gold],[.272,1.226,jade],[.001,1.226,jade]];
  art.surface(44,4,(a,b)=>{
    const [r,h,color]=ring[Math.round(4*b)];
    return [x+Math.cos(tau*a)*r,y+h,z+Math.sin(tau*a)*r,color];
  });
  const foot=[x,y+1.232,z+.115],peak=[x,y+1.232+.313*Math.tan(phi),z-.198];
  art.rod('#432e21',foot,peak,.015);
  art.rod('#775236',[x,y+1.24,z-.126],peak,.013);
  art.rod('#534431',foot,[x,y+1.236,z-.143],.015);
  art.hoop('#735331',x,y+1.284,z-.113,.046,0,Math.PI/2);
  for(const dz of [-.114,.069])art.bead('#896d40',x,y+1.233,z+dz,.044,.012,.023);
}
export function mountDial(parent,x=0,y=0,z=0){
  const plate=new T.Mesh(new T.CircleGeometry(.268,48),new T.MeshLambertMaterial({map:chapterRing()}));
  plate.rotation.x=-Math.PI/2;
  plate.position.set(x,y+1.228,z);
  parent.add(plate);
  return plate;
}
export function sundialFigure(parent){
  const art=miniature(true);
  sundialStone(art,0,0,0);
  art.mesh(parent);
  mountDial(parent);
}
