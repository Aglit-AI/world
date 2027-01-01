// EFTO-4228. These are authored survey models, never stock replacements.
// Keep the original objects and all floor plans, door IDs and collision data.
// Same-build control for matched guest photographs. Only omit this visit.
// Original survey art and all independent visits still render normally.
function originalHallView(){
  if(typeof window==='undefined'||window.name!=='world-guest-qa'||
     window.parent===window||window.credentialless!==true)return false;
  try{
    const page=new URL(window.parent.location.href);
    return page.origin==='https://world.dev.aglit.ai'&&
      page.pathname==='/src/guestQA.html'&&page.searchParams.get('dev')==='1'&&
      page.searchParams.get('wellmanGiannini')==='original';
  }catch{return false}
}
export function apply(cell){
  if(originalHallView())return;
  const halls=cell?.houses??[];
  for(const [name,x,z] of [['Wellman Hall',-435.4,-118.2],['Giannini Hall',-403.4,-160.2]]){
    const matches=halls.filter(h=>h.name===name&&h.x===x&&h.z===z);
    if(matches.length!==1)continue;
    const h=matches[0];
    if(h.reconstruction||!h.rim?.[0]?.length)continue;
    if(name==='Wellman Hall'?h.styleInfo?.west!=='wellman':!h.styleInfo?.giannini)continue;
    h.wellmanGianniniSurvey=true;
  }
}
// Surveyed outlines retain Wellman's rounded bay and Giannini's angled wings.
// Inferred folded copper drip edge and light stone fascia. No wall or path edits.
import {surveyRoof} from '../../../../buildings/architecture/roofs/surveyRoof.js';

export function wellmanGianniniRoof(b,{quad}){
  const wellman=b.name==='Wellman Hall' && b.x===-435.4 && b.z===-118.2;
  const giannini=b.name==='Giannini Hall' && b.x===-403.4 && b.z===-160.2;
  if(!wellman && !giannini)return false;
  const {height}=surveyRoof(b);
  const ring=b.rim[0];
  const profile=[];
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i], [X,Z]=ring[(i+1)%ring.length];
    const dx=X-x,dz=Z-z,len=Math.hypot(dx,dz);
    const steps=Math.ceil(len/.6);
    for(let j=0;j<steps;j++){
      const a=x+dx*j/steps,c=z+dz*j/steps;
      // Clockwise in the survey's north-up Cartesian frame. Offset outward.
      const u=-dz/len,v=dx/len;
      const h=height(a,c);
      profile.push([[a,c,h],u,v]);
    }
  }
  const edges=profile.map(([[x,z,h],u,v],i)=>{
    const [,p,q]=profile[(i+profile.length-1)%profile.length];
    const scale=.17/(1+u*p+v*q);
    const X=x+(u+p)*scale,Z=z+(v+q)*scale;
    return [[x,h+.035,z],[X,h+.035,Z],[X,h-.045,Z],[X,h-.23,Z]];
  });
  const colors=[0x827563,0x504b40,wellman?0xd4c1a4:0xcbb99e];
  edges.forEach((a,i)=>{
    const c=edges[(i+1)%edges.length];
    colors.forEach((color,j)=>quad(a[j],a[j+1],c[j+1],c[j],color));
  });
  // Aerial: crosswise glazed monitor with a short return on Wellman;
  // paired runs of dormers on Giannini. Counts and depths inferred.
  function panel(x,z,u,v,length,width,count){
    const p=(s,t,h)=>{
      const a=x+s*u-v*t,c=z+s*v+u*t;
      return [a,height(a,c)+h,c];
    };
    for(let j=0;j<count;j++){
      const a=length*j/count,c=length*(j+1)/count;
      for(let row=0;row<8;row++){
        const l=width*(row/8-.5),r=l+width/8;
        for(const [s,e,h,col] of [[a,a+.065,.125,0x635e52],[a+.065,c,.095,row<4?0x8c9f99:0xb4c1b9]])
          quad(p(s,l,h),p(s,r,h),p(e,r,h),p(e,l,h),col);
      }
      for(const t of [-width/2,0,width/2])
        quad(p(a,t-.055,.15),p(a,t+.055,.15),p(c,t+.055,.15),p(c,t-.055,.15),0x656460);
    }
  }
  if(wellman){
    panel(-452,-114,.962,-.274,34,4.65,38);
    panel(-434.9,-116.1,.274,.962,6.6,5.1,8);
  }else{
    const u=.461,v=.8874;
    for(const side of [-1,1])for(let k=0;k<9;k++){
      const s=-18+k*4.55,t=side*7.15;
      const x=-394.7+u*s-v*t,z=-164+v*s+u*t;
      const y=height(x,z);
      const p=(a,d,h)=>[x+side*(u*a-v*d),y+h,z+side*(v*a+u*d)];
      const face=(l,r,b,h,d,color)=>quad(p(l,d,b),p(r,d,b),p(r,d,h),p(l,d,h),color);
      face(-.81,.81,-.28,1.06,.53,0xc4ae90);
      face(-.58,.58,.04,.91,.55,0x454442);
      face(-.04,.04,.04,.91,.57,0xd2bf9f);
      for(const a of [-1,1]){
        const back=height(...[p(a*.81,-1,0)[0],p(a*.81,-1,0)[2]])-y;
        const rear=Math.max(1.1,back+.14);
        const points=[p(a*.81,.53,-.28),p(a*.81,-1,back-.05),p(a*.81,-1,rear),p(a*.81,.53,1.06)];
        quad(...(a>0?points:points.reverse()),0xab9478);
        const cap=[p(0,.75,1.36),p(a*.97,.75,1.04),p(a*.97,-1,rear),p(0,-1,rear+.27)];
        quad(...(a>0?cap:cap.reverse()),0xb06e4f);
      }
    }
  }
  return true;
}

// Central: call before the existing Giannini and westCampus branches,
// passing the same context plus glassSheet:glass. Return on true.
// Reuse the original artists so entry IDs, reliefs, steps and contact
// geometry survive. Replace only paired dummy window backs and panes.
// Inferred reveal depth follows each artist's original glazing plane.
import {gianniniArt} from '../gianniniArt.js';
import {westCampus} from '../westCampus.js';

export function wellmanGianniniFront(b,ctx){
  const w=b.name==='Wellman Hall'&&b.x===-435.4&&b.z===-118.2&&b.styleInfo?.west==='wellman';
  const g=b.name==='Giannini Hall'&&b.x===-403.4&&b.z===-160.2&&b.styleInfo?.giannini;
  if(!(w||g)||ctx.ring!==b.rim[0]||!ctx.glassSheet)return false;
  const artist=w?westCampus:gianniniArt;
  let backing;
  function flush(){
    if(backing)ctx.box(...backing);
    backing=null;
  }
  function box(...args){
    const [x,y,z,width,h,t,yaw,color,kind]=args;
    const windowPane=w?color===0x344150&&t===.14:color==='#496372'&&t===.05;
    if(backing&&kind==='pane'&&windowPane&&backing[1]===y&&backing[6]===yaw&&
       Math.abs(backing[3]-width-(w?.22:.23))<.001&&
       Math.abs(backing[4]-h-(w?.25:.21))<.001){
      const nx=Math.sin(yaw),nz=Math.cos(yaw);
      const front=w?.36:width===3.65?.514:width===1.55?.504:.274;
      const point=s=>[x+nz*s,y-h/2,z-nx*s];
      ctx.glassSheet(point(-width/2),point(width/2),h,front);
      const depth=front+.03;
      const frame=(s,dy,l,r)=>ctx.box(x+nz*s-nx*front/2,y+dy,z-nx*s-nz*front/2,
        l,r,depth,yaw,backing[7]);
      for(const side of [-1,1]){
        frame(side*(width/2+.05),0,.1,h+.2);
        frame(0,side*(h/2+.05),width,.1);
      }
      backing=null;
      return;
    }
    flush();
    if(w?t===.22&&color===0xa89f91:t===.19&&color==='#786652')backing=args;
    else ctx.box(...args);
  }
  const handled=artist(b,{...ctx,box});
  flush();
  return handled;
}

