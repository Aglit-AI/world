// Potongmun, western gate of Pyongyang. OSM 398056904 and detailed
// building parts 1280622572–1280622627, 14/13914/6260. Korean Academy
// E0023582: 4.4 x 4.55 m passage, 14.8 x 9.15 m timber frame.
// Profile and landscape study from Tom's Potongmun Pyongyang (2), Apr 2014,
// and Christophe95's Potongmun 1, Oct 2018. Upper ornament and grades estimated.
export const anchor=[-956,565.5];
export function build(T,coarse){
  const [e,s]=anchor,root=new T.Group(),blocks=[],rings=[];
  const yaw=.749,C=Math.cos(yaw),S=Math.sin(yaw);
  const point=(x,z)=>[e+C*x+S*z,s+C*z-S*x];
  root.position.set(e,0,s);root.rotation.y=yaw;
  root.name='Potongmun';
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
    blocks.push([...point(x,z),w,d,yaw,lo,hi]);
  }
  const stone=0xbeb9af,mortar=0x766e61,cap=0xd3d0c8,grey=0xa0998c;
  const tile=0x30343a,slate=0x484a50,lip=0x686e71,red=0xaa4432,wood=0x864335;
  const mint=0x92b6a0,jade=0x296a60,indigo=0x34485d,cream=0xe0cda0;
  const sides=[-1,1],hw=11.42,hd=5.98,r=2.2,spring=2.35,deck=6;
  const noise=(i,j)=>.91+.135*Math.sin(i*181.3+j*33.71)+.061*Math.cos(33*i+j*163);
  // The vault is open from both directions. Same strip boundaries for masonry
  // and collision. The low edge of each overhead strip limits jump clearance.
  for(const sign of sides){
    const x=sign*(hw+r)/2;
    solid(x,0,hw-r,2*hd,-Infinity,deck);
    box(x,(deck-2)/2,0,hw-r,deck+2,2*hd-.074,mortar);
    rings.push([[r,-hd],[hw,-hd],[hw,hd],[r,hd]].map(([a,b])=>point(sign*a,b)));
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
    for(let j=-3;j<18;j++){
      const y=(j+.5)*deck/18,dz=2*hd/14;
      for(let i=0;i<14;i++){
        const z=-hd+dz*(i+.5),tint=noise(i+sign,j);
        box(hw*sign,y,z,.071,deck/18-.013,dz-.012,stone,tint);
        if(j<7)box(r*sign,y,z,.037,deck/18-.013,dz-.012,grey,.74*tint);
      }
    }
    for(let j=-3;j<18;j++){
      const y=j*deck/18,H=deck/18-.013;
      const edge=h=>h<=spring?r+.51:Math.sqrt(Math.max(0,(r+.51)**2-(h-spring)**2));
      const left=edge(y),next=edge(y+H);
      const count=j>=15?15:13;
      for(let i=0;i<count;i++){
        const fraction=k=>k===0?0:k===count?1:(k+(j%2?.28:-.12))/count;
        const a=fraction(i),b=fraction(i+1),c=noise(i+sign*15,j);
        for(const wall of sides){
          const z=wall*(hd+.006*c);
          const pt=(t,h,x,gap)=>[sign*(x+(hw-x)*t+gap),h,z];
          panel(pt(a,y,left,.007),pt(b,y,left,-.007),pt(b,y+H,next,-.007),pt(a,y+H,next,.007),stone,c);
        }
      }
      if(j<7)box(sign*(r+.25),y+H/2,0,.49,H,hd*2+.13,cap,noise(j,3));
    }

  }
  // Projecting voussoirs, including a deeper crown key.
  for(let i=0;i<25;i++){
    const A=pi*i/25+.003,B=pi*(i+1)/25-.003,R=r+.51+(i===12?.083:0);
    const q=(a,f,z)=>[f*Math.cos(a),spring+f*Math.sin(a),z];
    for(const side of sides){
      const z=side*(hd+.074);
      panel(q(A,r,z),q(B,r,z),q(B,R,z),q(A,R,z),cap,noise(i,1));
      panel(q(A,R,z),q(B,R,z),q(B,R,side*(hd-.03)),q(A,R,side*(hd-.03)),grey);
    }
    panel(q(A,r-.006,-hd-.074),q(B,r-.006,-hd-.074),q(B,r-.006,hd+.074),q(A,r-.006,hd+.074),grey,.76*noise(i,2));
  }
  box(0,deck-.103,0,2*hw+.1,.206,hd*2+.19,cap);

  // Stone battlements have shallow rectangular embrasures with a tiled cap.
  function breastwork(length,z,a,sections){
    for(let i=0;i<sections;i++){
      const x=(i-(sections-1)/2)*length/sections,w=length/sections;
      function brick(u,y,width,height,depth,col){
        const X=Math.cos(a)*u+Math.sin(a)*z,Z=Math.cos(a)*z-Math.sin(a)*u;
        add(new T.BoxGeometry(width,height,depth).rotateY(a).translate(X,deck+y,Z),col);
      }
      brick(x,.207,w-.018,.414,.48,stone);
      brick(x,.821,w-.013,.166,.48,cap);
      brick(x,.933,w-.012,.066,.55,tile);
      for(let k=0;k<4;k++)brick(x+(k-1.5)*w/4,.576,w/4-.16,.326,.48,stone);
      for(let k=0;k<10;k++)brick(x+(k-4.5)*w/10,.981,.074,.046,.57,slate);
    }
  }
  for(const side of sides){
    breastwork(2*hw,side*(hd-.28),0,9);

    solid(0,side*(hd-.28),2*hw,.53,deck,deck+1.012);

  }

  // Layered returns to the side staircases. The rear landings open
  // directly onto the shared deck. Under the vault the granite flagging
  // follows the longitudinal axis toward the two circular planting beds.
  for(const side of sides){
    const x=side*(hw+3.39),span=6.78;
    rings.push([point(side*hw,-5.1),point(side*18.2,-5.1),point(side*18.2,5.39),point(side*hw,5.39)]);
    box(x,deck/2-.51,-4.12,span,deck+1.02,2.03,stone);
    solid(x,-4.12,span,2.03,-Infinity,deck);
    for(const sign of [-1]){
      const z=sign*4.84;
      box(x,deck/2-.51,z,span,deck+1.02,.83,stone);
      box(x,deck+.12,z,span,.24,.9,cap);
      solid(x,z,span,.89,-Infinity,deck+.24);
      for(let j=1;j<=15;j++)box(x,j*.369,z,span+.012,.015,.855,mortar);
      for(let i=0;i<5;i++){
        const u=x+side*(i-2)*1.316;
        box(u,deck+.4,z,1.3,.355,.63,stone);
        box(u,deck+.63,z,1.31,.121,.78,cap);
        solid(u,z,1.3,.78,deck+.24,deck+.696);
      }
    }
    for(let i=0;i<34;i++){
      const z=-3.11+(i+.5)*7.54/34,H=deck*(33.5-i)/34;
      box(x,H/2-.1,z,span,H+.2,7.54/34,cap,noise(i,1));
      solid(x,z,span,7.54/34,-Infinity,H);
    }
    // Keep a full-width approach from the outer stair cheek at ground level.
    for(let j=0;j<8;j++){
      const z=side*(.72+j*1.44);
      box(0,.013,z,4.28,.071,1.422,cap,noise(j,side));
      for(let i=-1;i<=1;i++)box(i*1.05,.051,z,.013,.007,1.425,grey);
    }
    // Open iron-clad leaf against each jamb, leaving the centre clear.
    box(side*2.11,1.16,-4.65,.145,2.32,2.19,wood);
    solid(side*2.11,-4.65,.145,2.32,0,2.32);
    for(let j=0;j<5;j++)box(side*2.027,.21+j*.46,-4.65,.037,.111,2.19,0x4d4744);
  }

  // The inner tier is considerably narrower than the outer one.
  const X=7.4,Z=4.575,xs=[-X,-2.67,2.67,X],zs=[-Z,-1.57,1.57,Z];
  const timberStart=p.length,contactStart=blocks.length;
  function post(x,z,y,h,r){
      add(new T.CylinderGeometry(r*.91,r,h,12).translate(x,y+h/2,z),red);
      box(x,y+.102,z,r*2.6,.204,r*2.6,cap);
      beam([x,y+h-.33,z],[x,y+h-.12,z],r*1.04,jade,10);
    }
  function bracket(x,z,y){
      for(let k=0;k<3;k++){
        const w=.46+.237*k,d=.43+.26*k,b=y+k*.143;
        box(x,b,z,w,.137,.146,k===1?red:jade);
        box(x,b+.053,z,.145,.139,d,k===1?indigo:jade);
        for(const side of sides){
          box(x+side*(w/2-.043),b,z,.086,.14,.155,mint);
          box(x,b+.048,z+side*(d/2-.047),.152,.14,.095,mint);
          box(x,b+.048,z+side*d/2,.08,.09,.016,cream);
        }
      }
    }
    // Hip-and-gable roof with bowed eaves, raised arrises, exposed rafters
    // and a short vertical triangular tympanum. 
  function roof(X,Z,y,rise){
      const inset=Z*.62;
      const edge=t=>X-inset*Math.min(1,t*1.71);
      const up=(u,t)=>y+rise*Math.max(0,t)**1.65+(.155+.418*(1-t))*u**4;
      const point=(u,t,side,v=0)=>[u*edge(t),up(u,t)+v,Z*side*(1-t)];
      const n=2*Math.round(X/(coarse?.36:.265)),m=12;
      for(const side of sides){
        for(let i=0;i<n;i++){
          const a=i*2/n-1,b=(i+1)*2/n-1;
          for(let j=0;j<m;j++){
            const t=j/m,T=(j+1)/m,A=point(a,t,side),B=point(b,t,side),D=point(a,T,side);
            panel(A,B,point(b,T,side),D,tile,1+.049*Math.sin(i*13+j));
            panel(point(a,t,side,-.17),point(b,t,side,-.17),point(b,T,side,-.17),point(a,T,side,-.17),jade);
            beam(A,D,.057,0x55555b);
            if(j<m*.35&&i%2===0)beam(point(a,t,side,-.228),point(a,T,side,-.228),.073,wood);
          }
          panel(point(a,0,side),point(b,0,side),point(b,0,side,-.188),point(a,0,side,-.188),tile);
          beam(point(a,0,side,-.17),point(b,0,side,-.17),.058,mint);
          beam(point(a,0,side),point(a,-.012,side),.067,0x646168,8);
          if(i%2===0)beam(point(a,0,side,-.228),point(a,-.009,side,-.228),.077,cream);
        }
        for(let j=0;j<m;j++){
          const lo=j/m,hi=(j+1)/m,A=point(side,lo,1),B=point(side,hi,1);
          for(const k of sides)beam(point(side,lo,k,.081),point(side,hi,k,.081),.118,tile,8);
          const axis=a=>[a[0],a[1],0];
          for(const k of sides){
            const a=point(side,lo,k),b=point(side,hi,k);
            if(j<7){
              panel(a,b,axis(B),axis(A),tile);
              for(let i=1;i<Math.ceil(Z/.25);i++){
                const z=k*i*.25;
                if(Math.abs(z)<Math.abs(b[2]))beam([a[0],a[1],z],[b[0],b[1],z],.06,0x515357);
              }
            }else{
              const baseY=up(1,7/m)-.09;
              panel(a,b,[b[0],baseY,b[2]],[a[0],baseY,a[2]],red);
              beam([a[0]+side*.03,a[1]-.18,a[2]],[b[0]+side*.03,b[1]-.18,b[2]],.081,jade);
            }
          }
        }
        for(let i=0;i<5;i++)for(let j=0;j<6;j++){
          const u=(i+.5)/5,t=(j+.5)/6,w=edge(t);
          solid((u*2-1)*w,Z*side*(1-t),2*w/5,Z/6,up(2*u-1,j/6)-.22,up(2*u-1,(j+1)/6)+.11);
        }
      }
      for(let i=-12;i<12;i++){
        const ridge=(k,v)=>[edge(1)*k/12,up(k/12,1)+.33*(k/12)**8+v,0];
        beam(ridge(i,.09),ridge(i+1,.09),.194,tile,8);
        beam(ridge(i,.284),ridge(i+1,.284),.077,0x656568,8);
      }
    }

  // Outer posts carry the lower eave. A second inset colonnade carries
  // the upper gallery. The front and side bay divisions differ.
  for(const x of xs)for(const z of zs){
    if(Math.abs(x)<X&&Math.abs(z)<Z)continue;
    post(x,z,6.5,4.02,.244);
    solid(x,z,.49,.49,6.5,10.56);
    bracket(x,z,10.401);
  }
  const U=5.73,W=2.905;
  for(const x of [-U,-2.35,2.35,U])for(const z of [-W,0,W]){
    if(!z&&Math.abs(x)<U)continue;
    post(x,z,6.5,8.13,.189);
    bracket(x,z,14.54);
    solid(x,z,.38,.38,6.5,14.72);
  }
  for(const sign of sides){
    for(const [a,b,y] of [[X,Z,10.31],[U,W,14.44]]){
      for(const [dy,height,col] of [[-.09,.24,red],[.106,.14,mint],[.259,.183,indigo],[.441,.165,jade],[.584,.078,cream]]){
        box(0,y+dy,sign*b,2*a+.66,height,.321,col);
        box(sign*a,y+dy,0,.328,height,2*b+.66,col);
      }
      const n=y<12?9:6;
      for(let i=1;i<n;i++){
        const x=a*(2*i/n-1),z=b*(2*i/n-1);
        if(i%n!==0&&i*3%n!==0)bracket(x,sign*b,y+.106);
        if(i%2===1)bracket(sign*a,z,y+.106);
      }
      for(let j=-20;j<=20;j++){
        const x=j*a/21;
        box(x,y+.259,sign*(b+.171),.16,.11,.033,mint);
        box(x,y+.259,sign*(b+.191),.069,.066,.025,red);
      }
    }
    box(0,12.46,sign*W,2*U,.39,.39,jade);
    box(0,12.72,sign*W,2*U,.13,.42,red);
    box(0,12.921,sign*W,2*U,.24,.131,wood);
    box(0,13.053,sign*W,2*U,.082,.21,mint);
    box(sign*U,12.46,0,.39,.39,2*W,jade);
    box(sign*U,12.71,0,.42,.129,2*W,red);
    for(let j=-15;j<=15;j++)box(j*U/16,12.85,sign*(W+.096),.055,.356,.122,red);
    solid(0,sign*W,2*U,.22,12.52,13.11);
    solid(sign*U,0,.22,2*W,12.52,13.11);
    // A continuous hip skirt, kept open over the gallery.
    const low=(u,t,side,flank,drop=0)=>{
      const x=10.42-4.8*t,z=7.11-4.305*t;
      const y=11.17+1.29*t**1.56+.806*(1-t)*u**4+drop;
      return flank?[x*side,y,z*u]:[x*u,y,z*side];
    };
    for(const flank of [false,true]){
      const count=flank?48:66;
      for(let i=0;i<count;i++){
        const u=i*2/count-1,v=(i+1)*2/count-1;
        const R=(t,w,dy)=>low(w,t,sign,flank,dy);
        for(let j=0;j<6;j++){
          const a=j/6,b=(j+1)/6;
          panel(R(a,u),R(a,v),R(b,v),R(b,u),tile,noise(i,j));
          panel(R(a,u,-.183),R(a,v,-.183),R(b,v,-.183),R(b,u,-.183),jade);
          beam(R(a,u),R(b,u),.056,slate);
          if(!i||i===count-1)beam(R(a,!i?-1:1,.093),R(b,!i?-1:1,.093),.142,tile);
          if(i%2===0&&j<4)beam(R(a,u,-.258),R(b,u,-.258),.084,wood);
        }
        beam(R(0,u,-.154),R(0,v,-.154),.078,mint);
        panel(R(0,u),R(0,v),R(0,v,-.183),R(0,u,-.183),slate);
        if(i%2===0)beam(R(0,u,-.264),R(.013,u,-.264),.087,cream);
      }
      for(let j=0;j<6;j++){
        const t=(j+.5)/6,a=low(1,t,sign,flank);
        if(flank)solid(a[0],0,4.8/6,a[2]*2,low(0,j/6,sign,true,-.22)[1],a[1]+.09);
        else solid(0,a[2],a[0]*2,4.305/6,low(0,j/6,sign,false,-.22)[1],a[1]+.09);
      }
    }
  }
  box(0,12.303,0,2*U,.31,2*W,wood);
  solid(0,0,2*U,2*W,12.148,12.458);
  box(0,15.053,0,2*U+.48,.22,2*W+.46,jade);
  roof(8.61,5.98,15.306,2.847);

  // The four tall inner posts carry the upper storey. Painted latticework
  // between the upper piers and lower protective timber screens are distinct.
  for(const side of sides){
    for(const [u,v] of [[-U,-2.35],[-2.35,2.35],[2.35,U]]){
      box((u+v)/2,13.61,side*W,v-u-.25,1.17,.121,0x402c26);
      for(let k=0;k<15;k++){
        const x=u+.16+(v-u-.32)*k/14;
        box(x,13.66,side*(W+.092),.058,1.28,.08,red);
      }
      for(const y of [13.11,13.7,14.16])box((u+v)/2,y,side*(W+.12),v-u,.066,.071,wood);
    }
    for(const y of [6.84,7.37,8.31]){
      box(0,y,side*Z,2*X,.131,.134,red);
      box(side*X,y,0,.134,.131,2*Z,red);
    }
    for(let i=0;i<48;i++){
      const x=X*(i/24-1);
      box(x,7.61,side*Z,.097,1.56,.107,wood);
    }
    for(let i=0;i<22;i++){
      const z=Z*(i/11-1);
      box(side*X,7.61,z,.107,1.56,.097,wood);
    }
    for(let i=0;i<3;i++){
      const a=xs[i],b=xs[i+1];
      box((a+b)/2,7.15,side*Z,b-a-.36,.82,.098,red);
      box(side*X,7.15,(zs[i]+zs[i+1])/2,.098,.82,zs[i+1]-zs[i]-.31,red);
    }
    solid(0,side*Z,2*X,.16,6.5,8.44);
    solid(side*X,0,.16,2*Z,6.5,8.44);
  }
  // Fit the joinery to the surveyed 6 m deck and 17 m ridge.
  const height=y=>deck+(y-6.5)*.88;
  for(let k=timberStart+1;k<p.length;k+=3)p[k]=height(p[k]);
  for(let i=contactStart;i<blocks.length;i++){
    const b=blocks[i];b[5]=height(b[5]);b[6]=height(b[6]);
  }
  function tablet(y,z,width,height,text,bg,ink,sign){
    box(0,y,z,width,height,.114,wood);
    box(0,y,z+sign*.064,width-.086,height-.086,.031,cream);
    box(0,y,z+sign*.093,width-.116,height-.116,.038,bg);
    if(typeof document==='undefined')return;
    const board=document.createElement('canvas');board.width=768;board.height=256;
    const ctx=board.getContext('2d');
    if(!ctx)return;
    ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 189px "AppleMyungjo", "Noto Serif CJK KR", "Batang", serif';
    // Read from right to left, one ideograph per column.
    [...text].forEach((glyph,i)=>ctx.fillText(glyph,636-i*252,136,216));
    const map=new T.CanvasTexture(board);map.colorSpace=T.SRGBColorSpace;
    const lettering=new T.Mesh(new T.PlaneGeometry(width-.18,height-.149),
      new T.MeshLambertMaterial({map,transparent:true,depthWrite:false}));
    lettering.position.set(0,y,z+sign*.119);if(sign<0)lettering.rotation.y=pi;root.add(lettering);
  }

  tablet(height(14.013),-W-.32,3.42,1.036,'普通門',0x292421,'#ddd1a6',-1);
  // Clipped hedges and individual flowerbeds from OpenFreeMap, transformed
  // into the gate's own axes. Leave the surrounding carriageway unobstructed.
  const beds=[
    ["shrubbery",[[1.8,23.9],[0.8,22.3],[1.4,21.0],[6.6,20.1],[10.8,18.3],[14.0,15.6],[17.7,10.9],[19.7,11.5],[18.5,14.1],[15.7,17.8],[11.9,20.6],[7.3,22.7]]],
    ["shrubbery",[[-20.2,5.3],[-22.5,6.4],[-22.9,-4.7],[-20.9,-4.8]]],
    ["shrubbery",[[-21.0,11.0],[-18.7,9.9],[-13.6,15.9],[-10.2,18.4],[-3.6,20.8],[-3.8,23.1],[-6.8,22.9],[-11.4,21.1],[-15.1,18.3]]],
    ["shrubbery",[[20.7,0.9],[23.0,1.2],[22.5,6.4],[19.9,5.9]]],
    ["shrubbery",[[22.9,-0.1],[20.6,0.3],[20.4,-5.6],[23.0,-5.7]]],
    ["shrubbery",[[22.6,-10.0],[20.6,-9.9],[18.7,-18.0],[13.2,-25.1],[9.8,-27.6],[1.5,-30.2],[-2.4,-30.1],[-10.9,-27.1],[-17.2,-21.7],[-19.4,-17.3],[-20.8,-12.3],[-23.1,-12.6],[-21.4,-19.2],[-18.9,-23.2],[-12.3,-29.7],[-7.8,-31.9],[2.1,-32.9],[6.3,-32.0],[11.0,-30.2],[14.7,-27.4],[18.1,-23.6],[22.4,-15.2]]],
    ["flowerbed",[[-26.6,-17.7],[-25.7,-20.7],[-24.2,-23.7],[-23.2,-22.8],[-23.7,-20.1],[-25.3,-17.8]]],
    ["flowerbed",[[20.6,-27.0],[22.7,-24.4],[24.1,-21.8],[20.7,-24.4]]],
    ["flowerbed",[[25.9,-17.6],[26.7,-14.4],[27.1,-10.8],[25.1,-12.0],[24.4,-14.0],[24.3,-15.9]]],
    ["flowerbed",[[27.0,-5.2],[27.2,1.3],[25.2,0.1],[25.2,-1.9],[25.1,-3.8]]],
    ["flowerbed",[[25.2,9.6],[24.7,11.6],[23.1,14.6],[23.0,12.0]]],
    ["flowerbed",[[20.3,18.3],[18.8,20.7],[15.2,23.1],[16.7,19.4]]],
    ["flowerbed",[[10.4,26.2],[9.4,26.6],[3.9,27.8],[4.2,26.8],[6.4,25.1],[9.1,25.0]]],
    ["flowerbed",[[-1.0,28.3],[-6.6,27.5],[-9.2,26.9],[-5.0,25.8]]],
    ["flowerbed",[[-12.9,25.4],[-16.3,23.6],[-19.0,21.1],[-15.7,21.6],[-14.0,22.5]]],
    ["flowerbed",[[-22.4,17.2],[-24.1,15.7],[-26.6,10.2],[-23.9,12.0],[-22.8,13.6]]],
    ["flowerbed",[[-27.4,6.3],[-27.4,5.6],[-27.9,0.7],[-26.5,3.3]]],
    ["flowerbed",[[-28.1,-3.9],[-28.0,-10.1],[-27.7,-11.8],[-26.0,-9.5]]],
    ["flowerbed",[[0.2,-11.8],[-1.5,-13.4],[-1.6,-14.7],[0.7,-15.8],[2.4,-14.2],[1.5,-11.8]]],
    ["flowerbed",[[-0.7,17.1],[-2.1,16.5],[-2.5,14.2],[-0.6,12.8],[1.8,14.4],[0.9,16.7]]]
  ];
  for(const [kind,coords] of beds){
    const hedge=kind==='shrubbery',height=hedge?.66:.124;
    const outline=new T.Shape(coords.map(([x,z])=>new T.Vector2(x,-z)));
    const bed=new T.ExtrudeGeometry(outline,{depth:height+.09,bevelEnabled:false});
    add(bed.rotateX(-pi/2).translate(0,-.086,0),hedge?0x436039:0x6d5434);
    for(let j=0;j<coords.length;j++){
      const [x,z]=coords[j],[X,Z]=coords[(j+1)%coords.length];
      const n=Math.max(1,Math.round(Math.hypot(X-x,Z-z)/(hedge?.71:.37)));
      for(let i=0;i<n;i++){
        const u=x+(X-x)*i/n,v=z+(Z-z)*i/n,k=i+7*j;
        if(hedge){
          add(new T.SphereGeometry(1,7,4).scale(.5,.264,.49).translate(u,.587,v),0x496d39,noise(j,i));
        }else{
          add(new T.SphereGeometry(1,6,4).scale(.24,.155,.235).translate(u,.178,v),0x527837,noise(j,i));
          for(let m=0;m<3;m++){
            const t=k*.77+m*2.094;
            add(new T.IcosahedronGeometry(.083,0).translate(u+.124*Math.cos(t),.33+.024*Math.sin(t),v+.124*Math.sin(t)),
              [0xbc4733,0xd57041,0xead78e,0xa93926][(k+m)%4]);
          }
        }
      }
    }
  }

  const geo=new T.BufferGeometry();
  for(const [key,values] of [['position',p],['normal',norm],['color',rgb]])geo.setAttribute(key,new T.Float32BufferAttribute(values,3));
  geo.setIndex(idx);
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
  return {root,blocks,rings};
}
