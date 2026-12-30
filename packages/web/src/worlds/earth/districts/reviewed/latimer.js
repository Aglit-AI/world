import {strips} from '../../../../buildings/architecture/glassOpenings.js';
export function expand(plan,coarse=false) {
 const {x0:a,x1:c,z0:l,z1:r,eave:H,wall:stone,glass,storeys,floorSpacing,first,faces}=plan;
 const boxes=[];
 const mul=(v,w)=>v.map((s,i)=>Math.min(255,s*(Array.isArray(w)?w[i]:w)));
 const light=mul(stone,1.115),shadow=mul(stone,[.64,.66,.7]),metal=[72,73,78],deep=[42,44,53],brass=[175,138,86];
 let seed=58;
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const box=(x,y,z,w,h,d,col)=>{if(Math.min(w,h,d)>.001)boxes.push([x,y,z,w,h,d,...col])};
 function area(x,X,z,Z,b,t,color){box((x+X)/2,(b+t)/2,(z+Z)/2,X-x,t-b,Z-z,color)}
 function rim(x,X,z,Z,y,h,s,color){
  for(const j of [z,Z])box((x+X)/2,y,j,X-x+s,h,s,color);
  for(const j of [x,X])box(j,y,(z+Z)/2,s,h,Z-z,color);
 }
 const roof=plan.top||mul(stone,.8),ins=Math.min(c-a,r-l)*.04;
 const base=-Math.max(.26,plan.depth||0,...(plan.drops||[]))-.16;
 function slab(x,X,z,Z){area(x,X,z,Z,base,H-.48,shadow);area(x,X,z,Z,H-.48,H,roof)}
 if(plan.court){
  const [x,X,z,Z,y]=plan.court;
  slab(a+ins,x,l+ins,r-ins);slab(X,c-ins,l+ins,r-ins);slab(x,X,l+ins,z);slab(x,X,Z,r-ins);
  area(x,X,z,Z,base,y,metal);rim(x,X,z,Z,H+.15,.54,.29,light);
  for(const j of [z,Z])for(let i=x+1.5;i<X-1;i+=3)box(i,H-2,j,1.32,1.68,.15,glass);
  for(const i of [x,X])for(let j=z+1.5;j<Z-1;j+=3)box(i,H-2,j,.15,1.68,1.32,glass);
 }else slab(a+ins,c-ins,l+ins,r-ins);
 for(const [x,X,z,Z,top] of plan.tierParts||plan.tiers){
  area(x,X,z,Z,H-.26,top,mul(stone,.89));
  rim(x,X,z,Z,top-.03,.22,.21,light);
  // Latimer stepped roof shares a full-height rim with the preceding part.
  if(plan.label==="Latimer Hall" && plan.tierParts?.some(([,end,start,stop,h])=>end===x && start<=z && stop>=Z && h===top)) boxes.splice(-2,1);
  area(x-.06,X+.06,z-.06,Z+.06,top,top+.09,stone);
  const long=X-x>=Z-z;
  if(!coarse&&top-H>2){
   for(let i=(long?x:z)+1.45;i<(long?X:Z)-.9;i+=3.1){
    for(const j of long?[z,Z]:[x,X]){
     const vent=(y,w,h,d,color)=>long?box(i,y,j,w,h,d,color):box(j,y,i,d,h,w,color);
     vent(top-1.15,1.9,1.18,.12,metal);
     for(let m=0;m<4;m++)vent(top-.72-.22*m,1.82,.061,.17,shadow);
    }
   }
  }
  if(Math.min(X-x,Z-z)>2)for(const xx of [x+.22,X-.22])box(xx,(top+H)/2,(z+Z)/2,.37,top-H+.08,Z-z+.15,light);
 }
 const walls=[[2,1,r,a,c],[0,1,c,l,r],[2,-1,l,a,c],[0,-1,a,l,r]];
 for(let f=0;f<4;f++){
  const [k,s,plane,lo,hi]=walls[f], [opening,segments]=faces[f];
  const n=segments.length,bay=(hi-lo)/n;
  function at(u,y,v,w,h,d,color){
   if(k===2)box(u,y,plane+s*v,w,h,d,color);else box(plane+s*v,y,u,d,h,w,color);
  }
  for(let j=0;j<n;j++){
   const [v,edge,paired]=segments[j],start=lo+j*bay,u=start+.5*bay,back=-ins-.6;
   at(u,(H+base)/2,(back+v)/2,bay+.015,H-base,v-back,mul(stone,.972+.025*random()));
   at(u,H-.3,v+.06,bay,.62,.36,shadow);
   at(u,H+.04,v+.19,bay+.04,.28,.52,light);
   at(u,H-.76,v+.07,bay,.12,.26,light);
   at(start,(H+base)/2,edge-.13,bay*.135,H-base,.76,shadow);
   at(start,(H+base)/2,edge+.10,bay*.109,H-base,.66,stone);
   if(!coarse)at(start-bay*.046,(H+base)/2,edge+.44,.095,H-base,.063,light);
   if(!coarse)at(start+bay*.046,(H+base)/2,edge+.44,.082,H-base,.055,mul(stone,.85));
   at(start,H-.08,edge+.19,bay*.15,.39,.93,light);
   if(j===n-1)at(hi,(H+base)/2,v-.08,.65,H-base,.8,stone);
   const spread=bay*(paired?.65:.52);
   for(let i=1;i<storeys;i++){
    const y=first+i*floorSpacing;
    if(coarse){
     at(u,y,v+.12,spread,opening,.19,mul(glass,1.06));
     at(u,y-opening*.5,v+.23,spread+.27,.105,.36,light);
     if(paired)at(u,y,v+.206,.17,opening,.11,stone);
     continue;
    }
    at(u,y+opening*.5+.24,v+.045,bay*.87,.074,.14,shadow);
    at(u,y-opening*.5-.44,v+.02,bay*.89,.045,.08,mul(stone,.82));
    at(u,y,v+.035,spread+.36,opening+.32,.115,shadow);
    at(u,y,v+.115,spread+.17,opening+.14,.108,deep);
    for(let m=0;m<(paired?2:1);m++){
     const ww=paired?spread*.456:spread,uu=paired?u+(m-.5)*spread*.512:u;
     let pane=mul(glass,.86+random()*.26);

     at(uu,y,v+.184,ww,opening,.063,pane);
     at(uu,y-opening*.3,v+.222,ww,.32*opening,.017,mul(pane,1.27));
     at(uu,y+.265*opening,v+.241,ww,.068,.065,metal);
     at(uu+.22*ww,y,v+.23,.05,opening,.055,metal);
    }
    at(u,y-opening/2-.13,v+.23,spread+.46,.155,.52,light);
    at(u,y+opening/2+.105,v+.2,spread+.45,.165,.47,stone);
    if(paired)at(u,y,v+.213,.18,opening+.19,.2,mul(stone,.88));
   }
   const sill=Math.max(2.6,first+opening*.7);
   at(u,(sill+base)/2,v+.07,bay*.88,sill-base,.18,mul(shadow,.82));
   at(u,sill-.07,v+.38,bay,.33,.84,light);
   at(u,sill-.39,v+.22,bay,.28,.47,metal);
   at(u,(sill-1)/2,v+.22,bay*.74,sill-.23,.18,mul(glass,.75));
   for(const dx of [-.37,-.18,0,.18,.37])at(u+dx*bay,(sill-1)/2,v+.36,.12,sill-.12,.21,metal);
   at(u,sill-1.53,v+.36,bay*.74,.12,.22,brass);
   at(u,(base+.09)/2,v+.26,bay*.85,.09-base,.51,mul(stone,.91));
   at(start,(base+sill)/2,v+.17,.99,sill-base,.94,stone);
   for(let h=Math.max(-2.8,base+.5);h<-.95;h+=1.06){
    at(u,h,v+.206,bay*.82,.94,.16,mul(stone,.745));
    at(u,h,v+.294,.032,.93,.033,shadow);
   }
   if(j===Math.floor(n/2)){
    const rise=plan.drops?.[f]||0;
    if(rise>.15){
     const count=Math.ceil(rise/.17),run=.325,depth=1.04;
     for(let t=0;t<count;t++){
      const h=-t*rise/count,w=bay*.86+t*.065,reach=depth+(t+.5)*run;
      at(u,(h+base)/2,v+reach,w,h-base,run+.012,mul(stone,.88));
      at(u,h+.009,v+reach+.018,w+.04,.048,run+.063,light);
     }
     at(u,base/2,v+depth*.5,bay*.86,-base,depth,stone);
     at(u,.01,v+depth*.5,bay*.86,.04,depth+.02,light);
    }
    at(u,sill-.34,v+1.47,bay,.29,3.02,stone);
    at(u,sill-.51,v+2.92,bay,.12,.16,brass);
    for(const side of [-1,1]){
     at(u+side*bay*.46,(sill-.4+base)*.5,v+2.55,.28,sill-.4-base,.28,metal);
     at(u+side*bay*.44,2.2,v+2.6,.12,1.15,.24,[255,226,151]);
    }
   }
  }
 }
 // Split the north backing, infill and applied trim at the same sill.
 if(!plan.portal)return boxes;
 const q=plan.portal,cut=[];
 const hole={l:q.x-1.21,r:q.x+1.21,lo:q.y,hi:q.y+2.76};
 for(const row of boxes){
  const [x,y,z,w,h,d,...color]=row;
  if(z-d/2>q.z+1.4||z+d/2<q.z-4||x+w/2<hole.l||x-w/2>hole.r||
     y+h/2<hole.lo||y-h/2>hole.hi){cut.push(row);continue}
  const end=Math.min(q.z+1.4,z+d/2),start=z-d/2;
  if(end<z+d/2)cut.push([x,y,(end+z+d/2)/2,w,h,z+d/2-end,...color]);
  strips(x-w/2,x+w/2,y-h/2,y+h/2,[hole],(l,r,a,b)=>
    cut.push([(l+r)/2,(a+b)/2,(start+end)/2,r-l,b-a,end-start,...color]));
 }
 return cut;
}

export function architecture(THREE,plan,coarse=false) {
 const boxes=expand(plan,coarse);
 const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial({roughness:.94}),boxes.length);
 const color=new THREE.Color(),mx=new THREE.Matrix4();
 boxes.forEach(([x,y,z,w,h,d,r,g,b],i)=>{
  mesh.setMatrixAt(i,mx.makeScale(w,h,d).setPosition(x,y,z));
  mesh.setColorAt(i,color.setRGB((r/255)**2.2,(g/255)**2.2,(b/255)**2.2));
 });
 mesh.castShadow=mesh.receiveShadow=true;
 mesh.computeBoundingSphere();
 const group=new THREE.Group();group.add(mesh);
 if(plan.label&&typeof document!=='undefined'){
  // The fascia is mounted against the outer beam. Its source is the matched building name.
  const canvas=document.createElement('canvas');canvas.width=coarse?256:512;canvas.height=canvas.width/8;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#3a474c';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='#fff2ce';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 '+canvas.height*.64+'px Georgia';
  ctx.fillText(plan.label.toLocaleUpperCase(),canvas.width/2,canvas.height*.52,canvas.width*.94);
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  const [opening,row]=plan.faces[0],bay=(plan.x1-plan.x0)/row.length,j=Math.floor(row.length/2);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(bay*.94,.61),new THREE.MeshBasicMaterial({map:tex}));
  sign.position.set(plan.x0+(j+.5)*bay,Math.max(2.6,plan.first+opening*.7)-.288,plan.z1+row[j][0]+3.017);
  group.add(sign);
 }
 return group;
}
