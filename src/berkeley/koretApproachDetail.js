// Bancroft east ramp. Stations run north from the southeast corner.
// DAC Entrance-Main looks up the east flank. Entrance-Side is a different wall.
export function koretRamp(length,landing,grade){
  const start=.38,end=length/2-3,center=1.36,half=.88;
  const toe=grade(start-length/2,center)+.03;
  const height=s=>toe+(landing-toe)*(s-start)/(end-start);
  return {start,end,center,half,height,
    surface:(u,v)=>u>=start-length/2&&u<=-3&&Math.abs(v-center)<=half
      ?height(u+length/2):null};
}
export function koretApproachDetail({ring,ground,quad,contact,grade}) {
  const corner = ring[24], landing = ring[25], south = ring[20];
  if (!corner || !landing || !south) return;
  const axis = (a,b) => {
    const x=b[0]-a[0], z=b[1]-a[1], length=Math.hypot(x,z);
    return [x/length,z/length,length];
  };
  const [ux,uz,length] = axis(corner,ring[0]);
  const [rx,rz,width] = axis(ring[19],ring[21]);
  if (length<53 || length>58 || width<10 || width>12 || uz>=0 || rx<=0) return;

  // Station increases north. Return away from the clear strip on both sides.
  const east = (s,d) => [corner[0]+ux*s-uz*d, corner[1]+uz*s+ux*d];
  const {start,end,center,half,height}=koretRamp(length,grade,
    (u,v)=>ground(...east(u+length/2,v)));
  const deck=(s,d,h=height(s))=>{
    const [x,z]=east(s,d);
    return [x,h,z];
  };
  const inner=center-half,outer=center+half;
  quad(deck(start,inner),deck(start,outer),deck(end,outer),deck(end,inner),0xd9cebc);
  const bronze = 0x766953, ferrule = 0x635846;
  // Longitudinal grain in the host's vertex-colour batch. The narrow bands
  // wrap with the section through each bend, independent of light direction.
  const grain = [0x776a54,0x80735c,0x766953,0x71654f,0x796c55,0x766953];
  function sweep(path,radius,finish) {
    let last;
    for(let i=0;i<path.length;i++){
      const [x,y,z]=path[i], a=path[Math.max(0,i-1)], b=path[Math.min(i+1,path.length-1)];
      const dx=b[0]-a[0], dz=b[2]-a[2], l=Math.hypot(dx,dz);
      const section=grain.map((_,j)=>{
        const t=j*Math.PI/3, h=radius*Math.cos(t);
        return [x-dz*h/l,y+radius*Math.sin(t),z+dx*h/l];
      });
      if(last) for(let j=0;j<6;j++){
        const k=(j+1)%6;
        quad(last[j],section[j],section[k],last[k],finish??grain[j]);
      }
      last=section;
    }
  }
  // Local right cross up faces out. Build slender rectangular hardware
  // directly in the same batch, without adding collision or light proxies.
  function solid([x,z],u,v,y,w,h,depth,color){
    const face=t=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
      [x+u*i*w/2-v*t*depth/2,y+j*h/2,z+v*i*w/2+u*t*depth/2]);
    const f=face(1), b=face(-1);
    quad(...f,color);
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      quad(b[j],b[k],f[k],f[j],color);
    }
    quad(...b.reverse(),color);
  }
  for(const side of [-1,1]){
    const d=center+side*half;
    const a=side>0?start:end,b=side>0?end:start;
    quad(deck(a,d),deck(a,d,height(a)-2),deck(b,d,height(b)-2),deck(b,d),0xb2a38e);
    const count=Math.ceil((end-start)/2.1), rail=[];
    for(let i=0;i<=count;i++){
      const s=start+(end-start)*i/count, p=east(s,d), y=height(s);
      if(i&&contact){
        const step=(end-start)/count;
        contact(...east(s-step/2,d),step,.052,-Math.atan2(uz,ux),height(s-step)-.12,y+.94);
      }
      const post=(offset,w,h,finish)=>solid(p,ux,uz,y+offset,w,h,w,finish);
      post(.012,.092,.034,ferrule);
      post(.46,.035,.87,bronze);
      post(.881,.049,.052,ferrule);
      rail.push([p[0],y+.91,p[1]]);
    }
    const y=rail[0][1];
    const turn=(s,out)=>{
      const [x,z]=east(s,d+side*out);
      return [x,y,z];
    };
    const tail=turn(start-.10,.395);
    const bend=[tail];
    for(let j=0;j<=5;j++){
      const t=j*Math.PI/10;
      bend.push(turn(start-.10*Math.cos(t),.10-.10*Math.sin(t)));
    }
    rail.shift();
    sweep([...bend,...rail],.026);
    const base=ground(tail[0],tail[2]);
    // Keep the returned rail and its end post solid outside the clear ramp.
    if(contact){
      const yaw=-Math.atan2(uz,ux);
      const [x,,z]=bend[1];
      contact(tail[0],tail[2],.037,.037,yaw,base,y+.024);
      contact((tail[0]+x)/2,(tail[2]+z)/2,.052,Math.hypot(x-tail[0],z-tail[2]),yaw,y-.026,y+.026);
    }
    solid([tail[0],tail[2]],ux,uz,(base+y)/2,.037,y-base,.037,bronze);
    solid([tail[0],tail[2]],ux,uz,base+.01,.092,.034,.092,ferrule);
    for(const [x,h,z] of [tail,rail[rail.length-1]])
      solid([x,z],ux,uz,h,.052,.048,.052,bronze);
  }

  // Three photographed bays around the south entry node. The generic
  // facade has no registered south leaf. Keep the actuator on the pier.
  const along=-2.04+1.26;
  const place=(a,d)=>[south[0]+rx*a-rz*d,south[1]+rz*a+rx*d];
  const fixtureCenter=ground(...place(along,.32))+1.01;
  const plate=(a,h,d,w,height,depth,color)=>
    solid(place(along+a,d),rx,rz,fixtureCenter+h,w,height,depth,color);
  plate(0,0,.151,.154,.187,.302,0x645d50);
  plate(0,0,.309,.139,.172,.014,0x958a74);
  // Fine horizontal brushing across the pressure pad.
  for(let i=-6;i<=6;i++)
    plate(0,i*.01,.319,.105,.01,.006,[0xa69980,0xada188,0xa89b83][(i+6)%3]);
  for(const h of [-.075,.075]) plate(0,h,.318,.009,.009,.004,0x514d45);
}
