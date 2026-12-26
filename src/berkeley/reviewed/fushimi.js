// Fushimi Inari Taisha, Kyoto. West is -X, south is +Z in metres.
// Structural bays and finishes: Japan Agency for Cultural Affairs, detailed commentary
// https://kunishitei.bunka.go.jp/heritage/detail/102/00004715
// OpenStreetMap contributors (ODbL), via OpenFreeMap. Dimensions other than
// the ~9 m gate frontage and central hall bay are artistic estimates.
import * as T from 'three';
import {box} from '../../climb/solids.js';

export function sculpt(plan,coarse){
  const positions=[],colors=[],col=new T.Color(),root=new T.Group();
  const red=0xd13d20,vermilion=0xf2592b,dark=0x7f211c,wood=0x622a23,
    chalk=0xffefd4,brass=0xe9ae4d,bark=0x574343,ink=0x30292f,stone=0xaba399;
  function tri(a,b,c,color){
    col.set(color);
    positions.push(...a,...b,...c);
    for(let i=0;i<3;i++)colors.push(col.r,col.g,col.b);
  }
  function quad(a,b,c,d,color){
    tri(a,b,c,color);tri(a,c,d,color);
  }
  function block(x,y,z,w,h,d,color){
    const a=x-w/2,b=x+w/2,l=y-h/2,u=y+h/2,r=z-d/2,s=z+d/2;
    const A=[a,l,r],B=[a,l,s],C=[b,l,s],D=[b,l,r],
      E=[a,u,r],F=[a,u,s],G=[b,u,s],H=[b,u,r];
    quad(A,B,F,E,color);quad(B,C,G,F,color);quad(C,D,H,G,color);quad(D,A,E,H,color);
    quad(E,F,G,H,color);quad(D,C,B,A,color);
  }
  function post(x,z,y,h,r,color){
    const n=coarse?8:12;
    for(let i=0;i<n;i++){
      const p=(j,b)=>[x+r*Math.cos(j*2*Math.PI/n),y+b,z+r*Math.sin(j*2*Math.PI/n)];
      quad(p(i,0),p(i,h),p(i+1,h),p(i+1,0),color);
    }
  }
  // Two intersecting slopes end in a gable above the hipped skirt.
  function roof(x,z,y,d,w,h,hip=true){
    const N=coarse?8:14,M=coarse?5:9;
    const end=t=>w-(hip?Math.min(1,t/.56)*d*.53:0);
    const lift=(t,u)=>.12*d*Math.pow(Math.abs(u),4)*(1-t);
    const high=t=>y+h*(.65*t+.35*t*t);
    for(const s of [-1,1]){
      function point(t,u,dy=0){
        return [x+s*(1-t)*d,high(t)+lift(t,u)+dy,z+u*end(t)];
      }
      for(let j=0;j<N;j++){
        const a=2*j/N-1,b=2*(j+1)/N-1;
        for(let i=0;i<M;i++){
          const t=i/M,v=(i+1)/M;
          quad(point(t,a),point(t,b),point(v,b),point(v,a),i%2?bark:0x614d49);
        }
        quad(point(0,a),point(0,b),point(0,b,-.19),point(0,a,-.19),ink);
        quad(point(0,a,-.19),point(0,b,-.19),point(.18,b,-.59),point(.18,a,-.59),wood);
        if(!coarse)quad(point(.01,a,.015),point(.01,b,.015),point(.033,b,.015),point(.033,a,.015),0x917366);
      }
      if(hip){
        for(let i=0;i<M;i++){
          const edge=(t,u)=>[x+u*d*(1-t),high(t)+lift(t,u),z+s*end(t)];
          const t=.56*i/M,v=.56*(i+1)/M;
          for(let j=0;j<N;j++){
            const a=2*j/N-1,b=2*(j+1)/N-1;
            quad(edge(t,a),edge(v,a),edge(v,b),edge(t,b),i%2?bark:0x614d49);
          }
        }
      }
      const t=hip ? .56 : 0,half=d*(1-t),gz=z+s*end(1);
      tri([x-half,high(t),gz],[x+half,high(t),gz],[x,y+h,gz],chalk);
      block(x,(high(t)+y+h)/2,gz,.16,y+h-high(t),.18,red);
      block(x,high(t),gz,half*2,.15,.21,vermilion);
      block(x,y+h+.1,gz,.39,.44,.3,ink);
    }
    block(x,y+h,z,.34,.28,2*end(1)+.56,ink);
    block(x,y+h+.16,z,.22,.08,2*end(1)+.54,0x9a7e65);
    block(x,y-.21,z,d*1.75,.24,w*1.78,dark);
  }

  // Stone footings, stacked brackets, gallery and the upper lattice.
  const {floor:F,deck:B,eave:E,crest:R}=plan.gate;
  for(const x of [-2.25,2.25]){
    const side=Math.sign(x);
    for(const z of [-4.5,-1.93,1.93,4.5]){
      block(x,F-.37,z,.94,1.05,.94,stone);
      post(x,z,F+.08,B-F-.13,.285,red);
      post(x,z,F+.1,.27,.306,ink);
      post(x,z,F+.4,.082,.31,brass);
      for(let i=0;i<3;i++){
        const w=.69+.28*i,y=B-1.06+i*.285;
        block(x+side*i*.25,y,z,w,.21,.41,i===1?chalk:vermilion);
        block(x+side*(.14+i*.27),y+.12,z,.25,.18,w,red);
      }
      block(x,B+(E-B)/2,z,.31,E-B,.31,red);
      if(!coarse)for(let j=0;j<3;j++){
        block(x+side*j*.28,E-.89+j*.22,z,.86,.17,.53+j*.38,j===1?chalk:vermilion);
      }
    }
    for(const y of [B-1.31,B-.33,B+.22,E-.72,E-.31])
      block(x,y,0,.52,.26,10.07,red);
    block(x+side*.16,B+1.7,0,.12,2.62,3.47,wood);
    for(const z of [-1.56,0,1.56])block(x+side*.24,B+1.68,z,.12,2.66,.093,vermilion);
    for(const z of [-3.2,3.2]){
      block(x+side*.08,B+1.61,z,.2,2.52,2.28,ink);
      for(let i=-5;i<=5;i++)block(x+side*.23,B+1.7,z+i*.191,.1,2.18,.092,red);
      // Flank the walk with recessed bays. Keep the central span clear.
      block(x-side*.53,F+(B-F)/2,z,.25,B-F,2.45,wood);
      for(let i=-5;i<=5;i++)block(x+side*.029,F+1.88,z+i*.19,.1,2.56,.06,vermilion);
      block(x,F+.66,z,.41,.84,2.38,red);
      block(x,F+3.16,z,.45,.22,2.38,red);
    }
    const rim=side*3.7;
    for(const h of [.22,.59,1.02])block(rim,B+h,0,.116,.102,12.6,vermilion);
    for(let i=-7;i<=7;i++){
      block(rim,B+.56,i*.82,.105,1.16,.105,red);
      if(i%3===0)block(rim,B+1.19,i*.82,.14,.16,.14,brass);
    }
  }
  block(0,B-.15,0,7.78,.35,12.57,dark);
  block(0,B+.065,0,7.95,.17,12.65,red);
  block(-2.63,B-1.25,0,.16,1.21,1.14,brass);
  block(-2.73,B-1.25,0,.07,1.06,.99,ink);
  roof(0,0,E,5.8,7.85,R-E);
  for(const s of [-1,1]){
    block(0,B+(E-B)/2,s*4.5,4.48,E-B,.22,chalk);
    for(const h of [.3,.64,1.02])block(0,B+h,s*5.97,7.49,.09,.1,red);
    for(let i=-4;i<=4;i++)block(i*.81,B+.54,s*5.97,.105,1.11,.105,red);
    const z=s*9.36;
    roof(0,z,F+3.28,2.65,5.14,1.65,false);
    for(let i=0;i<=5;i++){
      const a=s*(4.49+i*1.93);
      for(const x of [-1.35,1.35])block(x,F+1.16,a,.23,4.32,.23,red);
      if(i===5)continue;
      block(-1.34,F+.24,a+s*.96,.19,1.93,1.93,dark);
      for(let j=1;j<9;j++)block(-1.34,F+2.03,a+s*j*.215,.105,1.85,.075,red);
    }
    for(const h of [1.12,2.87,3.07])block(-1.38,F+h,z,.31,.14,9.96,vermilion);
    block(1.35,F+2.95,z,.28,.28,10.08,red);
  }

  const startHall=positions.length;
  const {x:X,deck:D,eave:H,crest:C}=plan.hall;
  // Five by three structural bays. Do not close the hall as a house.
  block(X,D-.77,0,10.24,1.36,14.06,stone);
  block(X,D-.16,0,11.35,.32,14.68,wood);
  if(!coarse)for(let i=-22;i<=22;i++)block(X+i*.249,D,.0,.242,.045,14.65,i%2?0xa46343:0xad6941);
  for(const dx of [-4.47,-1.48,1.48,4.47]){
    for(const z of [-6.35,-3.93,-1.515,1.515,3.93,6.35]){
      if(Math.abs(z)<6&&Math.abs(dx)<4)continue;
      block(X+dx,(D+H)/2,z,.255,H-D,.255,vermilion);
      block(X+dx,D+.14,z,.29,.28,.29,ink);
      block(X+dx,H-.51,z,.69,.23,.76,red);
    }
  }
  for(const s of [-1,1]){
    block(X+s*4.47,H-.74,0,.28,.26,13.8,dark);
    block(X,H-.74,s*6.35,9.6,.26,.28,dark);
    block(X,D+.7,s*7.08,11.5,.1,.12,red);
    for(let j=-5;j<=5;j++)block(X+j*1.08,D+.38,s*7.08,.105,.82,.105,red);
    // Three timber treads above a stone approach. The hillside hides extra courses uphill.
    for(const [x,y,w,color] of approach(X,s,D))
      block(x,y-.66,0,.35,1.32,w,color);
    for(const r of [-1,1]){
      for(const h of [.31,.72])block(X+s*5.45,D+h,r*4.39,.106,.085,5.54,red);
      for(let j=0;j<7;j++)block(X+s*5.45,D+.4,r*(1.7+j*.89),.097,.85,.097,red);
    }
  }
  roof(X,0,H,6.68,8.53,C-H);

  const hallPoints=positions.splice(startHall),hallColors=colors.splice(startHall);
  // Paired stone guardians. The key is on the left when approaching from the west.
  // https://souda-kyoto.jp/blog/00514.html
  function oval(x,y,z,a,b,c,color,tilt=0){
    const n=coarse?6:10,m=coarse?4:6,ct=Math.cos(tilt),st=Math.sin(tilt);
    function pt(i,j){
      const angle=i*Math.PI*2/n,t=j*Math.PI/m-Math.PI/2;
      const xx=a*Math.cos(t)*Math.sin(angle),yy=b*Math.sin(t);
      return [x+ct*xx-st*yy,y+st*xx+ct*yy,z+c*Math.cos(t)*Math.cos(angle)];
    }
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),color);
  }
  for(const side of [-1,1]){
    const x=-6.46,z=side*4.16,y=F+1.57,gray=0x868784;
    block(x,y-1.63,z,1.55,2.94,1.42,0x747575);
    block(x,y-.15,z,1.92,.3,1.79,stone);
    block(x,y-.45,z,1.7,.15,1.54,0xb6b3a7);
    oval(x+.13,y+.61,z,.4,.79,.31,gray,.25);
    oval(x+.33,y+.34,z,.43,.39,.42,gray);
    oval(x+.66,y+.61,z,.19,.62,.16,gray,-.38);
    oval(x-.14,y+1.15,z,.34,.26,.36,red);
    oval(x-.27,y+1.48,z,.4,.37,.34,gray);
    oval(x-.59,y+1.39,z,.31,.15,.18,stone);
    oval(x-.85,y+1.4,z,.07,.055,.08,ink);
    for(const sign of [-1,1]){
      block(x-.24,y+.46,z+sign*.16,.14,.92,.13,gray);
      const a=[x-.53,y+1.64,z+sign*.14],b=[x-.19,y+1.63,z+sign*.34],
        c=[x-.11,y+2.08,z+sign*.29],d=[x-.02,y+1.66,z+sign*.08];
      tri(a,b,c,gray);tri(a,c,d,stone);tri(d,c,b,gray);
      oval(x-.535,y+1.52,z+sign*.21,.058,.038,.051,ink);
    }
    if(side===1)oval(x-.77,y+1.24,z,.14,.14,.14,brass);
    else{
      block(x-.76,y+1.27,z,.055,.062,.64,brass);
      block(x-.76,y+1.18,z-.26,.06,.2,.085,brass);
      oval(x-.76,y+1.26,z+.31,.065,.11,.11,brass);
    }
  }

  for(const [x,top] of steps(F))block(x,top-.62,0,.585,1.24,6.74,stone);
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  function batch(name,positions,colors){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();g.computeBoundingSphere();
    const mesh=new T.Mesh(g,mat);
    mesh.castShadow=!coarse;mesh.receiveShadow=true;mesh.name=name;root.add(mesh);
  }
  batch('outer-hall',hallPoints,hallColors);
  batch('romon',positions,colors);
  root.rotation.y=plan.yaw;
  return root;
}

function* approach(X,r,D){
  for(let j=0;j<10;j++)yield [X+r*(5.85+.35*j),D-.13-.17*j,j<3?3.06:3.32,j<3?0xa86439:0xaba399];
}

function* steps(floor){
  for(let i=0;i<14;i++)yield [-5.96-.58*i,floor-.18*i];
}

export function contacts(plan,solids,origin,cx,cz,floor,delta=0){
  const c=Math.cos(plan.yaw),s=Math.sin(plan.yaw),base=origin.y+floor;
  function add(x,z,w,d,lo,top,more){
    const y=x>10?base+delta:base;
    solids.add(box(origin.x+cx+x*c+z*s,origin.z+cz+z*c-x*s,w/2,d/2,plan.yaw,
      y+lo,y+top,more?'roof':'wall',more));
  }
  const {floor:F,deck:B,eave:E,crest:R}=plan.gate;
  const {x:X,deck:D,eave:H,crest:C}=plan.hall;
  for(const [x,y] of steps(F))add(x,0,.58,6.74,y-1.24,y);
  for(const r of [-1,1]){
    add(0,r*3.18,5,3.21,-1,B);
    add(-1.35,r*9.36,.27,9.83,-1,F+3.28);
    for(let j=0;j<=5;j++)add(1.35,r*(4.49+1.93*j),.23,.23,-1,F+3.28);
    add(0,r*9.36,5.3,10.28,F+2.83,F+3.28,{ridge:'z',rise:1.65});
    add(-6.46,r*4.16,1.81,1.66,-1.5,F+1.57);
    for(const [x,y,w] of approach(X,r,D))add(x,0,.35,w,y-1.32,y);
  }
  add(0,0,7.95,12.65,B-.33,B+.15);
  add(0,0,4.8,9.1,B,E);
  add(0,0,11.6,15.7,E-.45,E,{ridge:'z',rise:R-E});
  add(X,0,11.35,14.68,D-1.45,D+.02);
  for(const dx of [-4.47,-1.48,1.48,4.47])for(const z of [-6.35,-3.93,-1.515,1.515,3.93,6.35])
    if(Math.abs(z)>6||Math.abs(dx)>4)add(X+dx,z,.26,.26,D,H);
  add(X,0,13.36,17.06,H-.45,H,{ridge:'z',rise:C-H});
}

export default {yaw:.071,gate:{floor:.08,deck:5.2,eave:8.7,crest:12.6},
  hall:{x:19.12,deck:.63,eave:5.56,crest:9.67}};
