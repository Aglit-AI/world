import * as T from 'three';

// OpenStreetMap way 1540889737 in the Berkeley survey frame. The grove is
// on the north bank, outside the static campus. UC Berkeley describes blue
// gums approaching 200 ft. The positions within this outline are inferred.
const grove=[[-592,57],[-588,74],[-583,79],[-583,91],[-577,98],[-574,106],
  [-564,110],[-557,104],[-550,112],[-539,110],[-532,113],[-525,106],
  [-516,107],[-509,110],[-500,100],[-504,90],[-511,81],[-511,67],
  [-515,45],[-516,28],[-524,23],[-537,23],[-548,32],[-556,33],[-574,42],[-585,47]];
const tau=Math.PI*2;
function random(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}

// The bark and the leaf sprays use separate halves of one shared sheet.
// Foliage has a solid centre to hold its silhouette through the mip chain.
function gumPaint(){
  const c=document.createElement('canvas');c.width=256;c.height=512;
  const ctx=c.getContext('2d'),rand=random(934);
  ctx.save();ctx.beginPath();ctx.rect(0,0,256,256);ctx.clip();
  ctx.fillStyle='#dbd5ba';ctx.fillRect(0,0,256,256);
  for(let i=0;i<185;i++){
    const x=rand()*256,y=rand()*390-139,h=16+rand()*135,w=2+rand()*16;
    ctx.fillStyle=['#b2af97','#ede6ce','#cbc8b2','#b4b6a5','#aca18e','#cca786'][i%6];
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.bezierCurveTo(x+w,y+h*.2,x+w*.6,y+h*.58,x+w*.7,y+h);
    ctx.bezierCurveTo(x-w*.45,y+h*.73,x+w*.26,y+h*.2,x,y);ctx.fill();
  }
  for(let i=0;i<790;i++){
    ctx.fillStyle=i%3?'rgba(77,54,39,.14)':'rgba(255,254,231,.39)';
    ctx.fillRect(rand()*256,rand()*256,.5+rand(),1+rand()**4*35);
  }
  ctx.restore();ctx.translate(128,368);
  const leaves=['#2f6156','#37715a','#48845e','#579669','#669e76','#72ae78','#98bc75'];
  for(let i=0;i<72;i++){
    const a=i*2.4,r=Math.sqrt(rand()),x=Math.cos(a)*r*78,y=Math.sin(a)*r*60;
    ctx.fillStyle=leaves[Math.floor((52-y)/45+rand()+.5)];
    ctx.beginPath();ctx.ellipse(x,y,20+rand()*18,15+rand()*14,a*.27,0,tau);ctx.fill();
  }
  // Narrow, sickle-shaped hanging leaves, grouped in sprays.
  for(let i=0;i<95;i++){
    const a=i*2.4,r=.32+.68*Math.sqrt(rand()),x=Math.cos(a)*r*90,y=Math.sin(a)*r*79;
    for(let j=-3;j<=3;j++){
      const u=x+j*6,v=y+rand()*18,w=4+rand()*4,d=17+rand()*26,lean=j*4+6;
      ctx.fillStyle=leaves[Math.floor((80-y)/48+rand()*3)];
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.quadraticCurveTo(u+lean-w,v,u+lean,v+d);
      ctx.quadraticCurveTo(u+lean+w,v,x,y);ctx.fill();
    }
  }
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
  return new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.37,side:T.DoubleSide});
}

function blueGum(){
  const pos=[],uv=[],col=[],idx=[],rand=random(397);
  function vertex(p,u,v,c){
    const id=pos.length/3;
    pos.push(...p);uv.push(u,v);col.push(...c);return id;
  }
  function connect(i,j,a,b){idx.push(i,a,j,j,a,b)}
  const point=(a,r,y,side=0)=>[Math.cos(a)*r-Math.sin(a)*side,y,Math.sin(a)*r+Math.cos(a)*side];
  // Thick, dark basal bark gives way to a smooth silver trunk. The central
  // leader stays over the climb cylinder until the crown fans out.
  let last;
  // Turn the bark pattern back on itself at each full ring. This keeps
  // pixels metre-scaled right down to the roots without a visible join.
  for(const [y,r,v,tint] of [[-.95,1.41,0,[.2,.13,.09]],[.15,1.13,.12,[.33,.22,.16]],
    [1.32,.89,.26,[.55,.39,.29]],[3.2,.83,.47,[.94,.82,.74]],[8,.78,1,[1,1,1]],
    [17,.71,0,[1,.96,.95]],[27,.63,1,[.97,1,1]],[36,.47,0,[.95,.97,1]],
    [43,.29,.66,[.91,.91,.86]],[47,.12,1,[.82,.83,.73]]]){
    const ring=[];
    for(let i=0;i<=12;i++){
      const a=i*tau/12+.048*Math.sin(.27*y);
      const radius=r*(1+.045*Math.cos(5*a)+(y<.5?.15*Math.sin(3*a):0));
      const h=y+(y===1.32||y===3.2?.57*Math.sin(5*a):0);
      ring.push(vertex(point(a,radius,h),.018+.964*i/12,.514+.47*v,tint));
      if(last&&i)connect(last[i-1],last[i],ring[i-1],ring[i]);
    }
    last=ring;
  }
  // Fluting fans out at each root collar, ending below grade on slopes.
  for(let i=0;i<6;i++){
    const a=i*2.4,h=.87+rand(),s=.36+rand()*.23,tip=1.5+rand()*.38;
    const root=vertex(point(a,.76,h),.22,.79,[.62,.44,.32]);
    vertex(point(a,1.31,.34),.29,.6,[.48,.33,.24]);
    vertex(point(a,tip,-.37),.31,.53,[.32,.18,.12]);
    for(const side of [-1,1]){
      const flank=vertex(point(a,.95,-.26,s*side),.29+.15*side,.51,[.24,.16,.11]);
      idx.push(root,root+1,flank,root+1,root+2,flank);
    }
  }
  // Shedding ribbons, lifted off the trunk and curling back at the tips.
  for(let i=0;i<18;i++){
    let prev;
    const a=i*2.4,y=2.2+rand()**2*17,len=Math.min(y-.34,1+rand()*4),w=.04+rand()*.105;
    for(let j=0;j<=4;j++){
      const t=j/4,h=y-len*t,r=.867-.008*h+.4*Math.sin(t*2.4)*t;
      const left=vertex(point(a,r,h,-w*(1-t*.7)),.2,.64+.32*t,[.48,.32,.22]);
      vertex(point(a,r+.06,h,w*(1-t*.5)),.29,.64+.32*t,[.86,.62,.39]);
      if(j)connect(prev,prev+1,left,left+1);
      prev=left;
    }
  }
  function limb(a,path){
    let start;
    for(const [d,y,w,s=0] of path){
      const base=pos.length/3;
      for(let k=0;k<=4;k++){
        const t=k*tau/4;
        vertex(point(a,d+w*Math.cos(t),y-w*.57*Math.cos(t),s+w*Math.sin(t)),
          .08+.19*k,.56+y*.008,[.83,.81,.73]);
        if(k&&start)connect(start+k-1,start+k,base+k-1,base+k);
      }
      start=base;
    }
  }
  function spray(p,a,w,h,tilt,shade){
    const start=pos.length/3;
    for(const v of [-1,1])for(const u of [-1,1]){
      const [dx,dy,dz]=point(a,w*u,h*v*Math.cos(tilt),h*v*Math.sin(tilt));
      const k=shade*(1+v*.25);
      vertex([p[0]+dx,p[1]+dy,p[2]+dz],.5+.49*u,.25+.239*v,[k,k,k]);
    }
    connect(start,start+1,start+2,start+3);
  }
  for(let i=0;i<9;i++){
    const a=i*2.4,t=i/8,d=(4.3+rand()*2.4)*(1-.81*t*t),y=23+21*t;
    const top=y+3.1+rand()*1.6,w=3.2+rand()*1.7;
    limb(a,[[0,y,.32],[d*.52,y+1.3,.25],[d*.73,top-1.2,.16,.41],[d,top,.08]]);
    limb(a,[[d*.52,y+1.3,.21],[d*.68,top-.76,.12,-1.8],[d*.8,top+.42,.051,-3.1]]);
    const tip=point(a,d,top);
    spray(tip,a+.48,w,w*.8,.14,.86+t*.3);
    spray(tip,a+2,w,w*.76,-.42,1+t*.24);
    spray(tip,a-.7,w*.91,w*.89,1.21,.9+t*.26);
    spray(point(a,d*.8,top+.45,-3.1),a+.59,w*.69,w*.58,-.83,1.03);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);geo.computeVertexNormals();
  let reach=0;
  for(let i=0;i<pos.length;i+=3)reach=Math.max(reach,pos[i]*pos[i]+pos[i+2]*pos[i+2]);
  geo.userData.crown=Math.sqrt(reach);
  return geo;
}

let shape,paint;
export function eucalyptusGrove(parent,key,cell,trees,houses,segments,sites,kit,roads,inside){
  if(key!==Math.floor(-592/cell)+',0'&&key!==Math.floor(-500/cell)+',0')return;
  const left=parseInt(key,10)*cell;
  const forest=[],other=[],clear=[];
  const contains=(x,z)=>x>=left&&x<left+cell&&inside(x,z,grove);
  for(const site of sites)if(site.kind==='creek'){
    const [a,b]=site.a,[c,d]=site.b;
    clear.push([(a+c)*.5,(b+d)*.5,c-a,d-b,site.width||4]);
  }
  clear.push(...segments);
  function candidate(x,z,d){
    if(forest.some(([a,b])=>(x-a)**2+(z-b)**2<d*d))return;
    if(houses.some(b=>inside(x,z,b.rim[0])))return;
    if(clear.some(([a,b,u,v,w])=>{
      const t=T.MathUtils.clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),-.5,.5);
      return (x-a-t*u)**2+(z-b-t*v)**2<(w*.5+1.85)**2;
    }))return;
    if(!roads.clearSite(x,z,1.75)||['hard','court','stone'].includes(roads.surface(x,z)))return;
    // The grove also fills gaps between mapped trees. Check each new
    // crown against neighboring blocks before reserving its patch of grass.
    shape??=blueGum();
    const variation=random(Math.round(x*10391+z*7723));
    const h=.69+variation()*.49,r=h*(.83+variation()*.4);
    const radius=shape.userData.crown*r;
    const width=[1,.8,.62].find(k=>roads.treeFits(x,z,radius*k+.75));
    if(!width)return;
    forest.push([x,z,h,r*width,variation()*tau,.87+variation()*.24,.86+variation()*.21,.85+variation()*.21]);
  }
  for(const tree of trees){
    const [x,z]=tree;
    if(contains(x,z))candidate(x,z,5.8);
    else other.push(tree);
  }
  // Keep mapped vegetation first, then fill open ground in a stable order.
  const rand=random(1877);
  for(let i=0;i<250;i++){
    const x=-592+92*rand(),z=23+90*rand();
    if(contains(x,z)&&x>left+2.8&&x<left+cell-2.8)candidate(x,z,8.4);
  }
  if(forest.length){
    const batch=new T.InstancedMesh(shape,paint??=gumPaint(),forest.length);
    const obj=new T.Object3D();
    forest.forEach(([x,z,h,r,yaw,red,green,blue],i)=>{
      const y=kit.ground(x,z);
      obj.position.set(x,y,z);obj.rotation.y=yaw;obj.scale.set(r,h,r);obj.updateMatrix();
      batch.setMatrixAt(i,obj.matrix);
      batch.setColorAt(i,new T.Color(red,green,blue));
      kit.trunk(x,y,z,.83*r,47*h,'Blue gum eucalyptus');
    });
    batch.castShadow=batch.receiveShadow=true;parent.add(batch);
  }
  return {other,shade:other.concat(forest.map(([x,z])=>[x,z]))};
}
