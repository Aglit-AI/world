// Sungin and Sungryong, Jongro-dong. OSM 235166419 and 235166330.
// Academy of Korean Studies E0032090 and E0032058, NRICH Pyongyang record 195,
// Korea Today 9/2015 p.49. The mapped southern outline includes the courtyard.
// The court setbacks and heights are estimated; no interior access is inferred.
export const anchor=[-154.9,839.7];
export function build(T,coarse){
  const [e,s]=anchor,root=new T.Group(),blocks=[],rings=[];
  root.position.set(e,0,s);
  root.name='Sungin and Sungryong';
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

  const yaw=-.526,C=Math.cos(yaw),S=Math.sin(yaw),sides=[-1,1];
  const red=0x9e3927,ochre=0xd49f58,jade=0x285c4e,mint=0x75a691,blue=0x305274;
  const white=0xe9dfc9,base=0xb4a99a,cap=0xcac2b4,tile=0x32353a,wood=0x714230;
  function unit(name,E,N,small){
    const world=(x,z)=>[E+C*x+S*z,N+C*z-S*x];
    function solid(x,z,w,d,lo,hi){blocks.push([...world(x,z),w,d,yaw,lo,hi])}
    function ring(x,z,X,Z){rings.push([[-X,-Z],[X,-Z],[X,Z],[-X,Z]].map(([a,b])=>world(x+a,z+b)))}
    function post(x,z,y,h,r){
      add(new T.CylinderGeometry(r*.91,r,h,12).translate(x,y+h/2,z),red);
      box(x,y+.102,z,r*2.6,.204,r*2.6,cap);
      beam([x,y+h-.33,z],[x,y+h-.12,z],r*1.04,jade,10);
    }
    function bracket(x,z,y){
      for(let k=0;k<3;k++){
        const w=.46+.237*k,d=.43+.26*k,b=y+k*.143;
        box(x,b,z,w,.137,.146,k===1?red:jade);
        box(x,b+.053,z,.145,.139,d,k===1?blue:jade);
        for(const side of sides){
          box(x+side*(w/2-.043),b,z,.086,.14,.155,mint);
          box(x,b+.048,z+side*(d/2-.047),.152,.14,.095,mint);
          box(x,b+.048,z+side*d/2,.08,.09,.016,ochre);
        }
      }
    }
    // Hip-and-gable roof with bowed eaves, raised arrises, exposed rafters
    // and a short vertical triangular tympanum. The entry gate is gabled.
    function roof(X,Z,y,rise,gable=false){
      const inset=gable?0:Z*.62;
      const edge=t=>X-inset*Math.min(1,t*1.71);
      const up=(u,t)=>y+rise*Math.max(0,t)**1.65+(.155+.418*(1-t))*u**4;
      const point=(u,t,side,v=0)=>[u*edge(t),up(u,t)+v,Z*side*(1-t)];
      const n=2*Math.round(X/(coarse?.36:.265)),m=gable?6:12;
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
          if(i%2===0)beam(point(a,0,side,-.228),point(a,-.009,side,-.228),.077,white);
        }
        for(let j=0;j<m;j++){
          const lo=j/m,hi=(j+1)/m,A=point(side,lo,1),B=point(side,hi,1);
          for(const k of sides)beam(point(side,lo,k,.081),point(side,hi,k,.081),.118,tile,8);
          const axis=a=>[a[0],a[1],0];
          for(const k of sides){
            const a=point(side,lo,k),b=point(side,hi,k);
            if(j<7&&!gable){
              panel(a,b,axis(B),axis(A),tile);
              for(let i=1;i<Math.ceil(Z/.25);i++){
                const z=k*i*.25;
                if(Math.abs(z)<Math.abs(b[2]))beam([a[0],a[1],z],[b[0],b[1],z],.06,0x515357);
              }
            }else{
              const baseY=gable?y-.11:up(1,7/m)-.09;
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
    function lattice(x,y,z,w,h,hue,slats=6){
      box(x,y,z,w,h,.081,0x474a42);
      for(let k=0;k<=slats;k++)box(x+w*(k/slats-.5),y,z+.053,k===0||k===slats?.057:.02,h,.052,hue);
      for(const t of [-.5,-.35,-.31,-.015,.015,.31,.35,.5])box(x,y+t*h,z+.061,w,.038,.047,hue);
    }

    if(small===null){
      // Three-bay gate with a clear passage and red spindles over the portal.
      for(const side of sides){
        const x=2.92*side;
        box(x,1.42,0,2.67,2.84,2.87,white);
        solid(x,0,2.67,2.87,-Infinity,2.84);
        ring(x,0,1.335,1.435);
        for(const a of [1.57,4.27])for(const z of [-1.47,1.47]){
          post(a*side,z,0,2.83,.14);bracket(a*side,z,2.81);
        }
        box(x,.25,0,2.87,.52,3.07,base);
        box(x,1.01,1.449,2.69,.086,.106,red);
        for(let i=0;i<8;i++)box(side*(i+.5)*.188,2.65,0,.06,.56,.075,red);
        box(0,2.85,side*1.45,8.82,.19,.24,red);
        box(0,3.065,side*1.45,8.97,.208,.26,jade);
      }
      box(0,2.36,0,3.05,.16,.16,red);
      box(0,2.926,0,3.05,.16,.16,red);
      solid(0,0,3.13,.19,2.28,3.08);
      roof(5.49,2.57,3.37,1.67,true);
    }else{
      const X=small?6.485:7.02,Z=small?4.36:4.19,deck=small?.62:.78;
      const bays=small?[-X,-2.44,2.44,X]:[-X,-3.62,0,3.62,X];
      const Y=deck+(small?3.41:3.65),front=small?Z-2.15:Z-.14;
      ring(0,0,X+.91,Z+.85);
      solid(0,0,2*X+1.84,2*Z+1.71,-Infinity,deck);
      box(0,deck/2-.5,0,2*X+1.82,deck+1,2*Z+1.67,base);
      for(let i=0;i<16;i++){
        const w=(2*X+1.88)/16;
        box(w*(i-7.5),deck-.079,0,w-.012,.158,2*Z+1.73,cap,1+.037*Math.sin(i*1.3));
      }
      // Both shrine rooms retain the photographed closed leaf assemblies.
      solid(0,(front-Z)/2,2*X,front+Z,deck,Y+.45);
      box(0,(deck+Y)/2,(front-Z)/2,2*X-.09,Y-deck,Z+front,white);
      for(const x of bays){
        for(const side of sides){
          post(x,side*Z,deck,Y-deck,.197);
          bracket(x,side*Z,Y-.068);
          solid(x,side*Z,.395,.395,deck,Y);
        }
        if(small)post(x,front,deck,Y-deck,.144);
      }
      for(let i=0;i<bays.length-1;i++){
        const a=bays[i],b=bays[i+1],x=(a+b)/2,w=b-a;
        const leaves=small&&i!==1?2:4,h=Y-deck-.83;
        for(let j=0;j<leaves;j++){
          const u=x+(w-.3)*((j+.5)/leaves-.5);
          lattice(u,deck+.13+h/2,front+.047,(w-.34)/leaves-.034,h,small?wood:jade,small?9:6);
          box(u,deck+.23,front+.14,(w-.34)/leaves-.02,.28,.043,small?red:jade);
        }
        for(const side of sides){
          bracket(x,side*Z,Y-.067);
          if(!small)for(const off of [-.24,.24])bracket(x+w*off,side*Z,Y-.064);
        }
        box(x,Y-.605,front+.059,w-.17,.176,.15,red);
        box(x,Y-.35,front+.059,w-.17,.27,.13,white);
      }
      for(const side of sides){
        // Three side bays, end-grain paint, pale plaster, two dark shutters.
        for(const z of [-Z/3,Z/3]){
          post(side*X,z,deck,Y-deck,.172);
          bracket(side*X,z,Y-.045);
          if(!small){
            box(side*X,deck+1.91,z,.14,1.21,1.37,jade);
            for(let i=-4;i<=4;i++)box(side*(X+.085),deck+1.91,z+.13*i,.036,1.11,.04,wood);
          }
        }
        for(const y of [deck+.35,deck+1.16,Y-.42])box(side*X,y,0,.138,.121,2*Z,red);
        box(0,Y-.243,side*Z,2*X+.49,.183,.21,red);
        box(0,Y-.09,side*Z,2*X+.67,.118,.22,jade);
        box(0,Y+.108,side*Z,2*X+.89,.24,.26,blue);
        box(0,Y+.369,side*Z,2*X+1.17,.23,.31,jade);
        box(side*X,Y+.067,0,.24,.39,2*Z+.87,jade);
        box(side*X,Y+.302,0,.25,.082,2*Z+.98,mint);
        for(let i=-17;i<=17;i++){
          box(i*X/18,Y+.1,side*(Z+.137),.185,.088,.026,mint);
          box(i*X/18,Y+.1,side*(Z+.153),.072,.064,.022,ochre);
        }
      }
      const steps=small?4:5;
      for(const x of small?[0]:[-3.55,3.55]){
        const w=small?4.28:3.44;
        for(let i=0;i<steps;i++){
          const z=Z+1.047+i*.38,v=deck*(1-(i+1)/(steps+1));
          solid(x,z,w,.38,-Infinity,v);
          box(x,v/2-.13,z,w,v+.26,.38,cap,i%2?.96:1);
          for(const side of sides){
            box(x+side*(w/2+.124),v/2-.029,z,.25,v+.54,.38,base);
            solid(x+side*(w/2+.124),z,.25,.38,-Infinity,v+.24);
          }
        }
      }
      // Shadowed wooden soffit and wall plates behind the exposed brackets.
      box(0,Y+.24,(front-Z)/2,2*X-.08,.48,Z+front,wood);
      box(0,Y+.475,0,2*X+.44,.116,2*Z+.34,wood);
      for(const side of sides){
        box(0,Y+.57,side*Z,2*X+.83,.26,.26,jade);
        box(side*X,Y+.57,0,.26,.26,2*Z+.45,jade);
      }
      roof(X+1.69,Z+1.69,Y+.66,small?2.9:3.16);
      if(!small){
        // OSM polygon encloses both the shrine and its southern gate.
        for(const side of sides){
          const x=side*8.91;
          box(x,.52,10.41,.36,2.07,33.72,white);
          box(x,1.63,10.41,.67,.19,33.72,tile);
          solid(x,10.41,.4,33.72,-Infinity,1.73);
          box(side*6.55,.59,27.08,4.72,1.92,.36,white);
          box(side*6.55,1.62,27.08,4.72,.21,.64,tile);
          solid(side*6.55,27.08,4.72,.42,-Infinity,1.74);
        }
        box(0,.54,-6.37,17.76,2,.38,white);
        box(0,1.62,-6.37,17.89,.22,.66,tile);
        solid(0,-6.37,17.76,.44,-Infinity,1.74);
      }
    }
    const g=new T.BufferGeometry();
    for(const [key,values] of [['position',p],['normal',norm],['color',rgb]]){
      g.setAttribute(key,new T.Float32BufferAttribute(values,3));values.length=0;
    }
    g.setIndex(idx.slice());idx.length=0;
    const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;
    mesh.position.set(E-e,0,N-s);mesh.rotation.y=yaw;root.add(mesh);
  }
  unit('Sungin',-159.1,826.7,true);
  const center=[-150.8,852.6];
  const shift=-11.25;
  unit('Sungryong',center[0]+S*shift,center[1]+C*shift,false);
  unit('Outer gate',center[0]+S*(shift+27.08),center[1]+C*(shift+27.08),null);
  return {root,blocks,rings};
}
