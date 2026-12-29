// Paek Son Haeng Memorial Hall, OFM 14/13915/6260, museum 5950524852.
// Koryo Tours hero image (September 2020 guide), east frontage. The
// side and rear bay count, sill levels, sidewalk and gate widths are inferred.
export const anchor=[336.5,865.15];
const yaw=-.17,c=Math.cos(yaw),s=Math.sin(yaw);
const world=(x,z)=>[anchor[0]+c*x+s*z,anchor[1]+c*z-s*x];
const rings=[[[-10.58,-8.94],[10.58,-8.94],[10.58,8.94],[-10.58,8.94]].map(([x,z])=>world(x,z))];
function local(e,n){
  const a=e-anchor[0],b=n-anchor[1];
  return [a*c-b*s,a*s+b*c];
}
export function covers(e,n){
  const [x,z]=local(e,n);
  return Math.abs(x)<10.65&&Math.abs(z)<9.1;
}
export function hardscape(e,n){
  const [x,z]=local(e,n);
  return (Math.abs(x)<11&&Math.abs(z)<9.4)||(x>=10&&x<=22&&z>=-18&&z<=17);
}
export function build(T,coarse){
  const root=new T.Group(),site=new T.Group(),blocks=[],parts=[],green=[];
  root.name='백선행기념관';site.position.set(anchor[0],0,anchor[1]);site.rotation.y=yaw;
  root.add(site);
  const light=0xe2d3b8,trim=0xcab695,shade=0x917d62,dark=0x433d35,steel=0xbabbb9;
  const box=(...p)=>parts.push(p);
  const solid=(x,z,w,d,lo,hi)=>blocks.push([...world(x,z),w,d,yaw,lo,hi]);
  let seed=1929;
  const rng=()=>((seed=seed*16807%2147483647)/2147483647);
  // Dressed ashlar on the hall, small red stretcher bond at the gate.
  // Use metric texture coordinates on every face, including narrow reveals.
  function masonry(brick,segments){
    const tile=document.createElement('canvas');tile.width=tile.height=512;
    const a=tile.getContext('2d');
    a.fillStyle=brick?'#845750':'#8d7964';a.fillRect(0,0,512,512);
    const h=brick?32:64,w=brick?96:128;
    for(let j=0;j<512;j+=h){
      for(let i=-w*(j/h%2)/2;i<512;i+=w){
        const b=Math.floor(rng()*18);
        a.fillStyle=brick?'rgb('+(134+b)+','+(62+b)+','+(50+b)+')':'rgb('+(188+b)+','+(170+b)+','+(142+b)+')';
        a.fillRect(i+1,j+1,w-2,h-2);
        a.fillStyle='#fff9dc55';a.fillRect(i+2,j+2,w-4,brick?1:3);
        a.fillStyle='#402b1e4d';a.fillRect(i+2,j+h-4,w-4,2);
        if(!brick)for(let k=0;k<110;k++){
          a.fillStyle=rng()<.52?'#4a392012':'#fff9db27';
          a.fillRect(i+rng()*w,j+rng()*h,2+12*rng(),2+rng()*5);
        }
      }
    }
    const map=new T.CanvasTexture(tile);map.colorSpace=T.SRGBColorSpace;
    map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
    const mat=new T.MeshLambertMaterial({map});
    mat.addEventListener('dispose',()=>map.dispose());
    for(const [x,y,z,w,h,d] of segments){
      const g=new T.BoxGeometry(w,h,d),{position:p,normal:n,uv}=g.attributes;
      for(let i=0;i<p.count;i++)uv.setXY(i,(n.getX(i)?p.getZ(i):p.getX(i))/(brick?1.28:3.2),
        (n.getY(i)?p.getZ(i):p.getY(i))/(brick?1.28:3.2));
      const wall=new T.Mesh(g,mat);
      wall.position.set(x,y,z);wall.castShadow=!coarse;wall.receiveShadow=true;site.add(wall);
    }
  }
  masonry(false,[[0,4.68,0,21.16,17.36,17.88],[10.74,6.86,0,.43,13.72,6.68],[10.85,14.23,0,.46,1.35,6.57]]);
  solid(0,0,21.16,17.88,-4,13.86);
  solid(10.76,0,.47,6.68,0,14.92);
  for(const [h,t,k,col] of [[.38,.43,.18,shade],[4.31,.16,.12,trim],[8.79,.17,.1,trim],[13.05,.14,.15,shade],[13.25,.24,.25,trim],[13.49,.16,.36,light]]){
    box(0,h,0,21.16+k,t,17.88+k,col);
    box(10.95,h,0,k+.14,t,6.68+k,col);
  }
  box(0,13.57,0,20.8,.035,17.5,0x746b61);
  // Shallow grey roof inside the parapet, ridge parallel to the long walls.
  const roofGeo=new T.BufferGeometry();
  const roofPositions=[-10.3,13.63,-8.48,10.3,13.63,-8.48,10.3,13.63,8.48,-10.3,13.63,8.48,
    -7.3,14.92,0,7.3,14.92,0];
  roofGeo.setAttribute('position',new T.Float32BufferAttribute(roofPositions,3));
  roofGeo.setIndex([0,4,5,0,5,1,1,5,2,2,5,4,2,4,3,3,4,0]);roofGeo.computeVertexNormals();
  const roof=new T.Mesh(roofGeo,new T.MeshLambertMaterial({color:0x838485,side:T.DoubleSide}));
  roof.receiveShadow=true;site.add(roof);box(0,14.92,0,14.68,.09,.17,0x666669);
  for(const k of [-1,1]){
    box(13.52,.08,k*6.27,4.44,.17,4.23,0xcfc7b7);
    for(let i=0;i<2;i++)for(let j=-1;j<=1;j++)box(12.57+i*1.82,.17,k*6.27+1.25*j,.71,.022,.73,0x59564d);
  }
  // The river
  // elevation has a projected centre flanked by pairs on every floor.
  function windowBay(x,z,y,dx,dz,w,h){
    function panel(depth,u,v,a,b,t,col){
      box(x+dx*depth-dz*u,y+v,z+dz*depth+dx*u,dx?t:a,b,dx?a:t,col);
    }
    panel(.022,0,0,w+.16,h+.2,.055,dark);
    panel(.059,0,0,w,h,.045,[0x4b5153,0x46515b,0x414848,0x596265][Math.floor(4*rng())]);
    panel(.091,0,h*.29,w,.064,.038,steel);
    panel(.09,0,-h/2-.105,w+.43,.14,.26,light);
    if(!coarse){
      for(const k of [-1,1])panel(.092,k*w*.5,0,.041,h,.04,steel);
      panel(.135,0,h*.5+.09,w+.31,.17,.23,trim);
    }
  }
  for(let i=0;i<3;i++){
    const y=[2.39,6.62,11.04][i],h=i?2.54:2.22;
    for(const z of [-6.98,-5.15,-2.03,0,2.03,5.15,6.98]){
      if(i||Math.abs(z)>3)windowBay(Math.abs(z)<3?10.955:10.58,z,y,1,0,1.17,h);
      windowBay(-10.58,z,y,-1,0,1.15,h);
    }
    for(const k of [-1,1])for(let j=-3;j<=3;j++)windowBay(j*2.79,k*8.94,y,0,k,1.29,h);
  }
  // Slotted parapet and stepped central crown.
  for(const k of [-1,1]){
    box(10.42,14.27,k*6.05,.48,.19,5.6,light);
    for(let j=0;j<12;j++)box(10.42,13.86,k*(3.47+j*.46),.34,.71,.21,trim);
    box(10.43,13.97,k*8.32,.51,1.04,1.29,trim);
    box(10.43,14.52,k*8.32,.61,.13,1.39,light);
    box(10.98,14.27,k*2.91,.55,1.49,.98,trim);
    box(10.98,15.07,k*2.91,.72,.16,1.11,light);
    box(0,13.86,k*8.72,20.61,.69,.32,trim);
    box(0,14.21,k*8.72,20.72,.1,.45,light);
  }
  box(-10.38,13.84,0,.35,.71,17.69,trim);
  for(let j=-8;j<=8;j++)box(10.87,14.84,j*.145,.37,.25+.48*Math.cos(j*.18)**2,.15,light);
  // Short entrance terrace and unobstructed walk under the portico.
  box(11.01,1.92,0,.09,3.2,3.49,dark);
  for(let i=-1;i<=1;i++){
    box(11.08,1.92,1.09*i,.12,2.69,1.005,0x523e30);
    box(11.16,2.18,1.09*i,.044,1.73,.84,0x363d3d);
    box(11.18,1.61,1.09*i+.39,.052,.29,.049,0xc2a35b);
  }
  solid(11.11,0,.21,3.5,0,3.63);
  for(let j=0;j<3;j++){
    const h=.42-j*.14,x=12.45+j*.18,d=2.92+j*.36;
    box(x,h-.085,0,d,.17,6.21,light);solid(x,0,d,6.21,h-.17,h);
  }
  for(const k of [-1,1]){
    box(13.52,2.15,k*2.68,.76,3.58,.74,trim);
    solid(13.52,k*2.68,.76,.74,.42,4);
    box(13.48,2.22,k*1.95,.31,3.58,.32,light);
    solid(13.48,k*1.95,.31,.32,.42,4);
    for(const y of [.64,3.76])box(13.52,y,k*2.68,.9,.38,.91,light);
    for(let j=0;j<8;j++)box(13.51,.87+j*.36,k*2.68,.8,.036,.78,shade);
  }
  box(12.49,4.16,0,3.49,.56,6.41,trim);solid(12.49,0,3.49,6.41,3.88,4.44);
  box(14.01,4.86,0,.34,.88,6.38,trim);
  for(let j=-7;j<=7;j++)box(14.19,4.87,j*.394,.042,.42,.12,shade);
  box(14.03,5.39,0,.54,.21,6.61,light);
  for(const k of [-1,1])box(12.47,4.89,k*3,3.08,.94,.32,trim);
  // Red perimeter wall with an open central gate and a street footway.
  box(16.46,-.17,0,10.97,.52,34,0xbeb4a3);
  for(const k of [-1,1]){
    const z=k*9.28;
    masonry(true,[[16.33,.56,z,.33,3.12,15.24],[16.33,.65,k*1.71,.58,3.42,.58]]);
    solid(16.33,z,.35,15.24,-1,2.27);solid(16.33,k*1.71,.58,.58,-1,2.52);
    box(16.33,2.18,z,.48,.17,15.25,0xd7cdb9);
    for(let j=0;j<4;j++)box(16.33,2.38+j*.06,k*1.71,.73-j*.15,.066,.73-j*.15,light);
  }
  for(let j=-16;j<=16;j++)box(19.29,.094,j,5.16,.01,.018,0x908475);
  for(let j=0;j<4;j++)box(17.48+j*1.16,.095,0,.017,.01,34,0x91897f);
  // Two circular roadside signs facing approaching southbound traffic.
  box(20.81,1.49,2.71,.068,3.02,.071,steel);
  const icon=document.createElement('canvas');icon.width=256;icon.height=512;
  const ctx=icon.getContext('2d');
  function circle(x,y,r,col,b){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=col;
    if(b){ctx.lineWidth=b;ctx.strokeStyle=col;ctx.stroke()}else ctx.fill();
  }
  for(const y of [128,384]){
    circle(128,y,126,'#962322');circle(128,y,109,'#f9f7ef');
  }
  ctx.font='bold 136px sans-serif';ctx.textAlign='center';ctx.fillStyle='#202327';ctx.fillText('30',128,175);
  for(const x of [74,182])circle(x,399,36,'#22282a',8);
  ctx.strokeStyle='#202327';ctx.lineWidth=8;ctx.beginPath();
  for(const [x,y] of [[74,399],[119,399],[159,357],[104,357],[74,399],[104,357],[119,399],[97,343],[111,343],[97,343],[90,343]])ctx.lineTo(x,y);
  ctx.moveTo(182,399);ctx.lineTo(153,338);ctx.lineTo(172,338);ctx.stroke();
  ctx.beginPath();ctx.strokeStyle='#962322';ctx.lineWidth=17;ctx.moveTo(52,306);ctx.lineTo(204,462);ctx.stroke();
  const map=new T.CanvasTexture(icon);map.colorSpace=T.SRGBColorSpace;
  const panel=new T.Mesh(new T.PlaneGeometry(.67,1.34),new T.MeshLambertMaterial({map,alphaTest:.45}));
  panel.rotation.y=Math.PI;panel.position.set(20.81,2.67,2.666);
  panel.material.addEventListener('dispose',()=>map.dispose());site.add(panel);
  for(const y of [2.33,3]){
    const disc=new T.Mesh(new T.CylinderGeometry(.329,.329,.042,24),new T.MeshLambertMaterial({color:steel}));
    disc.rotation.x=Math.PI/2;disc.position.set(20.81,y,2.71);site.add(disc);
  }
  // Ivy at the south pier and clipped greenery behind the wall.
  for(let i=0;i<42;i++){
    const f=i/41;
    green.push([14+.37*rng(),1+4.62*f,2.93+.46*Math.sin(i),.55,.69,.55+rng()*.35,0x52622c]);
    green.push([15.42,2.05+rng()*.36,3.08+13*f,.86,.61+rng()*.72,.74,i%2?0x48572b:0x536632]);
  }
  function instance(geo,items){
    const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),items.length);
    const pose=new T.Object3D(),tint=new T.Color();
    items.forEach(([x,y,z,w,h,d,col],i)=>{
      pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.updateMatrix();
      mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,tint.setHex(col));
    });
    mesh.castShadow=!coarse;mesh.receiveShadow=true;site.add(mesh);
  }
  instance(new T.BoxGeometry(),parts);instance(new T.DodecahedronGeometry(1),green);
  return {root,blocks,rings};
}
