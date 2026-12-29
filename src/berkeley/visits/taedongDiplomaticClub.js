// Taedonggang Diplomatic Club. OSM way 108040945, OpenFreeMap 14/13915/6260.
// Laika ac 7987288809 and 12074829956, Uri Tours 10072875156, calflier001
// 8652575403, Aram Pan/DPRK360 entrance. Exterior only. Heights inferred.
export const anchor=[821,2158];
const yaw=-.24,c=Math.cos(yaw),s=Math.sin(yaw);
const world=(x,z)=>[anchor[0]+c*x+s*z,anchor[1]-s*x+c*z];
const edge=[[-35.23,51.09],[-30.31,55.62],[-24.24,57],[-18.83,55.67],[-14.76,50.86],
  [-13.27,45.24],[-13.04,22.74],[-4.94,22.67],[-4.95,24.58],[10.8,24.54],
  [10.64,33.66],[20.21,33.7],[19.91,24.7],[36.57,24.45],[36.24,-45.2],
  [19.47,-45.39],[19.4,-30.09],[23.67,-30.18],[23.89,-27.37],[-4.24,-27.17],
  [-4.28,-19.52],[-37.24,-19.57],[-36.56,45.69]];
export const rings=[edge.map(([x,z])=>world(x,z))];
function local(e,n){
  const a=e-anchor[0],b=n-anchor[1];
  return [c*a-s*b,s*a+c*b];
}
export function covers(e,n){
  const [x,z]=local(e,n);
  if(x>37||x< -38||z< -46||z>58)return false;
  let hit=false;
  for(let i=0,j=edge.length-1;i<edge.length;j=i++){
    const [a,b]=edge[i],[u,v]=edge[j];
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit;
  }
  return hit;
}
export function hardscape(e,n){
  const [x,z]=local(e,n);
  return covers(e,n)||(x> -4&&x<43&&z>=24&&z<=46)||(x>=36&&x<=44&&z>=-37&&z<27);
}
export function build(T,coarse){
  const root=new T.Group(),site=new T.Group(),blocks=[];
  root.name='대동강외교단회관';site.position.set(anchor[0],0,anchor[1]);site.rotation.y=yaw;root.add(site);
  const stone=0xe6dfd1,white=0xf0ede5,sand=0xbdae9b,base=0x998c7f;
  const frame=0x384044,glass=0x314349,sky=0x57747e,steel=0xc6ccc9;
  const green=0x23736b,teal=0x235e5d,slate=0x767f82,gold=0xd8ac54;
  const p=[],v=[],n=[],idx=[],rgb=new T.Color();
  const cube=new T.BoxGeometry();
  function stamp(g,x,y,z,w,h,d,col,yaw=0,roll=0){
    const start=p.length/3,c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(roll),b=Math.sin(roll);
    const pos=g.attributes.position,norm=g.attributes.normal;
    rgb.set(col);
    for(let k=0;k<pos.count;k++){
      const u=w*pos.getX(k),r=h*pos.getY(k),t=d*pos.getZ(k),f=a*u-b*r;
      p.push(x+c*f+s*t,y+b*u+a*r,z-s*f+c*t);
      const l=norm.getX(k),m=norm.getY(k),o=norm.getZ(k),q=a*l-b*m;
      n.push(c*q+s*o,b*l+a*m,-s*q+c*o);
      v.push(rgb.r,rgb.g,rgb.b);
      if(!g.index)idx.push(start+k);
    }
    if(g.index)for(const k of g.index.array)idx.push(start+k);
  }
  function box(...a){stamp(cube,...a)}
  const shaft=new T.CylinderGeometry(1,1,1,coarse?12:24);
  function solid(x,z,w,d,hi,lo=-8){blocks.push([...world(x,z),w,d,yaw,lo,hi])}
  function mass(l,r,f,b,h){
    const x=(l+r)/2,z=(f+b)/2,w=r-l,d=b-f;
    box(x,(h-8)/2,z,w,h+8,d,stone);
    box(x,-3.69,z,w+.09,8.62,d+.09,base);
    box(x,h-.36,z,w+.32,.64,d+.32,white);
    box(x,h,z,w+.55,.12,d+.55,slate);
    solid(x,z,w,d,h+.06);
  }
  function band(x,z,span,yaw,y,h,bays,trim=true){
    const a=Math.cos(yaw),b=Math.sin(yaw),w=span/bays;
    function pane(u,v,r,l,t,d,col){
      box(x+a*u+b*r,v,z-b*u+a*r,l,t,d,col,yaw);
    }
    pane(0,y,.066,span,h,.15,frame);
    for(let i=0;i<bays;i++){
      const mid=(i+.5)*w-span*.5;
      pane(mid,y,.16,w-.11,h-.15,.065,(i+Math.floor(y))%4?glass:sky);
      pane(mid-w*.5,y,.18,.085,h,.15,trim?steel:frame);
      if(!coarse&&w>1.9)pane(mid,y,.23,.054,h-.02,.083,frame);
    }
    pane(0,y+h*.23,.226,span,.067,.093,trim?steel:frame);
    if(trim){
      pane(0,y-h/2-.105,.24,span+.26,.21,.52,white);
      pane(0,y+h/2+.096,.23,span+.29,.19,.47,stone);
    }
  }
  const east=Math.PI/2;
  mass(-36.91,-4.94,-19.55,-6.6,10.35);
  mass(-36.91,-23.52,-6.6,9.3,10.35);
  mass(-36.91,-4.94,9.3,22.68,10.35);
  band(-14.23,-6.6,17.7,0,6.1,2.3,8);
  band(-14.23,9.3,17.7,Math.PI,6.1,2.3,8);
  band(-23.52,1.35,14.4,east,6.1,2.3,6);
  mass(-4.94,19.47,-27.26,24.5,11.21);
  mass(19.47,36.39,-27.26,24.5,19.56);
  mass(23.77,36.39,-30.12,-27.26,19.56);
  mass(19.47,36.39,-45.27,-30.12,19.56);
  for(let k=0;k<5;k++){
    const y=2.34+k*3.77;
    band(36.39,-10.39,67.69,east,y,2.57,31);
    band(27.93,-45.27,14.88,Math.PI,y,2.57,7);
    band(27.93,24.5,14.87,0,y,2.57,7);
  }
  for(const z of [-44.92,-28,-10,7,24.17])box(36.7,9.72,z,.62,18.48,.64,white);
  for(const y of [2.48,6.28,9.53]){
    band(-20.92,-19.55,30.3,Math.PI,y,y>8?1.22:2.26,15);
    band(6.82,-27.26,20.26,Math.PI,y,y>8?1.32:2.26,10);
    band(-36.91,1.52,39.9,-east,y,y>8?1.17:2.42,19);
    band(6.71,24.5,22.8,0,y,y>8?1.36:2.47,11);
  }
  // South pool wing. Centre of curved end and tangents follow the mapped
  // wall, leaving the loop drive between the pool and the entrance clear.
  const radius=11.77,poolX=-24.98,poolZ=45.24;
  mass(-36.75,-13.21,22.68,poolZ,9.32);
  for(const x of [-36.75,-13.21])for(const y of [2.68,6.68])
    band(x,33.96,22.45,x< -20?-east:east,y,3.1,11);
  for(let j=0;j<18;j++){
    const t=(j+.5)*Math.PI/18,a=Math.sin(t),b=Math.cos(t),d=radius*a;
    const angle=east-t;
    const w=2*radius*Math.tan(Math.PI/36);
    function strip(y,o,h,col){
      box(poolX+(radius+o)*b,y,poolZ+(radius+o)*a,w+.13,h,.32,col,angle);
    }
    strip(-3.52,-.05,8.96,base);
    strip(4.71,-.09,7.65,glass);
    strip(4.65,.045,.94,white);
    strip(8.83,.04,1,stone);
    strip(9.32,.09,.11,slate);
    box(poolX+(radius+.08)*b,4.69,poolZ+(radius+.08)*a,.19,7.55,.24,steel,angle);
    if(!coarse)for(const y of [3.42,7.51])strip(y,.095,.078,steel);
    const z=radius*(j+.5)/18,width=2*Math.sqrt(radius*radius-z*z);
    solid(poolX,poolZ+z,width,radius/18,9.37);
  }
  const lid=new T.CylinderGeometry(radius,radius,.19,36,1,false,-Math.PI/2,Math.PI);
  stamp(lid,poolX,9.265,poolZ,1,1,1,slate);lid.dispose();
  // Small drop-off canopy at the south door. Fluted stone piers and
  // two-tone cladding below the opaque fascia. Drive remains under cover.
  for(const x of [11.33,19.48]){
    stamp(shaft,x,2.05,32.73,.43,4.37,.43,white);
    stamp(shaft,x,.47,32.73,.45,1.05,.45,base);
    if(!coarse)for(let j=0;j<20;j++){
      const t=j*Math.PI/10;
      stamp(shaft,x+.43*Math.cos(t),2.54,32.73+.43*Math.sin(t),.025,3.05,.025,stone);
    }
    solid(x,32.73,.89,.89,4.17);
  }
  box(15.39,4.34,29.11,9.49,.57,9.17,teal);
  box(15.39,4.93,29.11,9.61,.76,9.31,green);
  box(15.39,5.33,29.11,9.69,.083,9.38,steel);
  for(const x of [11.25,13.31,15.39,17.47,19.53])box(x,4.035,29.1,.07,.065,8.88,steel);
  for(let j=0;j<8;j++)box(15.39,4.044,25.01+1.07*j,9.26,.049,.043,frame);
  solid(15.39,29.11,9.69,9.38,5.37,4.01);
  // Four shallow treads from the car drop-off to the closed glazed leaves.
  for(let i=0;i<4;i++){
    const y=.155*(4-i),z=26.28+.38*i;
    box(15.39,y*.5-.06,z,8.24,y+.12,.38,base);
    box(15.39,y-.027,z,8.29,.055,.404,stone);
    solid(15.39,z,8.28,.38,y);
  }
  box(15.39,.216,25.3,8.28,.81,1.61,base);
  solid(15.39,25.3,8.28,1.61,.62);
  box(15.39,2.3,24.86,7.68,3.41,.68,frame);
  for(let j=0;j<6;j++){
    const x=15.39+(j-2.5)*1.24;
    box(x,2.02,25.21,1.18,2.67,.12,glass);
    box(x,3.71,25.22,1.17,.52,.12,sky);
    box(x,1.02,25.33,1.13,.07,.05,steel);
    if(!coarse)box(x+(j%2?-.44:.44),1.78,25.38,.055,.74,.07,steel);
  }
  solid(15.39,24.92,7.68,.87,4);
  // Brass canopy relief, 대동강외교단회관, read from the 2013 front view.
  const text={
    대:[[.42,.86,.05,.86],[.05,.86,.05,.16],[.05,.16,.43,.16],[.57,.98,.57,.04],[.57,.55,.92,.55],[.92,.99,.92,.01]],
    동:[[.84,.95,.17,.95],[.17,.95,.17,.69],[.17,.69,.84,.69],[.5,.69,.5,.52],[.04,.51,.96,.51],[.5,.22,.28,.17]],
    강:[[.03,.92,.44,.92],[.44,.92,.4,.7],[.4,.7,.07,.46],[.72,.98,.72,.41],[.72,.71,.98,.71],[.46,.21,.27,.17]],
    외:[[.32,.68,.22,.22],[.32,.46,.32,.2],[.02,.18,.64,.18],[.84,.98,.84,.01]],
    교:[[.14,.85,.86,.85],[.86,.85,.81,.19],[.36,.59,.36,.15],[.59,.59,.59,.15],[.03,.14,.97,.14]],
    단:[[.47,.9,.05,.9],[.05,.9,.05,.45],[.05,.45,.46,.45],[.72,.98,.72,.28],[.72,.68,.98,.68],[.2,.31,.2,.05],[.2,.05,.86,.05]],
    회:[[.2,.96,.41,.96],[.02,.82,.61,.82],[.31,.58,.196,.155],[.31,.425,.31,.21],[.02,.2,.64,.2],[.84,.99,.84,.02]],
    관:[[.05,.91,.5,.91],[.5,.91,.46,.54],[.23,.7,.23,.45],[.02,.44,.59,.44],[.74,.98,.74,.29],[.74,.68,.99,.68],[.19,.28,.19,.05],[.19,.05,.87,.05]]
  };
  [...'대동강외교단회관'].forEach((ch,j)=>{
    const mid=15.39+(j-3.5)*.998;
    function stroke(a,b,u,v){
      box(mid+.317*(a+u-1),4.49+.36*(b+v),33.831,Math.hypot(.634*(u-a),.72*(v-b))+.027,.072,.096,gold,0,Math.atan2(.72*(v-b),.634*(u-a)));
    }
    for(const [a,b,u,v] of text[ch]){
      if('동강외회'.includes(ch)&&a>u&&b>v&&u<.3&&v<.25){
        for(let k=0;k<14;k++){
          const t=k*Math.PI/7,q=t+Math.PI/7;
          stroke(a+u*Math.cos(t),b+v*Math.sin(t),a+u*Math.cos(q),b+v*Math.sin(q));
        }
      }else stroke(a,b,u,v);
    }
  });
  function tri(a,b,d,col){
    const start=p.length/3,normal=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a));
    normal.cross(new T.Vector3().subVectors(new T.Vector3(...d),new T.Vector3(...a))).normalize();
    if(normal.y<0){[b,d]=[d,b];normal.negate()}
    rgb.set(col);
    for(const pt of [a,b,d]){p.push(...pt);n.push(normal.x,normal.y,normal.z);v.push(rgb.r,rgb.g,rgb.b)}
    idx.push(start,start+1,start+2);
  }
  // Roof pitches and the width of the west light well are estimated.
  const patina=0x748983;
  const nw=[19.1,19.63,-45.61],ne=[36.75,19.63,-45.61],sw=[19.1,19.63,24.85],se=[36.75,19.63,24.85];
  const first=[27.925,22.14,-36.8],last=[27.925,22.14,16.04];
  tri(nw,ne,first,patina);tri(sw,se,last,patina);
  tri(nw,first,last,patina);tri(nw,last,sw,patina);
  tri(ne,first,last,patina);tri(ne,last,se,patina);
  box(27.925,22.11,-10.38,.23,.21,53,steel);
  for(let j=0;j<6;j++)solid(27.925,-10.38,17.6-2.9*j,70.36-2.9*j,0+19.63+.42*(j+1),19.56);
  box(27.93,22.19,-10.37,7.3,2.79,18.7,stone);
  box(27.93,23.68,-10.37,7.69,.25,19.12,patina);
  solid(27.93,-10.37,7.69,19.12,23.81,20.86);
  box(36.78,19.19,-10.36,.92,.38,70.32,white);
  const l=[-37,9.4,22.53],r=[-12.96,9.4,22.53],u=[-37,9.4,poolZ],v0=[-12.96,9.4,poolZ];
  const a0=[poolX,12.26,22.53],a1=[poolX,12.26,poolZ];
  tri(l,a0,a1,patina);tri(l,a1,u,patina);tri(r,a0,a1,patina);tri(r,a1,v0,patina);
  tri(l,r,a0,stone);tri(a0,r,l,stone);
  box(poolX,12.27,33.88,.22,.17,22.78,steel);
  for(let k=0;k<18;k++){
    const point=i=>[poolX+12.02*Math.cos(Math.PI*i/18),9.4,poolZ+12.02*Math.sin(Math.PI*i/18)];
    tri(a1,point(k),point(k+1),patina);
  }
  for(let j=0;j<7;j++)solid(poolX,33.88,24-3.41*j,22.72,9.4+.41*(j+1),9.3);
  for(let i=0;i<10;i++){
    const r=(i+.5)*1.17;
    solid(poolX,poolZ+r,2*Math.sqrt(radius*radius-r*r),1.17,12.26-.28*i,9.35);
  }
  shaft.dispose();
  cube.dispose();
  const g=new T.BufferGeometry();
  for(const [key,a] of [['position',p],['normal',n],['color',v]])g.setAttribute(key,new T.Float32BufferAttribute(a,3));
  g.setIndex(idx);
  const mesh=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,specular:0x171919,shininess:16}));
  mesh.castShadow=!coarse;mesh.receiveShadow=true;site.add(mesh);
  return {root,blocks,rings};
}
