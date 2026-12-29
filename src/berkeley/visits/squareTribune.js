// Courts 4738275402/412 and stand 1192689770. Christophe95, 2018-10-10,
// Kim Il-sung Square 3, and Overview of Kim Il-sung Square (Commons).
// Approximate pre-renovation elevations. No simulated inscriptions or portraits.
export const anchor=[-27,1397];
const angle=-.231,c=Math.cos(angle),s=Math.sin(angle);
const world=(x,z)=>[-27+c*x+s*z,1397-s*x+c*z];
export function hardscape(e,n){
  const x=c*(e+27)-s*(n-1397),z=Math.abs(s*(e+27)+c*(n-1397));
  return x> -164&&x<220&&z<(x<89?108:55);
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[],items=[];
  root.position.set(-27,0,1397);root.rotation.y=angle;
  function stone(x,y,z,w,h,d,col){items.push([x,y,z,w,h,d,col]);}
  function solid(x,z,w,d,h){
    blocks.push([...world(x,z),w,d,angle,-1,h]);
    rings.push([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>world(x+i*w/2,z+j*d/2)));
  }
  // Interlocking short and long slabs, paired dark bands and alignment dots.
  const paper=document.createElement('canvas');paper.width=paper.height=1024;
  const ctx=paper.getContext('2d');ctx.fillStyle='#9e9992';ctx.fillRect(0,0,1024,1024);
  let seed=261;
  for(let row=0;row<40;row++)for(let col=-1;col<20;col++){
    seed=seed*16807%2147483647;
    const g=193+seed%14;
    ctx.fillStyle='rgb('+g+','+(g-5)+','+(g-15)+')';
    ctx.fillRect(51.2*col+25.6*(row%2),row*25.6,50.4,24.9);
  }
  for(const margin of [32,992]){
    ctx.fillStyle='rgba(79,75,71,.48)';ctx.fillRect(margin-9,0,18,1024);ctx.fillRect(0,margin-9,1024,18);
  }
  ctx.fillStyle='#ece6d7';
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){
    ctx.beginPath();ctx.arc(32+64*i,32+64*j,2.6,0,Math.PI*2);ctx.fill();
  }
  for(const [x,z,w,d,n,m] of [[0,0,124,151,5,6],[151,-1,134,90,6,4]]){
    const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;
    map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(n,m);map.anisotropy=4;
    const floor=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshLambertMaterial({map}));
    floor.rotation.x=-Math.PI/2;floor.position.set(x,.096,z);floor.receiveShadow=true;root.add(floor);
  }
  const silver=0xc5c4be,light=0xeeeae0,shade=0x898784,glass=0x384749;
  solid(-132,-1,27,129,11);solid(-150,-3,22,64,22);
  stone(-132,4.65,-1,27,11.7,129,silver);
  stone(-150,7,-3,22,16,64,shade);
  stone(-132,10.7,-1,28,.48,130,light);
  stone(-142,12,-3,38,2.25,64,silver);
  stone(-142,13.3,-3,39,.39,65,light);
  stone(-150,17,-3,21,7,63,glass);
  for(let i=-7;i<=7;i++){
    stone(-139,17,-3+i*4.4,.56,7,.46,silver);
    stone(-123,11.96,-3+i*4.3,.24,.88,3.5,glass);
  }
  for(const [y,w,h,d,color] of [[20,24,.6,64,shade],[20.6,25,.6,65,light],[21.35,24,1,64,silver],[22,25,.32,65,light]])
    stone(-150,y,-3,w,h,d,color);
  for(const sign of [-1,1]){
    solid(-110,-1+sign*39,19,49,7);
    for(let j=0;j<16;j++){
      const h=.48+j*.414;
      stone(-101-j*1.17,h*.5,-1+sign*39,1.19,h,49,0xaaa8a3);
      stone(-100.99-j*1.17,h,-1+sign*39,1.22,.1,49,silver);
    }
    for(let j=0;j<9;j++)stone(-119-j*1.5,7.1+j*.43,-1+sign*49,1.52,.83,29,silver);
    for(let j=0;j<10;j++){
      stone(-101.7-j*1.84,1.5+.34*j,-1+sign*13.6,1.88,3+.68*j,1.7,shade);
      stone(-101.7-j*1.84,3+.68*j,-1+sign*13.6,1.95,.22,1.9,light);
    }
    for(let j=0;j<35;j++)stone(-121,11.42,-1+sign*j*1.79,.11,1,.11,shade);
    stone(-121,11.93,-1+sign*31,.13,.11,62,light);
  }
  solid(-110,-1,19,29,6);
  for(let j=0;j<24;j++)stone(-101-j*.75,.125*(j+1),-1,.76,.25*(j+1),25,silver);
  stone(-118,5,-1,2,10,26,0xbab7b2);
  stone(-116.85,9.9,-1,.4,.28,26,light);
  if(!coarse)for(let j=0;j<13;j++)stone(-116.96,7.55,-13+2*j,.1,4.4,.03,shade);
  // 10 October 2018, Christophe95, Kim Il-sung Square 1 & 2.
  // Satellite shadow pairs along Sungri and beside the colonnades.
  // Estimates for pole height, branching and the covered grilles.
  const metal=0xd7d6ce,foot=0x303d51,iron=0x525957,bulbs=[],rods=[];
  function shaft(x,z,y,h,r,col){rods.push([x,y+h/2,z,r,h,col]);}
  function standard(x,z,h){
    shaft(x,z,.03,.24,.34,foot);shaft(x,z,.27,1.74,.21,foot);
    shaft(x,z,2.01,h-2.01,.104,metal);
    for(const y of [.34,1.87,2.04,h-.35])shaft(x,z,y,.09,.235,metal);
    blocks.push([...world(x,z),.44,.44,angle,-.2,h]);
  }
  for(const sign of [-1,1]){
    // OSM 5942608930: four independent 2 m platforms, open centre
    // passages. Pale outer walls and darker decks. Joint spacing estimated.
    const spans=sign>0?[[-55,-10.3],[3,46]]:[[-37.7,-3.6],[6.5,40.7]];
    for(const [l,r] of spans){
      const x=(l+r)/2,z=sign>0?96.5:-99.9,w=r-l;
      solid(x,z,w,5,2.04);
      stone(x,.84,z,w,1.92,5,0xc3bfb7);
      stone(x,1.84,z,w-.21,.12,4.76,0x97948b);
      stone(x,1.92,z-sign*2.39,w,.24,.24,light);
      stone(x,.18,z-sign*2.5,w,.27,.16,shade);
      for(const end of [l,r])stone(end,1.9,z,.19,.26,5,light);
      if(!coarse)for(let j=l+1.55;j<r-.3;j+=1.55)
        stone(j,.99,z-sign*2.51,.024,1.55,.028,shade);
    }
    for(const x of [115,169,-32,28]){
      const z=x<50?(sign>0?89:-92):-1+sign*39;
      standard(x,z,13.4);
      for(let tier=0;tier<3;tier++){
        const count=[8,5,1][tier],radius=[1.56,.96,0][tier],y=10.5+1.33*tier;
        for(let j=0;j<count;j++){
          const theta=j*Math.PI*2/count+tier*.26,dx=radius*Math.cos(theta),dz=radius*Math.sin(theta);
          if(radius)items.push([x+dx/2,y,z+dz/2,radius,.087,.087,iron,-theta]);
          shaft(x+dx,z+dz,y,.44,.063,iron);
          shaft(x+dx,z+dz,y+.4,.07,.172,iron);
          bulbs.push([x+dx,y+.67,z+dz]);
        }
      }
    }
    // Shallow covers flush with the walking surface, no open pits.
    const z=sign*36-1;
    stone(99,.116,z,9.7,.042,9.7,0xd6d1c6);
    stone(99,.148,z,8.9,.028,8.9,0x565856);
    for(let k=-4;k<=4;k++){
      stone(99+k,.17,z,.048,.036,8.85,metal);
      stone(99,.17,z+k,8.85,.036,.048,metal);
    }
    if(!coarse)for(let k=-26;k<=26;k++)stone(99+k/6,.165,z,.065,.012,8.85,0x96958e);
    for(const d of [20,60]){
      const x=sign<0?56:84,way=sign<0?1:-1;
      for(const z of [-d,d]){
        standard(x,z,11.55);
        stone(x+way*3,11.4,z,6.08,.15,.13,metal);
        stone(x+way*5.75,11.3,z,1.5,.22,.45,iron);
        stone(x+way*5.75,11.16,z,1.32,.085,.37,light);
        stone(x+way*.15,8.7,z,.31,.75,.34,iron);
      }
    }
  }
  const poles=new T.InstancedMesh(new T.CylinderGeometry(.84,1,1,10),new T.MeshLambertMaterial(),rods.length);
  const lights=new T.InstancedMesh(new T.SphereGeometry(.238,10,8),new T.MeshPhongMaterial({color:0xfffdf3,emissive:0x454039}),bulbs.length);
  const pose=new T.Matrix4();
  rods.forEach(([x,y,z,r,h,col],i)=>{
    poles.setMatrixAt(i,pose.makeScale(r,h,r).setPosition(x,y,z));poles.setColorAt(i,new T.Color(col));
  });
  bulbs.forEach(([x,y,z],i)=>lights.setMatrixAt(i,pose.makeTranslation(x,y,z)));
  poles.castShadow=true;root.add(poles,lights);
  const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),items.length);
  const mat=new T.Matrix4(),scale=new T.Vector3();
  items.forEach(([x,y,z,w,h,d,color,yaw=0],i)=>{
    batch.setMatrixAt(i,mat.makeRotationY(yaw).scale(scale.set(w,h,d)).setPosition(x,y,z));batch.setColorAt(i,new T.Color(color));
  });
  batch.castShadow=batch.receiveShadow=true;root.add(batch);
  return {root,blocks,rings};
}
