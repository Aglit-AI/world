// Chilsongmun, Moran Hill. Coordinates in metres east and south of Mansu Hill.
// OSM 408005099. Bay dimensions from the 2015 Naenara description at
// kfausa.org/chilsong-gate-foot-moran-hill-pyongyang/ . Proportions and colours
// estimated from kp.china-embassy.gov.cn/dssghd/202602/t20260202_11848967.htm .
export const anchor=[119.2,-428.1];

export function build(T,coarse){
  const [e,s]=anchor,root=new T.Group(),blocks=[],rings=[];
  root.position.set(e,0,s);
  root.name='Chilsongmun';
  const p=[],rgb=[],norm=[],idx=[],tone=new T.Color(),V=T.Vector3,pi=Math.PI;
  function add(g,col,gain=1){
    const k=p.length/3,P=g.attributes.position,N=g.attributes.normal;
    tone.set(col).multiplyScalar(gain);
    for(let i=0;i<P.count;i++){
      p.push(P.getX(i),P.getY(i),P.getZ(i));norm.push(N.getX(i),N.getY(i),N.getZ(i));
      rgb.push(tone.r,tone.g,tone.b);
    }
    if(g.index)for(const a of g.index.array)idx.push(k+a);
    else for(let j=0;j<P.count;j++)idx.push(k+j);
    g.dispose();
  }
  function box(x,y,z,w,h,d,col,gain=1){
    add(new T.BoxGeometry(w,h,d).translate(x,y,z),col,gain);
  }
  function panel(a,b,c,d,col,gain=1){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3));
    g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();add(g,col,gain);
  }
  function beam(a,b,r,col,n=6){
    const A=new V(...a),B=new V(...b),mid=A.clone().lerp(B,.5);
    const g=new T.CylinderGeometry(r,r,A.distanceTo(B)+.006,n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),B.sub(A).normalize()));
    add(g.translate(mid.x,mid.y,mid.z),col);
  }
  function solid(x,z,w,d,lo,hi){
    blocks.push([e+x,s+z,w,d,0,lo,hi]);
  }
  const stone=0xaaa294,mortar=0x776f62,cap=0xbfb6a5,grey=0xa0998c;
  const tile=0x30343a,slate=0x484a50,lip=0x686e71,red=0xaa4432,wood=0x864335;
  const mint=0x92b6a0,jade=0x296a60,indigo=0x34485d,cream=0xe0cda0;
  const sides=[-1,1],hw=5.33,hd=3.58,r=1.39,spring=2.14,deck=5.36;
  const noise=(i,j)=>.91+.135*Math.sin(i*181.3+j*33.71)+.061*Math.cos(33*i+j*163);
  // The vault is open from both directions. Same strip boundaries for masonry
  // and collision. The low edge of each overhead strip limits jump clearance.
  for(const sign of sides){
    const x=sign*(hw+r)/2;
    solid(x,0,hw-r,2*hd,-Infinity,deck);
    box(x,(deck-2)/2,0,hw-r,deck+2,2*hd-.074,mortar);
    rings.push([[r,-hd],[hw,-hd],[hw,hd],[r,hd]].map(([a,b])=>[e+sign*a,s+b]));
    for(let i=0;i<16;i++){
      const a=pi*.5*i/16,b=pi*.5*(i+1)/16;
      const l=sign*r*Math.sin(a),u=sign*r*Math.sin(b),A=spring+r*Math.cos(a),B=spring+r*Math.cos(b);
      solid((l+u)/2,0,Math.abs(u-l),2*hd,B,deck);
      panel([l,A,-hd],[u,B,-hd],[u,B,hd],[l,A,hd],grey,.72);
      for(const side of sides){
        const z=side*(hd-.04);
        panel([l,A,z],[u,B,z],[u,deck,z],[l,deck,z],mortar);
      }
    }
    // Inner jambs and stone returns. Each bed is broken into dressed blocks.
    for(let j=-3;j<15;j++){
      const y=(j+.5)*deck/15,dz=2*hd/7;
      for(let i=0;i<7;i++){
        const z=-hd+dz*(i+.5),tint=noise(i+sign,j);
        box(hw*sign,y,z,.071,deck/15-.013,dz-.012,stone,tint);
        if(j<6)box(r*sign,y,z,.037,deck/15-.013,dz-.012,grey,.74*tint);
      }
    }
    for(let j=-3;j<15;j++){
      const y=j*deck/15,H=deck/15-.013;
      const edge=h=>h<=spring?r+.417:Math.sqrt(Math.max(0,(r+.417)**2-(h-spring)**2));
      const left=edge(y),next=edge(y+H);
      const count=j>=11?6:4;
      for(let i=0;i<count;i++){
        const fraction=k=>k===0?0:k===count?1:(k+(j%2?.28:-.12))/count;
        const a=fraction(i),b=fraction(i+1),c=noise(i+sign*15,j);
        for(const wall of sides){
          const z=wall*(hd+.006*c);
          const pt=(t,h,x,gap)=>[sign*(x+(hw-x)*t+gap),h,z];
          panel(pt(a,y,left,.007),pt(b,y,left,-.007),pt(b,y+H,next,-.007),pt(a,y+H,next,.007),stone,c);
        }
      }
      if(j<6)box(sign*(r+.208),y+H/2,0,.407,H,hd*2+.13,cap,noise(j,3));
    }
    // Gatehouse sits between projecting flanks of the older wall.
    for(let i=0;i<3;i++){
      const x=sign*(hw+.63+i*1.26),z=-i*.57,y=deck-.24*i;
      solid(x,z,1.26,3,-Infinity,y+.17);
      box(x,y/2-1.2,z,1.26,y+2.4,3,mortar);
      for(let j=-4;j<14;j++)box(x,(j+.5)*y/14,z,1.249,y/14-.014,3.064,stone,noise(i+1,j-2));
      box(x,y+.085,z,1.28,.17,3.21,cap);
    }
  }
  // Projecting voussoirs, including a deeper crown key.
  for(let i=0;i<19;i++){
    const A=pi*i/19+.003,B=pi*(i+1)/19-.003,R=r+.417+(i===9?.083:0);
    const q=(a,f,z)=>[f*Math.cos(a),spring+f*Math.sin(a),z];
    for(const side of sides){
      const z=side*(hd+.074);
      panel(q(A,r,z),q(B,r,z),q(B,R,z),q(A,R,z),cap,noise(i,1));
      panel(q(A,R,z),q(B,R,z),q(B,R,side*(hd-.03)),q(A,R,side*(hd-.03)),grey);
    }
    panel(q(A,r-.006,-hd-.074),q(B,r-.006,-hd-.074),q(B,r-.006,hd+.074),q(A,r-.006,hd+.074),grey,.76*noise(i,2));
  }
  box(0,deck-.103,0,2*hw+.1,.206,hd*2+.19,cap);
  for(const side of sides){
    solid(0,side*3.31,2*hw,.41,deck,deck+.78);
    solid(side*5.07,0,.41,6.35,deck,deck+.78);
    for(let i=0;i<9;i++){
      const x=(i-4)*1.18,z=side*3.31;
      box(x,deck+.29,z,1.167,.58,.41,stone,noise(i,0));
      box(x,deck+.66,z,1.172,.16,.5,cap);
    }
    box(side*5.07,deck+.29,0,.41,.58,6.22,grey);
    box(side*5.07,deck+.66,0,.47,.16,6.22,cap);
  }

  // The three frontage bays span 7.38 m. The centre is wider and has
  // a raised timber floor. Two 2.18 m bays return down each flank.
  const posts=[-3.69,-1.41,1.41,3.69],postTop=7.94;
  for(let i=0;i<11;i++)box((i-5)*.25,deck+.091,0,.244,.182,4.33,wood,noise(i,2));
  solid(0,0,2.78,4.33,deck,deck+.182);
  for(const x of posts)for(const z of [-2.18,0,2.18]){
    if(!z&&Math.abs(x)<2)continue;
    solid(x,z,.28,.28,deck,postTop);
    box(x,deck+.129,z,.435,.258,.435,cap);
    beam([x,deck+.24,z],[x,postTop,z],.143,red,coarse?10:16);
    beam([x,deck+.25,z],[x,deck+.32,z],.165,wood,12);
    beam([x,7.53,z],[x,7.67,z],.16,mint,12);
    // Interlocking bracket ends, with thin painted bands on the exposed faces.
    for(let k=0;k<3;k++){
      const y=7.711+k*.144,w=.47+.29*k,d=.42+.39*k;
      box(x,y,z,w,.131,.19,k===1?indigo:jade);
      box(x,y+.044,z,.189,.125,d,k===1?red:jade);
      for(const side of sides){
        box(x+side*(w/2-.029),y,z,.059,.12,.194,mint);
        box(x,y+.044,z+side*(d/2-.03),.198,.114,.063,mint);
        box(x,y+.047,z+side*d/2,.068,.067,.025,red);
      }
    }
  }
  for(const side of sides){
    const z=2.18*side;
    box(0,7.58,z,7.57,.146,.193,red);
    box(0,7.73,z,7.67,.13,.212,jade);
    box(0,7.82,z,7.71,.054,.221,cream);
    box(0,7.92,z,8.12,.139,.23,indigo);
    box(0,8.081,z,8.59,.178,.241,jade);
    box(side*3.69,7.71,0,.19,.203,4.61,red);
    box(side*3.69,7.87,0,.203,.12,4.78,mint);
    box(side*3.69,8.05,0,.23,.24,5.24,jade);
    for(let i=-10;i<=10;i++){
      const x=i*.348;
      box(x,7.72,z+side*.114,.188,.05,.02,mint);
      box(x,7.92,z+side*.125,.151,.078,.02,red);
    }
    for(const x of posts){
      const a=[x,8.1,z],b=[x,9.07,side*1.32],c=[x,9.83,0];
      beam(a,b,.104,jade);beam(b,c,.096,wood);
    }
    // Closed gable from the tie beam up to the ridge.
    const x=side*3.69;
    panel([x,8.15,-2.2],[x,8.15,2.2],[x,9.95,.02],[x,9.95,-.02],0x894533);
    beam([x,8.16,-2.23],[x,9.95,0],.117,mint);
    beam([x,8.16,2.23],[x,9.95,0],.117,mint);
  }
  // Small dark tablet over the northern approach. Right-to-left Hanja.
  box(0,7.698,-2.326,1.52,.57,.087,wood);
  box(0,7.698,-2.375,1.434,.499,.021,0x1b333d);
  // Model the lettering as raised strokes so it does not depend on local fonts.
  const seven=[[-4,-.2,4,1.1],[-.89,4,-.89,-3,0,-3.65,3,-3.65,3.77,-3,3.77,-1.8]];
  const star=[[-2.6,.81,-2.6,4,2.6,4,2.6,.81,-2.6,.81],[-2.6,2.44,2.6,2.44],
    [-2.41,.39,-3.39,-1.69],[-2.93,-.43,3.41,-.43],[0,.29,0,-3.72],
    [-2.58,-2,2.64,-2],[-4,-3.72,4,-3.72]];
  const gate=[[-3.72,-4,-3.72,3.82,-.77,3.82,-.77,.46,-3.72,.46],
    [-3.72,2.17,-.77,2.17],[.77,.46,.77,3.82,3.72,3.82,3.72,-3.84,2.42,-3.51],
    [.77,2.17,3.72,2.17],[.77,.46,3.72,.46]];
  for(const [offset,lines] of [[-.452,seven],[0,star],[.452,gate]]){
    for(const line of lines)for(let i=2;i<line.length;i+=2){
      const point=j=>[offset-line[j]*.041,7.698+line[j+1]*.047,-2.391];
      beam(point(i-2),point(i),.011,0xd7c398);
    }
  }
  // The single ridge and tile courses follow a shallow sweep. A wider
  // upturn at each end raises the outermost rafters above the parapet.
  const X=5.22,Z=3.59;
  function roof(x,z,dy=0){
    const u=Math.abs(x/X),v=Math.abs(z/Z);
    return [x,8.32+1.91*Math.max(0,1-v)**1.66+u**4*(.174+.395*v)+dy,z];
  }
  for(const side of sides){
    for(let i=-24;i<24;i++){
      const a=X*i/24,b=X*(i+1)/24;
      const r=(x,t,y=0)=>roof(x,Z*side*t/10,y);
      for(let j=0;j<10;j++){
        panel(r(a,j),r(b,j),r(b,j+1),r(a,j+1),tile,noise(i,j));
        panel(r(a,j,-.129),r(b,j,-.129),r(b,j+1,-.129),r(a,j+1,-.129),jade);
        beam(r(a,j,.021),r(a,j+1,.021),.052,slate);
        if(j>=5&&i%2===0)beam(r(a,j,-.184),r(a,j+1,-.184),.072,wood);
      }
      panel(r(a,10),r(b,10),r(b,10,-.18),r(a,10,-.18),slate);
      beam(r(a,10,-.154),r(b,10,-.154),.054,mint);
      beam(r(a,10),r(a,10.17),.061,lip,8);
      if(i%2===0)beam(r(a,10,-.184),r(a,10.08,-.184),.073,cream,8);
      if((i+24)%6===0)for(let j=0;j<6;j++){
        const centre=a+X/8,u=j*Z/6,v=(j+1)*Z/6;
        solid(centre,side*(u+v)/2,X/4,Z/6,roof(centre,v,-.245)[1],roof(centre,u,j===0?.29:.07)[1]);
      }
    }
    for(const x of [-X,X]){
      for(let j=0;j<10;j++){
        const a=Z*side*j/10,b=Z*side*(j+1)/10;
        beam(roof(x,a,.067),roof(x,b,.067),.125,slate,8);
        beam(roof(x,a,-.125),roof(x,b,-.125),.089,jade);
      }
    }
  }
  for(let i=-18;i<18;i++){
    const ridge=(j,y)=>roof(X*j/18,0,y+.26*(j/18)**10);
    beam(ridge(i,.084),ridge(i+1,.084),.182,tile,8);
    beam(ridge(i,.254),ridge(i+1,.254),.085,lip,8);
  }

  const g=new T.BufferGeometry();
  for(const [key,values] of [['position',p],['normal',norm],['color',rgb]])g.setAttribute(key,new T.Float32BufferAttribute(values,3));
  g.setIndex(idx);
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
  return {root,blocks,rings};
}
