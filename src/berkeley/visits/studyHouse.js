// Grand People's Study House. Footprint union and measured roof-part extents
// OpenFreeMap 14/13914,13915/6260. Relative coordinates from Mansudae.
// References: Uwe Brodrecht, 12 October 2015 (west doors), Nicor, August
// 2012 (east and balcony), Christophe95, October 2018 (roofscape).
// Estimated module spacing, grade transitions, decorative tiles and stair count.
export const anchor=[-419.6,1299.6];
const angle=-.25,c=Math.cos(angle),s=Math.sin(angle);
const world=(x,z)=>[-328+c*x+s*z,1325-s*x+c*z];
const outline=[
  [-14.8,-78.7],[-14.8,-73.0],[-23.3,-72.7],[-23.4,-65.5],[-40.6,-65.4],[-40.8,-71.6],
  [-68.9,-71.1],[-68.5,-66.0],[-74.7,-65.8],[-74.2,-43.0],[-68.4,-43.0],[-68.3,-36.8],
  [-65.9,-36.9],[-65.4,-23.7],[-84.4,-23.1],[-83.7,22.7],[-64.7,22.1],[-64.7,35.5],
  [-67.6,35.3],[-67.4,41.5],[-74.1,41.7],[-73.6,64.1],[-66.9,64.3],[-66.8,70.1],
  [-38.7,69.6],[-39.0,62.9],[-20.4,62.5],[-20.4,70.2],[-12.7,70.1],[-12.4,75.3],
  [32.5,74.8],[32.0,69.2],[39.2,69.3],[39.2,61.6],[61.6,61.2],[61.7,67.4],
  [92.8,67.1],[93.0,62.3],[97.3,62.1],[96.7,39.3],[92.4,39.4],[92.4,33.7],
  [81.4,33.6],[81.0,13.6],[83.4,13.5],[82.8,-22.7],[80.9,-22.7],[80.5,-40.8],
  [89.7,-40.8],[89.6,-46.5],[93.6,-46.1],[93.3,-69.5],[89.1,-69.3],[89.3,-74.2],
  [58.2,-73.9],[58.1,-66.7],[36.2,-66.4],[35.7,-73.9],[30.1,-73.4],[30.1,-79.2]
];
export const rings=[outline.map(([x,z])=>world(x,z))];
export function covers(east,south){
  const e=east+328,n=south-1325,x=c*e-s*n,z=s*e+c*n;
  if(x< -85||x>98||z< -80||z>76)return false;
  let inside=false;
  for(let i=0,j=outline.length-1;i<outline.length;j=i++){
    const [a,b]=outline[j],[u,v]=outline[i];
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside;
  }
  return inside;
}
export function build(T,coarse){
  const root=new T.Group(),local=new T.Group(),blocks=[];
  root.name='인민대학습당';local.position.set(-328,0,1325);local.rotation.y=angle;root.add(local);
  const stone=0xd4d1c5,trim=0xf3efdf,shadow=0x989489,wall=0xece9df,red=0x763329;
  const jade=0x226657,tile=0x237568,rib=0x448879,brass=0xaa8554,glass=0x374952;
  const p=[],n=[],v=[],idx=[],unit=new T.BoxGeometry(),paint=new T.Color();
  function add(g,color){
    const first=p.length/3;
    p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);paint.set(color);
    for(let j=0;j<g.attributes.position.count;j++)v.push(paint.r,paint.g,paint.b);
    for(const k of g.index.array)idx.push(first+k);
    g.dispose();
  }
  function box(x,y,z,w,h,d,col){
    const first=p.length/3,a=unit.attributes.position;
    paint.set(col);
    for(let i=0;i<a.count;i++){
      p.push(x+w*a.getX(i),y+h*a.getY(i),z+d*a.getZ(i));v.push(paint.r,paint.g,paint.b);
    }
    n.push(...unit.attributes.normal.array);
    for(const j of unit.index.array)idx.push(first+j);
  }
  function solid(x,z,w,d,hi,lo=-19){blocks.push([...world(x,z),w,d,angle,lo,hi])}
  // Emit uncapped tile rods directly into the batch. Their ends are
  // buried in ridge tiles or adjoining sections.
  const axis=new T.Vector3(),u=new T.Vector3(),q=new T.Vector3(),rgb=new T.Color();
  function beam(a,b,r,col){
    const m=r<.05?3:coarse?4:6,first=p.length/3;
    axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
    if(Math.abs(axis.y)<.92)u.set(axis.z,0,-axis.x);
    else u.set(0,axis.z,-axis.y);
    u.normalize();q.crossVectors(axis,u);rgb.set(col);
    for(let i=0;i<m;i++){
      const t=2*Math.PI*i/m,h=Math.cos(t),k=Math.sin(t);
      const x=u.x*h+q.x*k,y=u.y*h+q.y*k,z=u.z*h+q.z*k;
      for(const end of [a,b]){
        p.push(end[0]+r*x,end[1]+r*y,end[2]+r*z);
        n.push(x,y,z);v.push(rgb.r,rgb.g,rgb.b);
      }
      const j=first+2*i,l=first+2*((i+1)%m);
      idx.push(j,l,j+1,j+1,l,l+1);
    }
  }
  // Four swept roof patches share a ridge. Courses lift towards the
  // four hips, with raised hip tiles and a pale ridge cap at each end.
  function roof(x,y,z,w,d,rise,feature=false){
    const along=d>w,half=Math.min(w,d)/2,len=Math.max(w,d)/2;
    const peak=Math.max(1.1,len-half*.62),curl=Math.min(2.35,rise*.25);
    function at(a,b,h){return along?[x+b,y+h,z+a]:[x+a,y+h,z+b]}
    for(const sign of [-1,1]){
      for(const end of [false,true]){
        function point(u,t,lift=0){
          const a=len*(1-t)+peak*t,b=half*(1-t);
          const h=rise*(.16*t+.84*t*t)+curl*Math.pow(u,6)*(1-.8*t)+lift;
          return at(end?sign*a:a*u,end?b*u:sign*b,h);
        }
        const cols=feature?24:12,rows=coarse?4:7;
        const pos=[],indices=[];
        for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){
          pos.push(...point(i*2/cols-1,j/rows));
          if(i&&j){const k=pos.length/3-1;indices.push(k-rows-2,k-1,k,k-rows-2,k,k-rows-1)}
        }
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();
        add(g,tile);
        for(let i=0;i<cols;i++){
          const a=i*2/cols-1,b=(i+1)*2/cols-1;
          beam(point(a,0),point(b,0),.115,jade);
          beam(point(a,0,-.17),point(b,0,-.17),.077,trim);
        }
        const count=Math.ceil((end?half:len)*(coarse?.56:feature?2.02:1.15));
        for(let i=1;i<count;i++){
          const u=i*2/count-1;
          for(let j=0;j<3;j++)beam(point(u,j/3,.034),point(u,(j+1)/3,.034),.045,rib);
        }
        if(!end)for(const side of [-1,1])for(let j=0;j<rows;j++){
          beam(point(side,j/rows,.08),point(side,(j+1)/rows,.08),.18,rib);
        }
      }
      const a=at(sign*peak,0,rise+curl*.2+.15);
      beam(at(0,0,rise+.15),a,.24,rib);
      beam(a,at(sign*(peak+.48),0,rise+.76),.21,rib);
    }
  }
  // Pavilions sit on the shared library block. Two superimposed roof
  // rectangles form each cross pavilion where the survey records both axes.
  function mass(x,z,w,d,top,base=-19){
    box(x,(base+top)/2,z,w,top-base,d,wall);
    if(base<0)box(x,-8.1,z,w+.19,21.8,d+.19,shadow);
    box(x,top-.51,z,w+.74,.95,d+.74,stone);
    box(x,top-.07,z,w+.99,.18,d+.99,trim);
    solid(x,z,w,d,top,base);
  }
  function crown(x,z,w,d,base,peak,large=false){
    box(x,base-.34,z,w-1.48,.64,d-1.48,red);
    box(x,base-.71,z,w-2.08,.21,d-2.08,jade);
    box(x,base-.91,z,w-2.58,.19,d-2.58,stone);
    roof(x,base,z,w,d,peak-base,large);
  }
  function windows(x,z,length,y,h,count,sign=1,alongX=false){
    const pitch=length/count;
    function part(offset,t,dy,w,hh,d,col){
      if(alongX)box(x+t,y+dy,z+sign*offset,w,hh,d,col);
      else box(x+sign*offset,y+dy,z+t,d,hh,w,col);
    }
    part(.08,0,0,length,h,.18,glass);
    part(.13,0,-h/2,length+.35,.15,.35,trim);
    part(.21,0,h*.23,length,.089,.097,stone);
    for(let j=0;j<count;j++){
      const left=j*pitch-length/2;
      part(.22,left,0,.26,h+.19,.32,trim);
      if(!coarse)part(.21,left+pitch/2,0,.085,h,.11,stone);
    }
    part(.22,length/2,0,.26,h+.19,.32,trim);
  }
  // White balusters and recessed red-brown piers beneath tiled eaves.
  function gallery(x,z,len,y,h,count,sign=1,wide=false){
    const pitch=len/count;
    box(x+sign*.97,y-.15,z,2.48,.33,len+.61,trim);
    box(x+sign*2.07,y+1,z,.16,.18,len+.53,trim);
    box(x+sign*2.07,y+.22,z,.15,.13,len+.53,stone);
    for(let j=0;j<=count;j++){
      const a=z-len/2+pitch*j;
      box(x+sign*1.52,y+h*.5,a,.56,h,.56,wide?trim:red);
      box(x+sign*1.52,y+.34,a,.73,.72,.73,stone);
      box(x+sign*1.52,y+h-.65,a,.97,.23,.99,jade);
      box(x+sign*1.52,y+h-.39,a,1.37,.31,1.58,red);
      box(x+sign*1.52,y+h-.16,a,1.87,.18,2.12,brass);
      if(j===count)continue;
      const bars=coarse?4:9;
      for(let m=0;m<bars;m++)box(x+sign*2.07,y+.56,a+pitch*m/bars,.099,.91,.094,trim);
    }
  }
  mass(7.5,-1.8,136.1,120.0,24);
  mass(77.7,-4.8,4.67,30.28,24);
  mass(-69.68,-.51,18.89,37.72,24);
  // Setbacks of the four end bays and central returns on the north and south.
  for(const [x,z,direction] of [[-54.5,-54.3,-1],[-53.1,52.7,-1],[73.91,-57.32,1],[77.02,50.52,1]]){
    mass(x,z,22.16,28.39,24);
    mass(x+direction*14.19,z,6.57,16.54,24);
    const ax=x+direction*17.475;
    for(let j=0;j<5;j++)windows(ax,z,14.52,5.19+j*3.89,2.87,6,direction);
    for(const k of [-1,1])for(let j=0;j<4;j++)windows(x,z+14.2*k,19.54,8.98+j*3.84,2.82,8,k,true);
    box(x,24.92,z,20.3,1.84,25.48,wall);
    crown(x,z,30.2,33.7,25.92,31);
    crown(x+direction*9.93,z,20.06,22.94,24.31,28);
  }
  for(const [x,z,sign] of [[7.59,-62.53,-1],[9.67,58.58,1]]){
    mass(x,z,54.62,16.31,24);
    mass(x,z+sign*10.46,38.87,4.94,24);
    for(let floor=0;floor<5;floor++)windows(x,z+sign*12.93,37.04,5.53+3.81*floor,2.87,16,sign,true);
    box(x,25.6,z,39.75,3.2,26.28,wall);
    crown(x,z,59.6,22.53,25.68,33);
    crown(x,z,44.92,33.21,27.21,34);
  }
  for(const side of [-1,1]){
    for(let j=0;j<5;j++){
      windows(side>0?75.55:-60.55,-28.6,23.19,5.21+3.89*j,2.86,10,side);
      windows(side>0?75.55:-60.55,27,18.79,5.21+3.89*j,2.86,8,side);
    }
    for(const x of [-31.03,48.4]){
      for(let j=0;j<5;j++)windows(x,-1.8+side*60,18.6,5.42+3.89*j,2.77,7,side,true);
    }
  }
  // The square-facing gallery steps up to the central double roof.
  mass(7.68,-1.48,66.98,75.46,31,24);
  mass(31.52,-2.1,24.63,79.47,38,24);
  mass(31.58,-2.04,33.46,49.55,48,38);
  mass(-22.18,-.95,26.61,47.76,39,24);
  for(const [x,z,len,y,h,sign,bays] of [
    [80.035,-4.8,29.81,18.37,4.81,1,8],
    [43.835,-2.1,76.93,31.50,5.77,1,16],
    [48.31,-2.04,47.08,39.03,7.84,1,10],
    [-35.49,-.95,44.74,31.41,6.35,-1,9]
  ]){
    const side=Math.sign(sign);
    windows(x,z,len,y+h*.5,h*.83,bays*2,side);
    gallery(x,z,len,y,h,bays,side,true);
  }
  for(let j=0;j<4;j++)windows(80.04,-4.8,29.43,4.9+3.7*j,2.59,13);
  crown(73,-4.4,21.15,36.62,24.1,27.2);
  crown(-20.82,-1.44,19.51,82.34,32.56,40);
  for(const z of [-36.41,32.54])crown(6.2,z,52.69,13.46,32.18,38.1);
  crown(-23.4,-1.36,32.46,57.83,39.03,50.02,true);
  crown(31.48,-2.15,37.33,92.48,38.08,48.18,true);
  crown(31.58,-1.78,51.41,63.87,48.02,60.03,true);
  // West public approach. Broad transverse stair and portico with six
  // rose-coloured pillars, paired door pulls and glazed transoms.
  crown(-64.27,-.62,40.28,46.74,25.86,34,true);
  box(-64.44,24.98,-.52,29.45,1.91,37.1,stone);
  for(let i=0;i<20;i++){
    const y=.16*(i+1),x=-95+(i+.5)*.46;
    box(x,y-1.1,-.51,.46,2.2,37.4,stone);
    box(x-.186,y-.04,-.51,.088,.083,37.43,trim);
    solid(x,-.51,.46,37.4,y);
    for(const side of [-1,1]){
      const z=-.51+side*18.46;
      box(x,y-.24,z,.46,1.94,.51,shadow);
      box(x,y+.79,z,.46,.13,.58,trim);solid(x,z,.46,.51,y+.87);
    }
  }
  box(-82.46,1.1,-.51,6.68,4.2,37.5,stone);solid(-82.46,-.51,6.68,37.5,3.2);
  for(let i=-2;i<=2;i++){
    const z=-.51+i*6.91;
    box(-79.26,5.57,z,.34,4.73,6.25,red);
    for(let j=-2;j<=2;j++){
      const t=z+j*1.19;
      box(-79.45,5.55,t,.11,4.24,1.05,glass);
      box(-79.56,6.48,t,.1,.13,1.12,brass);
      box(-79.58,4.59,t+.34,.11,.81,.074,trim);
    }
    box(-79.44,8.09,z,.26,.31,6.3,brass);
  }
  for(let j=0;j<3;j++)windows(-79.125,-.51,36.05,10.57+4.36*j,3.91,23,-1);
  for(let j=0;j<=5;j++){
    const z=-.51+(j-2.5)*6.91;
    box(-82.96,13.04,z,1.14,19.68,1.1,0xba7975);
    box(-82.96,3.7,z,1.46,1.04,1.46,stone);
    solid(-82.96,z,1.18,1.11,23,3.2);
    for(let k=0;k<4;k++)box(-82.96,22.47+k*.33,z,1.51+k*.63,.31,1.53+k*.78,k%2?jade:red);
  }
  box(-81.47,23.41,-.51,6.45,1.13,40.59,trim);solid(-81.47,-.51,6.45,40.59,23.98,22.85);
  for(const side of [-1,1]){
    const z=-.51+side*18.84;
    for(let j=0;j<4;j++)windows(-68.92,z,17.11,6.04+4.34*j,3.25,7,side,true);
    // Fins sit on a continuous stone sill against the side returns.
    const mid=z+side*9.78;
    box(-61.89,1.49,mid,2.88,5.41,20.13,stone);
    box(-61.89,23.29,mid,2.88,1.15,20.13,trim);
    for(let j=0;j<8;j++){
      const t=z+side*(1.18+j*2.5);
      box(-61.81,13.46,t,2.66,18.91,.63,wall);
      solid(-61.81,t,2.66,.63,23);
    }
    solid(-61.89,mid,2.88,20.13,4.19);
  }
  unit.dispose();
  const g=new T.BufferGeometry();
  for(const [key,a] of [['position',p],['color',v],['normal',n]])g.setAttribute(key,new T.Float32BufferAttribute(a,3));
  g.setIndex(idx);
  const mesh=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x1b2625,shininess:21}));
  mesh.receiveShadow=true;mesh.castShadow=!coarse;local.add(mesh);
  return {root,rings,blocks};
}
