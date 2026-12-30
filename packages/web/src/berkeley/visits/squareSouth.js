// South edge of Kim Il Sung Square. Ministry of Foreign Economic
// Relations and Cabinet Secretariat. Local -Z faces the square.
// OpenFreeMap 14/13915/6260, POIs 61503733 and 4738248342.
// Street elevations: Commons File:On_Kim_Il-sung_square.JPG (2012)
// and File:Kim_Il_Sung_Square,_Pyongyang,_North_Korea.jpg (2008).
// Rear fenestration estimated. Closed exteriors, no invented inscriptions.
export const anchor=[-103.9,1484.4];
const yaw=-.227,c=Math.cos(yaw),s=Math.sin(yaw);
const world=([x,z])=>[anchor[0]+c*x+s*z,anchor[1]-s*x+c*z];
const wings=[
  [0,0,99,20.6,31],[1,20.6,18,101.3,31],[79.5,20.6,98,101.3,31],
  [-.3,101.3,21.7,122.6,31],[76.9,101.3,99.4,122.7,31],
  [42.1,20.6,57,25.5,31],[40.55,75.2,58.6,105.1,31],
  [35.7,105.1,63.65,121.1,31],[40.8,121.1,58.6,124.5,31],
  [21.7,110.7,35.7,119.8,15],[63.65,110.7,76.9,119.8,15],
  [40.8,26.3,53.1,73.5,5],[57.8,21.9,66.45,75.1,5],[58.6,75.1,66.25,105,5],
  [-96.6,-22.4,-49.9,-6.45,22],[-96.6,-6.45,-77.1,8.65,22],
  [-49.9,-15.85,-38.9,-6.45,19],[-54.8,-6.45,-38.9,131.7,19],
  [-62.2,131.7,-38.9,147,19],
];
export function covers(e,n){
  const dx=e-anchor[0],dz=n-anchor[1],x=c*dx-s*dz,z=s*dx+c*dz;
  // The centroid of the combined map footprint can be in the courtyard.
  if(x>=-.6&&x<100&&z>-.25&&z<124.7)return true;
  return wings.some(([l,a,r,b])=>x>=l-.34&&x<=r+.34&&z>=a-.34&&z<=b+.34);
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[],boxes=[],columns=[];
  root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  root.name='Kim Il Sung Square · South frontage';
  const stone=0xe6d4b5,cream=0xf0e3c9,white=0xf6eddc,ochre=0xdbc195;
  const reveal=0xa88d6e,granite=0xb39d88,slate=0x817d73;
  const box=(x,y,z,w,h,d,col)=>boxes.push([x,y,z,w,h,d,col]);
  const hit=(x,z,w,d,lo,hi)=>blocks.push([...world([x,z]),w,d,yaw,lo,hi]);
  function wall(x,z,nx,nz){
    return (u,y,v,w,h,d,col)=>box(x+nz*u+nx*v,y,z-nx*u+nz*v,nx?d:w,h,nx?w:d,col);
  }
  function windowBay(draw,u,y,w,h,i,detail){
    const glass=[0x506470,0x475864,0x5b7079,0x43515c,0x697a7e][Math.abs(i)%5];
    draw(u,y,.038,w+.23,h+.19,.075,reveal);
    draw(u,y,.083,w,h,.024,glass);
    draw(u,y,.105,.073,h,.056,cream);
    draw(u,y+h*.22,.107,w,.078,.061,cream);
    if(detail){
      draw(u,y-h*.5-.13,.17,w+.53,.18,.34,white);
      draw(u,y+h*.5+.16,.16,w+.47,.23,.32,white);
      for(const k of [-1,1])draw(u+k*(w/2+.12),y,.103,.154,h+.16,.18,cream);
    }
  }
  function row(draw,width,height,step,detail=false){
    const n=Math.floor(width/step),floors=height>26?7:height>20?5:height>17?4:height>10?3:1;
    for(let j=0;j<floors;j++)for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*width/n;
      windowBay(draw,u,1.05+(j+.5)*(height-2.3)/floors,1.57,2.41,i*17+j*9,detail);
    }
  }
  for(let i=0;i<wings.length;i++){
    const [l,a,r,b,h]=wings[i],x=(l+r)/2,z=(a+b)/2,w=r-l,d=b-a;
    rings.push([[l,a],[r,a],[r,b],[l,b]].map(world));
    hit(x,z,w,d,-Infinity,h);
    box(x,-1.95,z,w,6.1,d,granite);
    box(x,h*.5+.1225,z,w,h-1.955,d,i>=14?ochre:stone);
    box(x,h-.63,z,w,.45,d,cream);
    box(x,h-.2825,z,w,.245,d,white);
    box(x,h-.08,z,w,.16,d,slate);
    if(h>10){
      for(const k of [-1,1]){
        box(x,h+.19,z+k*(d/2-.14),w,.38,.25,cream);
        box(x+k*(w/2-.14),h+.19,z,.25,.38,d-.55,cream);
      }
    }
    if(i===0){
      for(const k of [-1,1])row(wall(x+k*31.2,b,0,1),38,h,3.5);
    }else if(i!==5&&i!==16){
      if(i!==1&&i!==2&&i!==11&&i!==13&&i!==15&&i!==17&&i!==18)
        row(wall(x,a,0,-1),w,h,3.53,i===14);
      if(i!==6&&i!==14&&i!==17)row(wall(x,b,0,1),w,h,3.61);
    }
    for(const k of [-1,1]){
      if((i===14&&k>0)||(i===16&&k<0)||(i===9||i===10))continue;
      const draw=wall(k>0?r:l,z,k,0);
      row(draw,d,h,3.85,(i<=2||i===17)&&!coarse);
      if(h>17){
        draw(0,5.17,.16,d,.27,.32,cream);
        draw(0,h-1.72,.124,d,.20,.25,cream);
      }
    }
  }
  // Central seven-storey screen, projecting terminal bays and paired
  // rendered columns above the rusticated base. No closed crossing at the road.
  const front=wall(49.5,0,0,-1);
  for(const k of [-1,1]){
    const u=k*39.9;
    front(u,15.6,.49,19.2,30.8,.98,stone);
    hit(49.5-u,-.49,19.2,.98,0,31);
    const end=wall(49.5-u,-.98,0,-1);
    row(end,18.3,31,3.55,true);
    for(const x of [-9.18,9.18]){
      end(x,15.86,.14,.69,29.52,.28,cream);
      for(let j=0;j<15;j++)end(x,1.5+1.87*j,.201,.77,.24,.41,white);
    }
    for(const [y,h,d] of [[1.04,.32,.39],[5.20,.41,.58],[26.31,.5,.51],[30.47,.58,1.02]])
      end(0,y,d/2,19.55,h,d,white);
  }
  for(let i=-8;i<=8;i++){
    const u=i*3.53;
    if(Math.abs(i)<=1){
      front(u,2.29,.068,2.81,4.23,.137,0x594439);
      for(const k of [-1,1]){
        front(u+k*.61,2.32,.151,1.04,3.16,.17,0x41525a);
        front(u+k*.13,1.83,.26,.067,.82,.094,0xb49b68);
      }
    }else windowBay(front,u,2.71,1.98,2.7,i,true);
    for(let j=0;j<6;j++)windowBay(front,u,7.08+j*4.02,1.91,2.55,i+2*j,true);
  }
  for(let i=0;i<18;i++){
    const u=(i-8.5)*3.53;
    for(const y of [5.89,25.24])front(u,y,1.06,1.51,.63,1.41,white);
    columns.push([49.5-u,15.55,-1.09,.609,18.72,.609,white]);
    for(const y of [6.35,24.76])columns.push([49.5-u,y,-1.09,.733,.32,.733,cream]);
  }
  for(const [y,h,d,col] of [[5.04,.66,2.15,cream],[5.46,.2,2.35,white],[25.78,.57,2.25,cream],[26.19,.26,2.45,white],[29.41,.38,1.22,cream],[30.52,.73,1.98,white]]){
    front(0,y,d/2,60.61,h,d,col);hit(49.5,-d/2,60.61,d,y-h/2,y+h/2);
  }
  for(let i=0;i<67;i++)front((i-33)*.88,29.92,1.07,.39,.44,.32,white);
  // The cabinet block has its own scale, cornice and setback from the square.
  for(let i=0;i<12;i++)box(-94.15+i*3.83,11.25,-22.62,.53,19.68,.44,cream);
  for(const y of [1.15,5.3,18.62,21.69])box(-73.25,y,-22.79,47.44,.35,.78,white);
  // Shared hardware instances keep repeated window bars inexpensive.
  function batch(g,items){
    const mesh=new T.InstancedMesh(g,new T.MeshPhongMaterial({shininess:9,specular:0x151411}),items.length);
    const m=new T.Matrix4(),color=new T.Color();
    items.forEach(([x,y,z,w,h,d,col],i)=>{
      mesh.setMatrixAt(i,m.makeScale(w,h,d).setPosition(x,y,z));
      mesh.setColorAt(i,color.setHex(col));
    });
    mesh.receiveShadow=true;mesh.castShadow=!coarse;root.add(mesh);
  }
  batch(new T.BoxGeometry(),boxes);
  batch(new T.CylinderGeometry(.88,1,1,coarse?10:18),columns);
  return {root,blocks,rings};
}
