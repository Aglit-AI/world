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

  // Gehaiden, facing Romon. Four lanterns on each long elevation and
  // two on each return. https://fushimiinari-guide.com/gehaiden/
  const startHall=positions.length,panes=[];
  function lantern(x,z){
    const y=H-1.54;
    post(x,z,y+.29,.92,.022,ink);
    for(const [dy,w,h] of [[.2,.52,.055],[.26,.36,.07],[.33,.18,.07],
        [-.2,.42,.065],[-.26,.29,.06],[-.32,.09,.065]])
      block(x,y+dy,z,w,h,w,ink);
    if(!coarse)for(const r of [-1,1]){
      for(const t of [-1,1])block(x+r*.17,y,z+t*.17,.04,.34,.04,ink);
      block(x+r*.164,y,z,.028,.34,.023,ink);
      block(x,y,z+r*.164,.023,.34,.028,ink);
    }
    panes.push([x,y,z]);
  }
  const {x:X,deck:D,eave:H,crest:C}=plan.hall;
  // Five by three structural bays. Do not close the hall as a house.
  block(X,D-.77,0,10.24,1.36,14.06,stone);
  const cap=coarse ? .0225 : 0;
  block(X,D-.16+cap/2,0,11.35,.32+cap,14.68,wood);
  for(const r of [-1,1]){
    for(const z of [-5.14,-2.72,2.72,5.14])lantern(X+r*5.54,z);
    for(const dx of [-2.98,2.98])lantern(X+dx,r*7.31);
  }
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
    for(const [x,y,w,color,j] of approach(X,s,D))
      tread(x,y,w,color,s,j);
    for(const r of [-1,1]){
      for(const h of [.31,.72])block(X+s*5.45,D+h,r*4.39,.106,.085,5.54,red);
      for(let j=0;j<7;j++)block(X+s*5.45,D+.4,r*(1.7+j*.89),.097,.85,.097,red);
    }
  }
  // The back of each tread abuts its taller neighbour. Emit only the
  // exposed riser and side returns, including the timber/stone width change.
  function tread(x,y,w,color,s,j){
    const a=x-s*.175,b=x+s*.175,t=w/2,l=y-1.32;
    const face=(u,h,v,k,r=-t,q=t)=>quad([u,h,r],[u,h,q],[v,k,q],[v,k,r],color);
    face(a,y,b,y);
    face(b,l,a,l);
    face(b,y,b,y-(j===9?1.32:.17));
    for(const z of [-t,t])quad([a,l,z],[a,y,z],[b,y,z],[b,l,z],color);
    if(j===3){
      face(a,l,a,y,-t,-1.53);
      face(a,l,a,y,1.53,t);
    }
    // Lower back strip below the neighbouring tread (or the deck).
    face(a,l,a,j===0?D-.32:l+.17,j===3?-1.53:-t,j===3?1.53:t);
  }
  roof(X,0,H,6.68,8.53,C-H);

  const hallPoints=positions.splice(startHall),hallColors=colors.splice(startHall);
  const oval=gateFoxes({tri,quad,block},F,coarse,foxX);

  // Romon west flight: draw only exposed faces at the contact boundaries.
  // https://inari.jp/en/wp-content/uploads/2016/09/sakuramon.jpg
  const startFlight=positions.length;
  for(const {west,east,top,bottom,frontLow,backHigh} of steps(F)){
    const face=(x,y,u,v)=>quad([x,y,-halfFlight],[x,y,halfFlight],
      [u,v,halfFlight],[u,v,-halfFlight],stone);
    face(west,top,east,top);
    face(east,bottom,west,bottom);
    face(west,frontLow,west,top);
    face(east,backHigh,east,bottom);
    // The inner cheek face closes the lower eleven returns.
    if(east>bank.east)for(const z of [-halfFlight,halfFlight])
      quad([west,bottom,z],[east,bottom,z],[east,top,z],[west,top,z],stone);
  }
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  function batch(name,positions,colors){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();g.computeBoundingSphere();
    const mesh=new T.Mesh(g,mat);
    mesh.castShadow=!coarse;mesh.receiveShadow=true;mesh.name=name;root.add(mesh);return mesh;
  }
  const hall=batch('outer-hall',hallPoints,hallColors);
  const paper=new T.MeshLambertMaterial({color:0xe4caaa,emissive:0xffb452});
  const lights=new T.InstancedMesh(new T.BoxGeometry(.32,.34,.32),paper,panes.length);
  const matrix=new T.Matrix4();
  panes.forEach(([x,y,z],i)=>lights.setMatrixAt(i,matrix.makeTranslation(x,y,z)));
  lights.name='gehaiden-lanterns';
  hall.add(lights);
  root.userData.animateHall=(_x,_z,night)=>{
    paper.emissiveIntensity=.04+.78*(typeof night==='number'?night:night?.value??0);
  };
  root.userData.animateHall(0,0,0);
  // West stair approach, reviewed 2026-12-28. Shrinking the flight or
  // adding a centre handrail would conflict with the open route in both views.
  // https://inari.jp/en/map/ (Romon before Gehaiden)
  // https://inari.jp/en/wp-content/uploads/2016/09/sakuramon.jpg
  // https://souda-kyoto.jp/blog/00514.html (2021-11-10, oblique and fox)
  // https://souda-kyoto.jp/blog/ea410e000000c9rx-img/1.jpg
  // Existing gate axes, flanking stone margins, bronze-coloured upswept
  // roofs and clipped planting. Widths, planting species, lamp heights and
  // optical response are estimates. No survey of buried foundations.
  const flight=batch('romon-west-flight',positions.splice(startFlight),colors.splice(startFlight));
  root.userData.fitFlight=rise=>{
    // Scale around the fixed top edge. Every return and contact scales too.
    flight.scale.y=rise/treadRise;
    flight.position.y=F*(1-flight.scale.y);
  };
  // Carry the upper tread to the posts, then through the clear opening.
  // One contiguous top, with no transverse faces inside the joins.
  for(const [west,east,w] of landing){
    quad([west,F,-w],[west,F,w],[east,F,w],[east,F,-w],stone);
    for(const z of [-w,w])
      quad([west,F,z],[east,F,z],[east,F-seat,z],[west,F-seat,z],stone);
  }
  const end=(x,a,b)=>quad([x,F,a],[x,F,b],[x,F-seat,b],[x,F-seat,a],stone);
  for(const side of [-1,1])end(-jamb,side*clear,side*halfFlight);
  end(jamb,-clear,clear);
  const startLamp=positions.length;
  const ash=0xbebcb4,copper=0x426661;
  // Lantern footing from -.39 to +.15, cap to +.38. Post to +1.83;
  // brackets to +2.204, paper to +2.844 and roof lip at +2.927.
  // A separate template at the local stone footing, cloned across the walk.
  // The square post and bracket courses meet at their bearing faces.
  block(0,-.12,0,.72,.54,.72,0x82817c);
  block(0,.265,0,.55,.23,.55,ash);
  block(0,1.105,0,.225,1.45,.225,red);
  block(0,1.875,0,.32,.09,.32,vermilion);
  block(0,1.99,0,.44,.14,.44,red);
  for(const side of [-1,1]){
    block(0,1.982,side*.272,.16,.11,.104,brass);
    block(side*.272,1.982,0,.104,.11,.16,brass);
  }
  block(0,2.105,0,.77,.09,.77,dark);
  block(0,2.177,0,.67,.054,.67,brass);
  const low=2.204,high=2.844;
  // Four framed light openings surround a single luminous core.
  for(const side of [-1,1]){
    for(const k of [-1,1])block(k*.292,(low+high)/2,side*.292,.056,high-low,.056,red);
    for(const y of [2.33,2.71]){
      block(side*.266,y,0,.024,.02,.528,ink);
      block(0,y,side*.266,.528,.02,.024,ink);
    }
    block(side*.266,2.52,0,.024,.36,.021,ink);
    block(0,2.52,side*.266,.021,.36,.024,ink);
  }
  block(0,2.884,0,.78,.08,.78,red);
  block(0,2.959,0,.92,.07,.92,wood);
  // Short east-west ridge. The corner tips rise above the dark fascia.
  for(const side of [-1,1]){
    const eave=(u,t)=>[u*(.77-.54*t),2.994+.42*t*t+.105*u**4*(1-t),side*.77*(1-t)];
    for(let j=0;j<8;j++){
      const a=j/4-1,b=a+.25;
      const fascia=(u)=>{const p=eave(u,0);p[1]-=.067;return p};
      quad(fascia(a),fascia(b),eave(b,0),eave(a,0),ink);
      const soffit=u=>[.46*u,2.924,side*.46];
      quad(soffit(a),soffit(b),fascia(b),fascia(a),wood);
      for(let i=0;i<4;i++){
        const t=i/4,v=t+.25;
        quad(eave(a,t),eave(b,t),eave(b,v),eave(a,v),i===0?0x537972:copper);
      }
    }
    for(const end of [-1,1]){
      const centre=t=>[end*(.77-.54*t),2.994+.42*t*t,0];
      for(let i=0;i<4;i++){
        const t=i/4,v=t+.25;
        if(i===3)tri(centre(t),eave(end,t),centre(v),copper);
        else quad(centre(t),eave(end,t),eave(end,v),centre(v),copper);
      }
      quad([end*.46,2.924,0],[end*.46,2.924,side*.46],
        [end*.77,3.032,side*.77],[end*.77,2.927,0],wood);
      quad([end*.77,2.927,0],centre(0),eave(end,0),[end*.77,3.032,side*.77],ink);
    }
  }
  block(0,3.454,0,.59,.08,.1,ink);
  oval(0,3.569,0,.072,.075,.072,brass);
  const lamp=batch('romon-stone-lantern-north',positions.splice(startLamp),colors.splice(startLamp));
  const core=new T.Mesh(new T.BoxGeometry(.508,high-low,.508),paper);
  core.position.y=(low+high)/2;
  core.userData={glass:false,lightSource:true,estimated:true};
  lamp.add(core);
  const south=lamp.clone();
  south.name='romon-stone-lantern-south';
  root.add(south);

  // Small clipped mounds immediately outside the stone edge, not a hedge
  // across the forecourt. Use local grade for both sides of the flight.
  const startBed=positions.length;
  block(0,-.08,0,1.84,.4,.84,0x686862);
  for(const [u,v,h,tint] of [[-.54,.03,.32,0x35533b],[.05,-.06,.38,0x426039],[.57,.04,.29,0x324a36]])
    oval(u,.13,v,.41,h,.34,tint);
  const bed=batch('romon-clipped-north',positions.splice(startBed),colors.splice(startBed));
  const other=bed.clone();
  other.name='romon-clipped-south';
  root.add(other);
  const border=new T.MeshLambertMaterial({color:ash});
  const margins=[-1,1].map(side=>{
    const geo=new T.BoxGeometry(bank.east-bank.west,1,bank.width);
    const mesh=new T.Mesh(geo,border);
    mesh.position.set((bank.west+bank.east)/2,0,side*(halfFlight+bank.width/2));
    mesh.receiveShadow=true;
    mesh.name='romon-granite-margin';
    root.add(mesh);
    return {mesh,initial:geo.attributes.position.array.slice()};
  });
  root.userData.fitWest=(side,foot,garden,west,east)=>{
    (side<0?lamp:south).position.set(lampX,foot,side*lampZ);
    (side<0?bed:other).position.set(bedX,garden,side*bedZ);
    const {mesh,initial}=margins[side<0?0:1],geo=mesh.geometry,p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const top=initial[3*i]>0?east:west;
      p.setY(i,initial[3*i+1]>0?top:Math.min(west,east,F-2.1)-1.5);
    }
    p.needsUpdate=true;
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
  };
  for(const side of [-1,1])root.userData.fitWest(side,F-2.52,F-2.16,F-2.1,F-.12);
  batch('romon',positions,colors);
  root.rotation.y=plan.yaw;
  return root;
}

function* approach(X,r,D){
  for(let j=0;j<10;j++)yield [X+r*(5.85+.35*j),D-.13-.17*j,j<3?3.06:3.32,j<3?0xa86439:0xaba399,j];
}

const halfFlight=3.37;
const lampX=-13.42,lampZ=4.34,bedX=-11.99,bedZ=5.06;
const flightEnd=-5.67,treadRun=.58,treadCount=14,treadRise=.18;
const bank={west:flightEnd-treadRun*treadCount,east:flightEnd-treadRun*3,width:.37};
const jamb=2.25+.47,clear=1.93-.47,seat=1.45;
const landing=[[flightEnd,-jamb,halfFlight],[-jamb,jamb,clear]];
function* steps(floor,rise=treadRise){
  const count=treadCount,run=treadRun;
  for(let i=0;i<count;i++){
    const east=flightEnd-run*i,west=flightEnd-run*(i+1);
    const top=floor-rise*i,bottom=top-1.24*(rise/treadRise);
    yield {west,east,top,bottom,frontLow:i===count-1?bottom:top-rise,
      backHigh:i===0?top:bottom+rise};
  }
}

export function contacts(plan,solids,origin,cx,cz,floor,delta=0,node,ground){
  const c=Math.cos(plan.yaw),s=Math.sin(plan.yaw),base=origin.y+floor;
  function add(x,z,w,d,lo,top,more,y=base){
    solids.add(box(origin.x+cx+x*c+z*s,origin.z+cz+z*c-x*s,w/2,d/2,plan.yaw,
      y+lo,y+top,more?.noGrip?'smooth':more?'roof':'wall',more));
  }
  const hall=(x,z,w,d,lo,top,more)=>add(x,z,w,d,lo,top,more,base+delta);
  const {floor:F,deck:B,eave:E,crest:R}=plan.gate;
  const {x:X,deck:D,eave:H,crest:C}=plan.hall;
  // Re-sample on the same terrain revision as the rest of the shrine.
  // Gate-local elevations, including the side returns, are relative to floor.
  const grade=(x,z,fallback)=>ground?ground(cx+x*c+z*s,cz+z*c-x*s)-floor:fallback;
  // Fit the inherited fourteen treads to the actual lower apron each time
  // terrain streams. The GSI section rises 36.59 to 39.82 m in 30 m,
  // including the paved approach. The stairs span only its final steep part.
  const apron=Math.max(...[-halfFlight,0,halfFlight].map(z=>grade(bank.west,z,F-2.52)));
  const rise=Math.max(.005,(F-apron)/treadCount);
  node?.userData.fitFlight?.(rise);
  for(const {west,east,top,bottom} of steps(F,rise))
    add((west+east)/2,0,east-west,2*halfFlight,bottom,top,{stair:true,noGrip:true});
  for(const [west,east,w] of landing)
    add((west+east)/2,0,east-west,2*w,F-seat,F,{noGrip:true,stair:true});
  for(const side of [-1,1]){
    const foot=grade(lampX,side*lampZ,F-2.52);
    const garden=grade(bedX,side*bedZ,F-2.16);
    const z=side*(halfFlight+bank.width/2),run=bank.east-bank.west;
    const west=Math.max(F-rise*treadCount+.31,grade(bank.west,z,F-2.52)+.28);
    const east=Math.max(F-rise*3+.31,grade(bank.east,z,F-.54)+.28);
    node?.userData.fitWest?.(side,foot,garden,west,east);
    add(lampX,side*lampZ,.72,.72,foot-.39,foot+.15,{noGrip:true});
    add(lampX,side*lampZ,.55,.55,foot+.15,foot+.38,{noGrip:true});
    add(lampX,side*lampZ,.225,.225,foot+.38,foot+1.83,{noGrip:true});
    add(lampX,side*lampZ,.77,.77,foot+1.83,foot+2.927,{noGrip:true});
    add(lampX,side*lampZ,1.54,1.54,foot+2.927,foot+3.494,{noGrip:true});
    add(bedX,side*bedZ,1.84,.84,garden-.28,garden+.12,{noGrip:true});
    add((bank.west+bank.east)/2,z,run,bank.width,Math.min(west,east,F-2.1)-1.5,
      Math.max(west,east),{noGrip:true,sampleTop(px,pz){
        const x=(px-origin.x-cx)*c-(pz-origin.z-cz)*s;
        return base+west+(east-west)*Math.max(0,Math.min(1,(x-bank.west)/run));
      }});
  }
  for(const r of [-1,1]){
    for(const x of [-2.25,2.25])
      add(x,r*1.93,.94,.94,F-.895,F+.155,{noGrip:true});
    add(0,r*3.18,5,3.21,-1,B);
    add(-1.35,r*9.36,.27,9.83,-1,F+3.28);
    for(let j=0;j<=5;j++)add(1.35,r*(4.49+1.93*j),.23,.23,-1,F+3.28);
    add(0,r*9.36,5.3,10.28,F+2.83,F+3.28,{ridge:'z',rise:1.65});
    add(foxX,r*foxZ,1.81,1.66,-1.5,F+1.57);
    for(const [x,y,w] of approach(X,r,D))hall(x,0,.35,w,y-1.32,y);
  }
  add(0,0,7.95,12.65,B-.33,B+.15);
  add(0,0,4.8,9.1,B,E);
  add(0,0,11.6,15.7,E-.45,E,{ridge:'z',rise:R-E});
  hall(X,0,11.35,14.68,D-1.45,D+.0225);
  for(const r of [-1,1]){
    hall(X,r*7.08,11.5,.12,D,D+.79);
    for(const t of [-1,1])hall(X+r*5.45,t*4.39,.106,5.54,D,D+.825);
  }
  for(const dx of [-4.47,-1.48,1.48,4.47])for(const z of [-6.35,-3.93,-1.515,1.515,3.93,6.35])
    if(Math.abs(z)>6||Math.abs(dx)>4)hall(X+dx,z,.26,.26,D,H);
  hall(X,0,13.36,17.06,H-.45,H,{ridge:'z',rise:C-H});
}

export default {yaw:.071,
  // Two disconnected cap outlines, projected into the reviewed site frame.
  get rings(){
    const c=Math.cos(this.yaw),s=Math.sin(this.yaw);
    return [-1,1].map(side=>[[-.96,-.895],[.96,-.895],[.96,.895],[-.96,.895]].map(([u,v])=>{
      const x=foxX+u,z=side*foxZ+v;
      return [c*x+s*z,c*z-s*x];
    }));
  },gate:{floor:.08,deck:5.2,eave:8.7,crest:12.6},
  hall:{x:19.12,deck:.63,eave:5.56,crest:9.67}};

const foxX=-6.46,foxZ=4.16;
export function foxStation(node,cx,cz,floor,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(x,z)=>[cx+c*x+s*z,cz+c*z-s*x];
  const [x,z]=at(foxX,-foxZ);
  return {id:'kyoto-romon-foxes',group:node,x,z,second:at(foxX,foxZ),
    radius:1.05,viewBase:floor,view:at(-9.73,0)};
}
// Reuse the existing pair on its original pillars. Return the oval helper
// for the lantern finial and vegetation in the full scene.
export function gateFoxes({tri,quad,block},F=0,coarse=false,baseX=0){
  const red=0xd13d20,brass=0xe9ae4d,ink=0x30292f,stone=0xaba399;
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
    const x=baseX,z=side*foxZ,y=F+1.57,gray=0x868784;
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

  return oval;
}
