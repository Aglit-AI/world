// Fushimi Inari Taisha, Kyoto. West is -X, south is +Z in metres.
// Structural bays and finishes: Japan Agency for Cultural Affairs, detailed commentary
// https://kunishitei.bunka.go.jp/heritage/detail/102/00004715
// OpenStreetMap contributors (ODbL), via OpenFreeMap. Dimensions other than
// the ~9 m gate frontage and central hall bay are artistic estimates.
import * as T from 'three';
import {pave} from '../pavement.js';
import {entryMark} from '../../submaps/entryMark.js';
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
  // 伏見稲荷大社 外拝殿, ACA 102/00004716. Saigen Jiro 2020-04-19
  // and Japan Travel Note 126. Keep the sides open BELOW the plaster
  // frieze and the rolled blinds. Timber sizes and braid counts estimated.
  const cross=[-4.47,-1.48,1.48,4.47],long=[-6.35,-3.93,-1.515,1.515,3.93,6.35];
  for(const r of [-1,1])for(const front of [true,false]){
    const grid=front?long:cross;
    const bay=(a,y,w,h,d,color,push=0)=>{
      if(front)block(X+r*(4.47+push),y,a,d,h,w,color);
      else block(X+a,y,r*(6.35+push),w,h,d,color);
    };
    for(let i=1;i<grid.length;i++){
      const l=grid[i-1]+.1275,u=grid[i]-.1275,w=u-l,a=(u+l)/2;
      bay(a,H-.58,w,1.16,.12,chalk);
      bay(a,H-1.23,w,.14,.22,vermilion);
      bay(a,H-1.385,w,.17,.083,0x34304a);
      bay(a,H-1.82,w-.08,.70,.052,0xcd9249);
      bay(a,H-2.19,w-.06,.04,.062,wood);
      if(!coarse){
        for(let j=0;j<7;j++)bay(a,H-1.51-.099*j,w-.09,.014,.058,0xa87438);
        for(const k of [-1,1]){
          bay(a+k*w*.36,H-1.825,.056,.71,.067,0x292239);
          bay(a+k*w*.28,H-1.46,.046,.27,.013,chalk,.109);
          bay(a+k*w*.28+.037,H-1.61,.049,.11,.013,chalk,.11);
        }
      }
    }
  }
  // Visible coffered soffit. Keep all lower faces above the screens.
  block(X,H+.045,0,9.21,.09,12.97,wood);
  if(!coarse){
    for(let i=-7;i<=7;i++)block(X+i*.596,H-.056,0,.059,.112,12.43,dark);
    for(let j=-10;j<=10;j++)block(X,H-.143,j*.60,8.67,.062,.059,dark);
    for(const r of [-1,1])for(let i=-2;i<=2;i++)
      block(X+r*.178,C+.037,i*2.18,.026,.138,.138,brass);
  }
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
    block(X,D+.31,s*7.08,11.5,.085,.12,red);
    for(const r of [-1,1])for(const z of [1.7,4.37,7.04]){
      const x=X+s*5.45;
      block(x,D+.885,r*z,.128,.12,.128,brass);
      if(!coarse)for(const h of [.31,.72])
        block(x,D+h,r*z,.116,.1,.183,brass);
      block(x,D+.975,r*z,.076,.06,.076,brass);
    }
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
    face(b,y,b,y-(j===(s<0?2:9)?1.32:.17));
    for(const z of [-t,t])quad([a,l,z],[a,y,z],[b,y,z],[b,l,z],color);
    if(s>0&&j===3){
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
  // Court flags continue the landing to the west toe of the Gehaiden.
  // https://inari.jp/en/map/ and https://www.japan-travel-note.com/posts/126
  // This is a public forecourt, not an entrance through the festival dais.
  // Slab joints and the extent of the dressed strip are estimates.
  const xs=courtRows(X),zs=[-halfFlight,-clear,-clear/2,0,clear/2,clear,halfFlight];
  const firstCourt=positions.length;
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
    const a=xs[i],b=xs[i+1],u=zs[j],v=zs[j+1];
    const tint=j===0||j===5?0xaaa49b:[0xbeb9ae,0xc4bfb4,0xbab5ab][(i+2*j)%3];
    quad([a,F,u],[a,F,v],[b,F,v],[b,F,u],tint);
  }
  const edges=[];
  function edge(i,z,j,v){
    const a=xs[i],b=xs[j];
    edges.push([i,j]);
    quad([a,F,z],[b,F,v],[b,F-seat,v],[a,F-seat,z],stone);
  }
  for(const k of [-1,1]){
    edge(0,k*clear,0,k*halfFlight);
    for(let i=0;i<xs.length-1;i++)edge(i,k*halfFlight,i+1,k*halfFlight);
    // The full end meets the transverse run, without an internal skirt.
  }
  const court=batch('romon-east-flagstones',positions.splice(firstCourt),colors.splice(firstCourt));
  // Photographed gravel margins and pale paving around the fenced stage.
  // Keep this in gate space. Only outer-hall receives the hall datum.
  const pathStart=positions.length;
  const pavers=promenade(X);
  for(const [i,{a,b,u,v}] of pavers.entries())
    quad([a,F,u],[a,F,v],[b,F,v],[b,F,u],[0xc4beb2,0xbcb8ae,0xc7c2b8][i%3]);
  const skirts=[];
  function skirt(i,k,a,u,b,v){
    skirts.push([i,k,(k+1)%4]);
    quad([a,F,u],[b,F,v],[b,F-.16,v],[a,F-.16,u],stone);
  }
  pavers.forEach(({a,b,u,v},i)=>{
    if(a===hallToe(X)&&(v<=-halfFlight||u>=halfFlight))skirt(i,0,a,u,a,v);
    if(v===fenceZ+margin)skirt(i,1,a,v,b,v);
    if(Math.abs(b-X-fenceX)<.001)skirt(i,2,b,v,b,u);
    if(u===-fenceZ-margin)skirt(i,3,b,u,a,u);
  });
  const pavement=batch('gehaiden-promenade',positions.splice(pathStart),colors.splice(pathStart));
  // Closely spaced red pickets, dark caps and framed central span. The
  // photographed rail is closed, so the court branches to either side.
  const fenceStart=positions.length;
  for(const {x,z,w,d} of rails(X)){
    const across=d>w,len=Math.max(w,d),count=Math.round(len/.246);
    const rail=(a,y,t,h,b,color)=>across?block(x,y,z+a,b,h,t,color):block(x+a,y,z,t,h,b,color);
    rail(0,.835,len,.065,.117,ink);
    rail(0,.26,len,.066,.083,dark);
    for(let j=0;j<count;j++){
      const t=len*((j+.5)/count-.5),pillar=j%8===0;
      rail(t,-.16,pillar ? .13 : .092,1.924,.095,vermilion);
    }
  }
  for(const r of [-1,1]){
    block(X-fenceX,.034,r*1.68,.176,2.068,.176,red);
    block(X-fenceX,1.1,r*1.68,.20,.064,.20,ink);
  }
  const fence=batch('gehaiden-tamagaki',positions.splice(fenceStart),colors.splice(fenceStart));
  const reset=mesh=>{
    const g=mesh.geometry;
    g.attributes.position.needsUpdate=true;
    g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();
  };
  root.userData.fitPromenade=(corners,datum)=>{
    const attr=pavement.geometry.attributes.position;
    corners.forEach(([a,b,c,d],i)=>{
      const k=i*6;
      attr.setY(k,a);attr.setY(k+1,b);attr.setY(k+2,c);
      attr.setY(k+3,a);attr.setY(k+4,c);attr.setY(k+5,d);
    });
    skirts.forEach(([i,a,b],j)=>{
      const k=(pavers.length+j)*6,h=corners[i][a],l=corners[i][b];
      attr.setY(k,h);attr.setY(k+1,l);attr.setY(k+2,l-.16);
      attr.setY(k+3,h);attr.setY(k+4,l-.16);attr.setY(k+5,h-.16);
    });
    reset(pavement);fence.position.y=datum;
  };
  root.userData.fitCourt=heights=>{
    const g=court.geometry,p=g.attributes.position;
    for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
      const k=6*(i*(zs.length-1)+j);
      for(const n of [0,1,3])p.setY(k+n,heights[i]);
      for(const n of [2,4,5])p.setY(k+n,heights[i+1]);
    }
    let n=p.count-6*edges.length;
    for(const [i,j] of edges){
      const a=heights[i],b=heights[j];
      for(const y of [a,b,b-seat,a,b-seat,a-seat])p.setY(n++,y);
    }
    p.needsUpdate=true;
    g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
  };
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
  // The station survey is east/south in district metres, not gate axes.
  positions.length=colors.length=0;
  const west=new T.Group();
  west.rotation.y=-plan.yaw;root.add(west);
  nodeWest(west,root,positions,colors,{batch,block,quad,oval,lamp,tri},coarse);
  root.rotation.y=plan.yaw;
  return root;
}

const fenceX=6.89,fenceZ=7.79,margin=2.16;
function rails(X){
  return [{x:X-fenceX,z:0,w:.117,d:2*fenceZ+.117},...[-1,1].map(k=>
    ({x:X,z:k*fenceZ,w:2*fenceX-.117,d:.117}))];
}
function promenade(X){
  const tiles=[],a=hallToe(X),b=X-fenceX;
  const cuts=[-fenceZ-margin,-fenceZ-margin/2,-fenceZ,-5.58,-halfFlight,-clear,0,
    clear,halfFlight,5.58,fenceZ,fenceZ+margin/2,fenceZ+margin];
  for(let j=0;j<cuts.length-1;j++){
    const u=cuts[j],v=cuts[j+1];
    for(let i=0;i<3;i++)
      tiles.push({a:a+(b-a)*i/3,b:a+(b-a)*(i+1)/3,u,v});
    if(u>=fenceZ||v<=-fenceZ)for(let i=0;i<14;i++)
      tiles.push({a:b+2*fenceX*i/14,b:b+2*fenceX*(i+1)/14,u,v});
  }
  return tiles;
}
const hallToe=X=>X-(5.85+.35*9+.175);
function courtRows(X){
  return Array.from({length:11},(_,i)=>jamb+(hallToe(X)-jamb)*i/10);
}
function* approach(X,r,D){
  for(let j=0;j<(r<0?3:10);j++)yield [X+r*(5.85+.35*j),D-.13-.17*j,j<3?3.06:3.32,j<3?0xa86439:0xaba399,j];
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
  node?.userData.fitOmote?.((x,z)=>ground?ground(cx+x,cz+z)-floor:0,
    (x,z,w,d,yaw,lo,hi,extra)=>solids.add(box(origin.x+cx+x,origin.z+cz+z,
      w/2,d/2,yaw,base+lo,base+hi,'smooth',{noGrip:true,...extra})),
    origin.x+cx,origin.z+cz,base,cx,cz);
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
  // Same row heights for triangles and walking. Match the existing
  // threshold exactly and follow streamed terrain across the apron.
  const xs=courtRows(X);
  const heights=xs.map((x,i)=>i===0?F:Math.max(F,
    ...[-halfFlight,-clear,0,clear,halfFlight].map(z=>grade(x,z,F)+.035)));
  node?.userData.fitCourt?.(heights);
  // Triangular interpolation follows the very same diagonal as quad().
  const toe=hallToe(X),join=heights[heights.length-1],corners=[];
  const level=(x,z)=>{
    const t=Math.max(0,1-(x-toe)/(X-fenceX-toe))*Math.min(1,Math.max(0,(5.58-Math.abs(z))/(5.58-halfFlight)));
    return t*join+(1-t)*(grade(x,z,delta)+.045);
  };
  for(const {a,b,u,v} of promenade(X)){
    const A=level(a,u),B=level(a,v),C=level(b,v),D=level(b,u);
    corners.push([A,B,C,D]);
    add((a+b)/2,(u+v)/2,b-a,v-u,Math.min(A,B,C,D)-.16,Math.max(A,B,C,D),
      {stair:true,noGrip:true,sampleTop(px,pz){
        const dx=px-origin.x-cx,dz=pz-origin.z-cz;
        const i=Math.max(0,Math.min(1,(dx*c-dz*s-a)/(b-a)));
        const j=Math.max(0,Math.min(1,(dx*s+dz*c-u)/(v-u)));
        return base+(i<j?A+(B-A)*j+(C-B)*i:A+(D-A)*i+(C-D)*j);
      }});
  }
  node?.userData.fitPromenade?.(corners,delta);
  for(const {x,z,w,d} of rails(X))hall(x,z,w,d,-1.122,.8675,{noGrip:true});
  for(const k of [-1,1])hall(X-fenceX,k*1.68,.20,.20,-1,1.132,{noGrip:true});
  // One open timber structure, not another street doorway.
  hall(X,0,9.21,12.97,H-.174,H+.09,{noGrip:true});
  for(const k of [-1,1]){
    hall(X+k*4.47,0,.22,12.7,H-2.21,H,{noGrip:true});
    hall(X,k*6.35,9.16,.22,H-2.21,H,{noGrip:true});
  }
  for(let i=0;i<xs.length-1;i++){
    const a=xs[i],b=xs[i+1],h=heights[i],k=heights[i+1];
    add((a+b)/2,0,b-a,2*halfFlight,Math.min(h,k)-seat,Math.max(h,k),
      {noGrip:true,stair:true,sampleTop(px,pz){
        const x=(px-origin.x-cx)*c-(pz-origin.z-cz)*s;
        return base+h+(k-h)*Math.max(0,Math.min(1,(x-a)/(b-a)));
      }});
  }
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
    for(const [w,d,lo,hi] of plinth)
      add(foxX,r*foxZ,w,d,F+1.57+lo,F+1.57+hi);
    for(const [x,y,w] of approach(X,r,D))hall(x,0,.35,w,y-1.32,y);
  }
  add(0,0,7.95,12.65,B-.33,B+.15);
  add(0,0,4.8,9.1,B,E);
  add(0,0,11.6,15.7,E-.45,E,{ridge:'z',rise:R-E});
  hall(X,0,11.35,14.68,D-1.45,D+.0225);
  for(const r of [-1,1]){
    hall(X,r*7.08,11.5,.12,D,D+.79);
    for(const t of [-1,1])hall(X+r*5.45,t*4.39,.106,5.54,D,D+.825);
    for(const t of [-1,1])for(const z of [1.7,4.37,7.04])
      hall(X+r*5.45,t*z,.128,.128,D+.825,D+1.005,{noGrip:true});
  }
  for(const dx of [-4.47,-1.48,1.48,4.47])for(const z of [-6.35,-3.93,-1.515,1.515,3.93,6.35])
    if(Math.abs(z)>6||Math.abs(dx)>4)hall(X+dx,z,.26,.26,D,H);
  hall(X,0,13.36,17.06,H-.45,H,{ridge:'z',rise:C-H});
}

const gateYaw=.071;
function walkMap(ctx,cx,cz){
  ctx.save();
  ctx.translate(cx,cz);
  ctx.fillStyle='#c7c0b6';
  ctx.beginPath();
  for(const [x,z] of omoteAxis)ctx.lineTo(x,z-4);
  for(let i=omoteAxis.length-1;i>=0;i--){
    const [x,z]=omoteAxis[i];ctx.lineTo(x,z+4);
  }
  ctx.closePath();ctx.fill();
  // Keep the overhead beam off the walking line and retain the native
  // torii symbol on the basemap. Only the feet occupy the ground.
  for(const k of [-1,1]){
    const [x,z]=atIchi(0,k*3.21);
    ctx.fillStyle='#2c2324';ctx.fillRect(x-.55,z-.55,1.1,1.1);
    ctx.fillStyle='#d84927';ctx.fillRect(x-.36,z-.36,.72,.72);
  }
  ctx.fillStyle='#69645c';
  for(const [x,z] of stops)ctx.fillRect(x-.14,z-.14,.28,.28);
  ctx.fillStyle='#466432';
  for(const [x,z] of grove)ctx.fillRect(x-.25,z-.25,.5,.5);
  {
    const {l,r,end}=shrineMouth;
    ctx.fillStyle='#99958e';ctx.beginPath();ctx.moveTo(l,end);
    for(const x of [l,-71.57,r])ctx.lineTo(x,axisZ(x)-5.06);
    ctx.lineTo(r,end);ctx.closePath();ctx.fill();
    ctx.fillStyle='#686664';
    for(let j=0;j<3;j++)ctx.fillRect(l,shrineLip(j)-.08,r-l,.08);
    for(const [x,z] of shrineLamps)ctx.fillRect(x-.54,z-.54,1.08,1.08);
  }
  {
    const {x,z,half}=reikon;
    ctx.fillStyle='#99958e';
    for(const [l,r,a,b] of reikonPads){
      if(a!==northBank.z){ctx.fillRect(l,a,r-l,b-a);continue}
      ctx.beginPath();ctx.moveTo(l,bankFace(l));ctx.lineTo(r,bankFace(r));
      ctx.lineTo(r,b);ctx.lineTo(l,b);ctx.closePath();ctx.fill();
    }
    for(const [a,b,h] of reikonTreads){
      ctx.fillStyle=h>.45?'#90664b':'#b4afa5';
      ctx.fillRect(x-half,z-b,half*2,b-a);
      ctx.fillStyle='#625750';ctx.fillRect(x-half,z-a-.045,half*2,.045);
    }
    for(const [u,d,w,v,y] of reikonBlocks)if(y<=1.235)
      ctx.fillRect(x+u-w/2,z-d-v/2,w,v);
    entryMark(ctx,x,z,0);
  }
  {
    const {x,z,half}=fujio;
    for(const [a,b] of fujioSteps){
      ctx.fillStyle='#b9afa4';ctx.fillRect(x-half,z-b,2*half,b-a);
      ctx.fillStyle='#6f665e';ctx.fillRect(x-half,z-a-.033,2*half,.033);
    }
    ctx.fillStyle='#9a3925';
    for(const [u,d,w,t] of fujioFootprint)ctx.fillRect(x+u-w/2,z-d-t/2,w,t);
    // Mark the real opening in the rail, never the screened altar.
    entryMark(ctx,x,z,0);
  }
  {
    ctx.fillStyle='#75675b';
    ctx.beginPath();
    for(const [u,v] of [[0,0],[bankLength,0],[bankLength,-northBank.depth],[0,-northBank.depth]])
      ctx.lineTo(...bankPoint(u,v));
    ctx.closePath();ctx.fill();
    const {x,z,half}=kumano;
    for(const [a,b] of kumanoSteps){
      ctx.fillStyle='#bbb1a6';ctx.fillRect(x-half,z-b,2*half,b-a);
      ctx.fillStyle='#70675c';ctx.fillRect(x-half,z-a-.036,2*half,.036);
    }
    ctx.fillStyle='#a83e29';
    for(const [u,d,w,t] of kumanoBlocks)ctx.fillRect(x+u-w/2,z-d-t/2,w,t);
    entryMark(ctx,x,z,0);
  }
  for(const {a,b,l,r,u,v,kind} of uraSections){
    ctx.fillStyle=kind==='asphalt'?'#646465':kind==='lip'?'#b9aea0':kind==='earth'?'#998472':'#99958e';
    ctx.beginPath();ctx.moveTo(l,a);ctx.lineTo(r,a);ctx.lineTo(v,b);ctx.lineTo(u,b);ctx.closePath();ctx.fill();
  }
  {
    const [x,z,w,d]=uraCabinet;
    ctx.fillStyle='#a63f30';ctx.fillRect(x-w/2,z-d/2,w,d);
  }
  for(const f of uraSides){
    ctx.save();ctx.translate(f.cx,f.cz);ctx.rotate(-f.yaw);
    ctx.fillStyle=f.kind==='timber'?'#604538':'#706761';
    ctx.fillRect(-f.length/2,-f.depth/2,f.length,f.depth);
    ctx.restore();
  }
  for(const [x,z] of uraPines){
    ctx.fillStyle='#45633b';ctx.beginPath();ctx.arc(x,z,.65,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle='#ae3924';ctx.fillRect(uraBeacon[0]-.37,uraBeacon[1]-.37,.74,.74);
  ctx.fillStyle='#524439';ctx.fillRect(uraPole[0]-.205,uraPole[1]-.205,.41,.41);
  // Open pedestrian wicket at the transverse railing. No shop or street pin.
  entryMark(ctx,(-89.03-87.31)/2,-64.13,0);
  entryMark(ctx,(-86.82-83.87)/2,-21.82,0);
  ctx.fillStyle='#8d8985';
  for(const [l,r,a,b] of cyclePads)ctx.fillRect(l,a,r-l,b-a);
  {
    const {l,r,toe,end,n,run}=sideEntry;
    ctx.fillStyle='#5b6271';ctx.beginPath();ctx.moveTo(l,end);
    for(const [x,z] of apronEdge)ctx.lineTo(x,z);
    ctx.lineTo(r,end);ctx.closePath();ctx.fill();
    ctx.fillStyle='#b7b4ac';ctx.beginPath();
    for(const x of [l,-61.2,r])ctx.lineTo(x,axisZ(x)+5.06);
    ctx.lineTo(r,end);ctx.lineTo(l,end);ctx.closePath();ctx.fill();
    ctx.fillStyle='#757572';
    for(let i=0;i<n;i++)ctx.fillRect(l,toe+i*run,r-l,.078);
    ctx.fillStyle='#585350';
    for(const [x,a,b] of cheeks)ctx.fillRect(x-.125,a,.25,b-a);
  }
  ctx.fillStyle='#524b45';
  for(const k of [-1,1]){
    const [x,z]=cyclePost(k);
    ctx.fillRect(x-.1125,z-.129,.225,.258);
  }
  for(const [x,z,w,d] of cycleFixtures)ctx.fillRect(x-w/2,z-d/2,w,d);
  ctx.fillStyle='#546035';
  for(const [x,z,w,d] of cycleBeds)ctx.fillRect(x-w/2,z-d/2,w,d);
  ctx.rotate(-gateYaw);
  ctx.fillStyle='#c6bca8';
  ctx.fillRect(bank.west,-halfFlight,-jamb-bank.west,2*halfFlight);
  ctx.fillRect(-jamb,-clear,2*jamb,2*clear);
  ctx.fillRect(jamb,-halfFlight,hallToe(hallCenter)-jamb,2*halfFlight);
  for(const {a,b,u,v} of promenade(hallCenter))ctx.fillRect(a,u,b-a,v-u);
  // One public through-opening. The paired side bays, hall stairs and
  // upper gallery are not public doors. Do not stamp an indoor plan.
  entryMark(ctx,0,0,Math.PI/2);
  ctx.restore();
}
const hallCenter=19.12;
export default {yaw:gateYaw,walkMap,
  // Two disconnected cap outlines, projected into the reviewed site frame.
  get rings(){
    const c=Math.cos(this.yaw),s=Math.sin(this.yaw);
    const rect=(x,z,w,d)=>[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>
      [(x+a)*c+(z+b)*s,(z+b)*c-(x+a)*s]);
    const caps=[-1,1].map(side=>[[-.96,-.895],[.96,-.895],[.96,.895],[-.96,.895]].map(([u,v])=>{
      const x=foxX+u,z=side*foxZ+v;
      return [c*x+s*z,c*z-s*x];
    }));
    // Both maps retain the open centre. Show the opaque gallery
    // screens separately from the raised hall deck and fox plinths.
    return [...caps,...omoteRings(),rect(hallCenter,0,11.35/2,14.68/2),
      ...rails(hallCenter).map(({x,z,w,d})=>rect(x,z,w/2,d/2)),
      ...[-1,1].flatMap(k=>[rect(0,k*3.18,2.5,3.21/2),
        rect(-1.35,k*9.36,.135,9.83/2)])];
  },gate:{floor:.08,deck:5.2,eave:8.7,crest:12.6},
  hall:{x:hallCenter,deck:.63,eave:5.56,crest:9.67}};

const foxX=-6.46,foxZ=4.16;
const plinth=[
  [1.55,1.42,-3.10,-.525,0x747575],
  [1.70,1.54,-.525,-.375,0xb6b3a7],
  [1.55,1.42,-.375,-.30,0x747575],
  [1.92,1.79,-.30,0,0xaba399]
];
export function foxStation(node,cx,cz,floor,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(x,z)=>[cx+c*x+s*z,cz+c*z-s*x];
  const [x,z]=at(foxX,-foxZ);
  return {id:'kyoto-romon-foxes',group:node,x,z,second:at(foxX,foxZ),
    radius:1.05,viewBase:floor,view:at(-9.73,0),
    // A stationary visitor can inspect both guardians from the paved
    // centre below the flight. Keep the two original proximity tests
    // everywhere else, including the garden and the lantern approaches.
    edgeAt(dx,dz){
      const u=foxX+dx*c-dz*s,v=-foxZ+dx*s+dz*c;
      if(u>=bank.west-2*clear&&u<=bank.west&&Math.abs(v)<=clear)return 0;
      return Math.hypot(dx,dz)-this.radius;
    }};
}
// Reuse the existing pair on its original pillars. Return the oval helper
// for the lantern finial and vegetation in the full scene.
export function gateFoxes({tri,quad,block},F=0,coarse=false,baseX=0){
  const red=0xd13d20,ink=0x30292f,stone=0xaba399;
  // JR Central, 2021-11-10. The raised muzzle holds a long stem
  // with a recurved end. Colour is a shaded rendering, not an alloy ID.
  // https://souda-kyoto.jp/blog/ea410e000000c9rx-img/4.jpg
  const attribute=0x645d50;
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
    for(const [w,d,lo,hi,color] of plinth)
      block(x,y+(lo+hi)/2,z,w,hi-lo,d,color);
    oval(x+.13,y+.61,z,.4,.79,.31,gray,.25);
    oval(x+.33,y+.34,z,.43,.39,.42,gray);
    oval(x+.66,y+.61,z,.19,.62,.16,gray,-.38);
    oval(x-.14,y+1.15,z,.34,.26,.36,red);
    oval(x-.27,y+1.48,z,.4,.37,.34,gray);
    oval(x-.59,y+1.39,z,.31,.15,.18,stone,-.13);
    oval(x-.85,y+1.4,z,.07,.055,.08,ink);
    for(const sign of [-1,1]){
      block(x-.24,y+.5,z+sign*.16,.14,.84,.13,gray);
      oval(x-.295,y+.09,z+sign*.16,.145,.09,.085,gray);
      const a=[x-.53,y+1.64,z+sign*.14],b=[x-.19,y+1.63,z+sign*.34],
        c=[x-.11,y+2.08,z+sign*.29],d=[x-.02,y+1.66,z+sign*.08];
      tri(a,b,c,gray);tri(a,c,d,stone);tri(d,c,b,gray);
      oval(x-.535,y+1.52,z+sign*.21,.058,.038,.051,ink);
    }
    if(side===1)oval(x-.77,y+1.24,z,.14,.14,.14,attribute);
    else{
      // Continuous six-sided sweep in the frontal plane. The open
      // curl replaces the former solid bead in world and Journal.
      const path=[[-.36,1.13],[-.36,1.275],[.29,1.275]];
      const n=coarse?7:16;
      for(let i=1;i<=n;i++){
        const a=i*1.68*Math.PI/n,r=.127-.07*i/n;
        path.push([.29+r*Math.sin(a),1.148+r*Math.cos(a)]);
      }
      const ring=path.map(([v,h],i)=>{
        const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
        const t=Math.atan2(b[1]-a[1],b[0]-a[0]);
        return Array.from({length:6},(_,j)=>{
          const q=j*Math.PI/3,r=.031*Math.sin(q);
          return [x-.76+.031*Math.cos(q),y+h+r*Math.cos(t),z+v-r*Math.sin(t)];
        });
      });
      for(let i=1;i<ring.length;i++)for(let j=0;j<6;j++){
        const k=(j+1)%6,a=ring[i-1],b=ring[i];
        quad(a[j],a[k],b[k],b[j],attribute);
      }
      const a=ring[0],b=ring[ring.length-1];
      for(let j=1;j<5;j++){
        tri(a[0],a[j+1],a[j],attribute);
        tri(b[0],b[j],b[j+1],attribute);
      }
    }
  }

  return oval;
}


// 表参道 • OSM contributors 105449722 and 359847609, metres east and
// south of 34.967131,135.772653. Stop before the second torii. The public
// road and the JR east sill retain their own surfaces and collision.
// https://cdn.goope.jp/161153/221029084903-635c6a6f9823f.jpg
// https://www.kanshya.com/okumuratei/okm_root01.jpg
// Heights, pier rake, individual trees, bollards and finishes estimated.
const omoteAxis=[[-147.47,9.74],[-71.57,5.72],[-61.2,4.81],[-34.72,2.92],[-30.44,2.45]];
function axisZ(x){
  for(let i=1;i<omoteAxis.length;i++){
    const [a,b]=omoteAxis[i-1],[u,v]=omoteAxis[i];
    if(x<=u)return b+(v-b)*(x-a)/(u-a);
  }
  return omoteAxis.at(-1)[1];
}
// OpenStreetMap contributors, OFM 20261227 tile 14371/6491.
// Foot gate 11740378091 to the bicycle parking point (-70.4,24).
// Estimated public aisle only. Stop before the service lane at z=29.
// https://www.goriluckey.com/wp-content/uploads/DSC_0664-1.jpg
// https://www.goriluckey.com/wp-content/uploads/DSC_0667-2.jpg
// OSM 1133052415, between wall returns 1133052413 and 1133052417.
// https://fushimiinari-guide.com/reikonsha/ IMG_5734 and IMG_7003.
// Exposed stone, three low rises and the gravel threshold opposite
// the cycle gate. Width, rise and course lengths estimated from photos.
const shrineMouth={l:-74.6,r:-67.66,toe:-3.28,run:.39,rise:.125,end:-8.67};
// 霊魂社, OSM 1119273330, 1263631067/68, 11740352001.
// https://fushimiinari-guide.com/reikonsha/ March 2021 front, side,
// rear and curtain. Depth from stone torii toward the screened altar.
// Porch levels, joinery and clearances are reconstructed, not surveyed.
const reikon={x:-70.825,z:-15.61,half:.69}
const reikonRail=.578; // inner face .536 aligns with the upper posts
const reikonTreads=[
  [.28,.53,.15],[.53,.78,.30],[.78,1.57,.45],
  [1.57,1.77,.60],[1.77,1.97,.75],[1.97,2.17,.90],
  [2.17,2.37,1.05],[2.37,3.12,1.20]
]
// 藤尾社. OSM 10236503541 and rail 1263631066, history board
// 11740352000, stone lantern 10236510264. Positive depth faces north.
// https://fushimiinari-guide.com/fujiosha/ IMG_7123, 7126, 7120.
// The opening in the fence leads to the offering shelf. No room beyond.
// Rise, sill, roof curve and proportions fitted from the frontage views.
const fujio={x:-75.615,z:-16.13,half:.565};
const fujioSteps=[[-.09,.15,.14],[.15,.39,.28],[.39,1.15,.42]];
const fujioRails=[
  [-1.385,0,-.565,0], [.565,0,1.535,0],
  [-1.385,0,-1.385,2.68],[1.535,0,1.535,2.68],
  [-1.385,2.68,1.535,2.68]
];
const fujioPosts=[
  [-1.035,.61,.39,.114,-.2,1.61],
  [-1.315,-1.1,.68,.68,-.34,1.44]
];
const fujioBase=[0,1.74,1.36,1.18,-.36,2.25];
const fujioFootprint=[fujioBase,...fujioPosts,
  [0,1.065,.46,.17,.44,1.16],
  ...fujioRails.map(([a,b,u,v])=>[(a+u)/2,(b+v)/2,Math.abs(u-a)+.094,Math.abs(v-b)+.094,-.22,.69])];
const fujioCurve=[[.66,2.44],[.98,2.47],[1.28,2.55],[1.53,2.69],
  [1.76,2.91],[1.93,3.14],[2.07,2.92],[2.26,2.70],[2.51,2.54],[2.74,2.48]];
// 熊野社. OSM 10236496678, fence 1263631065 and board 11740351999.
// https://fushimiinari-guide.com/kumanosha/ IMG_7134/35/37/38, March 2021.
// The opening, rather than the POI centroid, governs both map and steps.
// Heights, grade at the lip and the proportions of the shelf are inferred.
const kumano={x:-79.645,z:-16.14,half:.565};
const kumanoSteps=[[-.10,.14,.13],[.14,.38,.26],[.38,1.19,.39]];
const kumanoRails=[
  [-1.365,0,-.565,0],[.565,0,1.515,0],
  [-1.365,0,-1.365,2.69],[1.515,0,1.515,2.69],
  [-1.365,2.69,1.515,2.69]
];
const kumanoBlocks=[
  [0,1.77,1.29,1.16,-.36,2.32],
  [0,1.1,.454,.18,.48,1.15],
  [-.955,.72,.402,.12,-.22,1.64],
  ...kumanoRails.map(([a,b,u,v])=>[(a+u)/2,(b+v)/2,Math.abs(u-a)+.094,Math.abs(v-b)+.094,-.2,.69])
];
// Rear edge visible from the return. Retaining wall 1119779132 and
// rail 1119273331. Keep the western end open beside the path.
const northBank={x:-83.87,z:-21.82,dx:16.21,dz:.19,depth:.72};
const bankFace=x=>northBank.z+northBank.dz*(x-northBank.x)/northBank.dx;
const bankLength=Math.hypot(northBank.dx,northBank.dz);
const bankYaw=-Math.atan2(northBank.dz,northBank.dx);
const bankPoint=(u,v)=>[northBank.x+u*Math.cos(bankYaw)+v*Math.sin(bankYaw),
  northBank.z-u*Math.sin(bankYaw)+v*Math.cos(bankYaw)];
// The north-west passage from Kumano-sha to Shinkomichi.
// https://fushimiinari-guide.com/kumanosha/ IMG_7142 and 7143.
// OSM 1119779132, 1133052435, 1133052433 and 297888106.
// No mapped centreline. Estimate intermediate widths between fixed
// ends. z, west/east edge, height above gravel, outgoing material.
const uraStreetZ=x=>-76.10+(x+83.20)*9.23/40.19;
const uraWay=[
  [-16.04,-86.82,-83.87,0,'court'],
  [-21.82,-86.82,-83.87,0,'court'],
  [-21.82,-86.82,-83.87,.115,'lip'],
  [-22.16,-86.82,-83.87,.115,'earth'],
  [-27.45,-87.21,-84.86,0,'earth'],
  [-59.28,-89.43,-87.08,0,'grit'],
  [-62.12,-89.57,-87.21,0,'asphalt'],
  [-64.13,-89.03,-87.31,0,'asphalt'],
  [-64.90,-89.03,-87.31,0,'earth'],
  [-64.90,-90.42,-87.31,0,'earth'],
  [-66.48,-93.64,-87.33,0,'earth'],
  [-66.48,-93.64,-83.93,0,'earth'],
  [-74.78,-93.64,-83.93,0,'sett'],
  [-74.78,-89.42,-87.44,0,'sett'],
  [-75.61,-89.97,-86.89,0,'sett'],
  [-76.50,-90.28,-86.58,0,'sett'],
  [uraStreetZ(-86.58),-90.28,-86.58,0,'sett'],
  [uraStreetZ(-90.03),-90.28,-90.03,0,'sett']
];
const uraSections=uraWay.slice(1).map(([b,u,v,h],i)=>{
  const [a,l,r,y,kind]=uraWay[i],left=Math.min(l,u),right=Math.max(r,v);
  const t=z=>Math.min(1,Math.max(0,(a-z)/(a-b)));
  return {a,b,l,r,u,v,y,h,kind,left,right,
    low:z=>l+(u-l)*t(z),high:z=>r+(v-r)*t(z),
    rise:z=>y+(h-y)*t(z)};
}).filter(q=>q.a>q.b);
// Localised screen sections. Leave the west corner of the existing
// granite bank and the pedestrian street clear. Values on opposite
// sides of the narrow way are paired to the same section endpoints.
const uraSides=[];
function uraSide(x,z,u,v,kind,height,depth){
  const length=Math.hypot(u-x,v-z),yaw=-Math.atan2(v-z,u-x);
  uraSides.push({x,z,u,v,kind,height,depth,length,yaw,
    cx:(x+u)/2,cz:(z+v)/2,count:Math.ceil(length/1.64)});
}
for(const q of uraSections){
  const {a,b,l,r,u,v,kind}=q;
  if(a>=-59.28){
    if(kind==='grit'){
      uraSide(l,a,u,b,'wire',1.23,.12);
      uraSide(r,a,v,b,'pickets',1.28,.17);
    }else{
      uraSide(l,a,u,b,'timber',2.06,.16);
      if(kind!=='court'){
        // Keep the face on our side of the westernmost mapped
        // construction corner at −86.12,−45.57.
        if(a===-27.45)uraSide(r-.15,a,v-.15,b,'plaster',2.12,.20);
        else if(kind!=='lip')uraSide(r,a-.40,v-.15,b,'stone',1.48,.24);
      }
    }
  }
}
// IMG_7143: the mesh stops at the parking strip. A transverse low
// rail returns west from 1133052433. Its open end faces the shop row.
// Only the adjacent eight metres. Do not invent a shutter or shop door.
uraSide(-89.03,-64.13,-97.04,-66.247,'pickets',1.26,.21);
uraSide(-87.21,-62.12,-87.31,-64.13,'pickets',1.28,.17);
// Kumano-sha exit, north-facing IMG_7143 (2021-03-14).
// The courses stop on either side of the crossing. Locations and sizes
// estimated from the sight line through the rails, not surveyed assets.
uraSide(-93.64,-74.78,-89.59,-74.78,'curb',.34,.33);
uraSide(-87.27,-74.78,-83.93,-74.78,'curb',.34,.33);
const uraPines=[[-86.67,-73.32,5.84],[-85.11,-71.32,6.63],[-84.41,-73.46,5.97]];
const uraBeacon=[-91.17,-73.93],uraPole=[-89.57,-65.18];
const uraCabinet=[-82.845,-21.58,.35,.295];
// Fit the slivers at the sides of each flight and the gravel behind
// its wider stone base. Both paths meet the same rear strip at -19.25.
function shelfApron({x,z,half},steps,[,d,w,t],l,r){
  const toe=z-steps[0][0],front=z-(d-t/2),rear=z-(d+t/2);
  return [[l,x-half,front,toe],[x+half,r,front,toe],
    [l,x-w/2,rear,front],[x+w/2,r,rear,front],[l,r,-19.25,rear]];
}
const reikonPads=[
  // Continuous gravel along the outward side of the shrine fences.
  // End at the retaining face. Leave the upper planted bank untouched.
  [northBank.x,northBank.x+northBank.dx,northBank.z,-19.25],
  // Westward gravel fan meets the Fujio cut. Stop short of the narrow
  // path to Urasando. The shrine itself gets no duplicate ground skin.
  [-83.87,-77.34,kumano.z+.1,-10.52],
  ...shelfApron(kumano,kumanoSteps,kumanoBlocks[0],-83.87,-77.34),
  // Shared gravel apron. Stop at the adjacent pad and omit the stone flight.
  [-77.34,-74.6,fujio.z+.09,-10.52],
  ...shelfApron(fujio,fujioSteps,fujioBase,-77.34,-74.6),
  [-74.6,-67.66,reikon.z-.28,shrineMouth.end],
  [-74.6,reikon.x-reikon.half,-19.25,reikon.z-.28],
  [reikon.x+reikon.half,-67.66,-19.25,reikon.z-.28]
]
// Local centre, dimensions, bottom and top. Include the open centre
// between the side fences and the two actual stone gate footings.
const reikonBlocks=[
  ...[-1,1].flatMap(k=>[
    [k*.655,0,.312,.312,-.36,.09],
    [k*.655,0,.18,.18,.09,2.26],
    [k*.754,2.035,.128,2.59,-.43,1.275],
    [k*.754,2.75,.118,1.16,1.7925,1.8775],
    [k*reikonRail,2.245,.084,1.40,.45,1.722],
    [k*.69,1.35,.314,.177,2.3515,2.4125],
    [k*.69,1.35,.207,.158,2.2845,2.3515],
    [k*.69,1.35,.128,.128,.45,2.56],
    [k*.60,2.79,.128,.128,1.20,3.14]
  ]),
  [0,3.385,1.684,.53,-.4,3.06],
  [0,3.676,1.696,.052,.44,2.98],
  [0,3.087,1.09,.066,1.235,2.725],
  [-1.275,1.01,.43,.11,-.35,1.59],
  [-3.045,-.65,.68,.68,-.36,.01]
]
const shrineLamps=[[-75.56,-5.12],[-68.73,-5.23]];
const shrineLip=j=>shrineMouth.toe-j*shrineMouth.run;
function shrineLevel(z,j){
  const {end,rise}=shrineMouth;
  return j<3?j*rise:3*rise*Math.max(0,Math.min(1,(z-end)/(shrineLip(3)-end)));
}
const cyclePads=[[-70.35,-68.31,10.48,19.85],[-75.05,-68.31,19.85,24.94],
  // Inscribed end bays and back edge of uncovered parking way 264074614.
  // Stop inside its slight skew, leaving the service lane untouched.
  [-76.84,-75.05,22.66,25.62],[-75.05,-72,24.94,25.44],
  [-72,-68.31,24.94,25.23],[-68.31,-66.2,22.18,25.10],
  [-66.2,-64.18,22.06,24.99]];
// OpenStreetMap contributors 1133052416, 1133052410 and 1133052420.
// Side entrance east of the bike gate. The mapped ascent has no rail.
// https://www.goriluckey.com/wp-content/uploads/DSC_0663-1.jpg
// Stepped granite cheeks, dressed treads and roughcast returns.
// Count, coursing and rise estimated.
const sideEntry={l:-63.17,r:-57.97,toe:10.65,end:14.84,n:9,run:.355};
// OSM contributors 626313864, 626313863 and 1158580995. Unmarked
// asphalt apron inferred within the lot, only across the stair mouth.
// https://www.goriluckey.com/wp-content/uploads/DSC_0668-1.jpg
// Meet the dark body of the 5 m service stroke, past the antialiased
// curb transition. One canvas sample at 2.5 px/m, same elevation datum.
const apronRuns=20;
const apronEdge=Array.from({length:6},(_,i)=>{
  const x=sideEntry.l+(sideEntry.r-sideEntry.l)*i/5;
  const edge=m=>28.41-m*(x+60.17)-(2.5-1/2.5)*Math.hypot(1,m);
  return [x,Math.min(edge(1.46/28.38),edge(4.41/4.4))];
});
function apronSpan(x){
  const {l,r}=sideEntry;
  const t=Math.max(0,Math.min(5,(x-l)*5/(r-l))),i=Math.min(4,Math.floor(t));
  return apronEdge[i][1]+(t-i)*(apronEdge[i+1][1]-apronEdge[i][1]);
}
const cheeks=[[-63.295,10.925,14.97,2.04],[-57.845,10.315,14.69,1.68]];
const cycleRails=[[-74.9,25.21,3.42,.084,.87],[-66.24,24.8,3.52,.084,.87]];
const parked=[[-74.33,23.46,0x963e39],[-73.43,23.48,0x4f7374],[-72.55,23.46,0x777369]];
const cycleSign=[-67.55,10.71,.24,.15,1.57];
// DSC_0663-1, DSC_0664-1 and IMG_7698_20210405. West rock edging,
// low eastern return past the sign. Estimates, not a species survey.
const cycleBeds=[
  [-72.09,10.76,2.78,.58,.62],
  [-66.46,10.56,1.7,.42,.46],
  [-64.605,10.45,2.01,.42,.46]
];
const cycleFixtures=[
  [-68.18,15.53,.25,8.68,2.73],
  [-70.49,16.1,.26,6.96,1.09],
  cycleSign,
  ...parked.map(([x,z])=>[x,z,.53,1.82,1.05]),...cycleRails,...cycleBeds
];
export function omoteHard(x,z,r=0){
  // Keep grass clumps seeded outside the swept kerb, including the
  // cantilever of their blades. The mapped shoulder tree is outside it.
  const pad=r+.64;
  if(x>=shrineMouth.l-pad&&x<=shrineMouth.r+pad&&
     z>=shrineMouth.end-pad&&z<=axisZ(x)-5.06+pad)return true;
  if(x>=-93.64-pad&&x<=-83.87+pad&&uraSections.some(q=>z>=q.b-pad&&z<=q.a+pad&&
     x>=q.low(z)-pad&&x<=q.high(z)+pad))return true;
  if(Math.abs(x-kumano.x)<=kumano.half+pad&&z>=kumano.z-2.35-pad&&z<=kumano.z+.1+pad)return true;
  if(Math.abs(x-fujio.x)<=fujio.half+pad&&z>=fujio.z-fujioBase[1]-fujioBase[3]/2-pad&&z<=fujio.z+.09+pad)return true;
  if(reikonPads.some(([l,u,a,b])=>x>=l-pad&&x<=u+pad&&z>=a-pad&&z<=b+pad)||
     Math.abs(x-reikon.x)<=reikon.half+pad&&z>=-19.25-pad&&z<=reikon.z+pad)return true;
  if(shrineLamps.some(([a,b])=>Math.abs(x-a)<.63+pad&&Math.abs(z-b)<.63+pad))return true;
  if(cyclePads.some(([l,u,a,b])=>x>=l-pad&&x<=u+pad&&z>=a-pad&&z<=b+pad))return true;
  if(x>=sideEntry.l-.25-pad&&x<=sideEntry.r+.25+pad&&
     z>=axisZ(x)+5.06-pad&&z<=apronSpan(x-pad)+pad)return true;
  return x>=-147.47-r&&x<=-30.44+r&&Math.abs(z-axisZ(x))<=5.06+r;
}
const ichi={x:-136.705,z:9.765,yaw:Math.atan2(.71,11.49)};
const lampPair=[[-143.08,4.92],[-142.84,14.46]];
const stops=[-3.74,-1.87,0,1.87,3.74].map(d=>[-147.12,9.74+d]);
const grove=[-139.65,-130.2,-121,-111.8,-102.6,-93.4,-84.2,-75].flatMap((x,i)=>
  [-1,1].map(k=>[x,axisZ(x)+k*3.95,i,k]));
// South wall 1133052410/420. Offset northern returns 1133052413/417.
// Breaks remain at the public branch paths, notably 626313859 and 1133052415.
const screens=[
  [-143.26,15.56,-70.54,11.222,2.04,true],
  [-68.12,11.079,-63.35,10.8,2.04,false],
  [-57.78,10.19,-36.01,9.06,1.68,false],
  [-97.81,.51,-74.77,-.23,1.68,false],
  [-67.46,-1.59,-48.71,-2.88,1.5,false],
  [-74.77,-.23,-74.85,-4.62,1.68,false],
  [-67.54,-4.74,-67.46,-1.59,1.5,false]
];
// Clear timber gate in the screen at OSM 11740378091.
// https://fushimiinari-guide.com/wp-content/uploads/IMG_7698_20210405.jpg
const cycle={x:-69.33,z:11.15,yaw:Math.atan2(.71,11.96)};
function cyclePost(k){
  return [cycle.x+k*1.114*Math.cos(cycle.yaw),cycle.z-k*1.114*Math.sin(cycle.yaw)];
}
function atIchi(u,v){
  const {x,z,yaw}=ichi,c=Math.cos(yaw),s=Math.sin(yaw);
  return [x+c*u+s*v,z-s*u+c*v];
}
function omoteRings(){
  const rings=[];
  function rect(x,z,w,d,yaw=0){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    rings.push([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
      [x+(a*w*c+b*d*s)/2,z+(b*d*c-a*w*s)/2]));
  }
  for(const k of [-1,1])rect(...atIchi(0,k*3.21),1.06,1.06,ichi.yaw);
  for(const [x,z,w,d] of cycleFixtures)rect(x,z,w,d);
  for(const [x,a,b] of cheeks)rect(x,(a+b)/2,.25,b-a);
  for(const k of [-1,1])rect(...cyclePost(k),.225,.258,cycle.yaw);
  for(const [x,z] of shrineLamps)rect(x,z,1.08,1.08);
  rect(...bankPoint(bankLength/2,-northBank.depth/2),bankLength,northBank.depth,bankYaw);
  rect(...uraCabinet);
  rect(...uraBeacon,.74,.74);
  rect(...uraPole,.41,.41);
  for(const [x,z] of uraPines)rect(x,z+.025,.32,.36);
  for(const f of uraSides)rect(f.cx,f.cz,f.length,f.depth,f.yaw);
  for(const [u,d,w,h] of kumanoBlocks)rect(kumano.x+u,kumano.z-d,w,h);
  for(const [u,d,w,h] of fujioFootprint)rect(fujio.x+u,fujio.z-d,w,h);
  for(const [u,d,w,h,y] of reikonBlocks)if(y<=1.235)rect(reikon.x+u,reikon.z-d,w,h);
  for(const [x,z] of lampPair)rect(x,z,.72,.72);
  for(const [x,z] of grove)rect(x,z,.24,.31);
  for(const [x,z] of stops)rect(x,z,.28,.28);
  for(const [x,z,u,v] of screens){
    const yaw=-Math.atan2(v-z,u-x),w=Math.hypot(u-x,v-z);
    rect((x+u)/2,(z+v)/2,w,.25,yaw);
    if(x===-57.78)rect((x+u)/2-.34*Math.sin(yaw),(z+v)/2-.34*Math.cos(yaw),w,.43,yaw);
  }
  return rings;
}

function nodeWest(west,root,positions,colors,{batch,block,quad,oval,lamp,tri},coarse){
  const scarlet=0xe4451e,shade=0xac301a,black=0x26252b,slate=0x514c48;
  const collect=name=>{
    const mesh=batch(name,positions.splice(0),colors.splice(0));
    west.add(mesh);return mesh;
  };
  // Build separate rounded, inward-raking piers. The way length is the
  // upper lintel span, not the clear distance between the column bases.
  function drum(x,z,y0,y1,r0,r1,tint,lean=0){
    const n=coarse?12:24;
    const pt=(i,r,y,k)=>[x+r*Math.cos(i*2*Math.PI/n),y,z+k+r*Math.sin(i*2*Math.PI/n)];
    for(let i=0;i<n;i++)
      quad(pt(i,r0,y0,0),pt(i,r1,y1,lean),pt(i+1,r1,y1,lean),pt(i+1,r0,y0,0),tint);
  }
  for(const k of [-1,1]){
    drum(0,k*3.21,-.45,1.29,.53,.514,black,-k*.06);
    drum(0,k*3.15,1.29,1.345,.515,.513,0x494449);
    drum(0,k*3.15,1.345,1.355,.513,.453,0x494449);
    drum(0,k*3.15,1.355,7.72,.453,.403,scarlet,-k*.31);
    drum(0,k*2.84,7.72,7.76,.404,.55,shade);
    drum(0,k*2.84,7.76,7.98,.55,.535,scarlet);
    for(const t of [-1,1])block(0,6.76,k*2.91+t*.535,.37,.115,.27,shade);
  }
  block(0,6.405,0,.314,.57,9.87,scarlet);
  block(0,7.312,0,.261,1.244,.675,scarlet);
  // Swept kasagi, stepped soffit and continuous charcoal cap.
  const bow=z=>.54*(z/5.75)**4;
  function beam(a,b,lo,hi,t,d,col){
    const p=(z,y,x)=>[x,y+bow(z),z];
    const l=p(a,lo,-t),r=p(a,lo,t),u=p(a,hi,-d),v=p(a,hi,d);
    const L=p(b,lo,-t),R=p(b,lo,t),U=p(b,hi,-d),V=p(b,hi,d);
    quad(l,L,U,u,col);quad(r,v,V,R,col);quad(l,r,R,L,col);quad(u,U,V,v,col);
  }
  for(const [w,h,H,t,d,color] of [[5.32,7.93,8.48,.37,.47,scarlet],[5.59,8.48,8.54,.486,.51,shade],[5.75,8.54,8.78,.524,.558,black]]){
    for(let j=-12;j<12;j++)beam(w*j/12,w*(j+1)/12,h,H,t,d,color);
    for(const k of [-1,1]){
      const l=h+bow(w),u=H+bow(w),z=k*w;
      quad([-t,l,z],[t,l,z],[d,u,z],[-d,u,z],color);
    }
  }
  const gate=collect('omote-ichi-no-torii');
  gate.rotation.y=ichi.yaw;
  for(const k of [-1,1]){
    // Weathered jambs at the bicycle gate. Keep the granite shoes.
    // https://fushimiinari-guide.com/wp-content/uploads/IMG_7698_20210405.jpg
    if(coarse)block(k*1.114,1.286,0,.204,2.268,.235,0x704f34);
    else for(let i=0;i<6;i++){
      const x=k*1.114+(i-2.5)*.034,foot=.44+.066*Math.sin(5*i+k);
      block(x,(foot+.152)/2,0,.034,foot-.152,.235,i%2?0x594d42:0x655447);
      block(x,(foot+2.42)/2,0,.034,2.42-foot,.235,
        [0x73583e,0x705139,0x7e6046,0x745339,0x785c41,0x6b503d][i]);
    }
    block(k*1.114,-.124,0,.225,.552,.258,0x655f58);
    block(0,2.323,k*.19,2.82,.16,.136,0x604330);
    const eave=(x,t,y)=>[x,2.75-.34*t+y,k*t*.655];
    quad(eave(-1.52,0,0),eave(-1.52,1,0),eave(1.52,1,0),eave(1.52,0,0),0x544d46);
    quad(eave(-1.52,1,0),eave(-1.52,1,-.093),eave(1.52,1,-.093),eave(1.52,1,0),slate);
    for(let j=-9;j<=9;j++){
      const x=j*.161;
      quad(eave(x-.029,0,.022),eave(x-.029,1,.022),eave(x+.029,1,.022),eave(x+.029,0,.022),0x76716c);
      block(x,2.345,k*.592,.055,.086,.095,0xe4d9c3);
      if(!coarse){
        const rim=(i,r,d)=>[x+r*Math.cos(i*Math.PI/5),2.385+r*Math.sin(i*Math.PI/5),k*d];
        for(let m=0;m<10;m++){
          quad(rim(m,.063,.654),rim(m+1,.063,.654),rim(m+1,.063,.679),rim(m,.063,.679),0x646468);
          quad(rim(m,.063,.679),rim(m+1,.063,.679),rim(m+1,.042,.679),rim(m,.042,.679),0x828282);
          tri(rim(m,.042,.679),rim(m+1,.042,.679),rim(m,0,.68),m%2?0x454446:0x555559);
        }
      }
    }
    for(const end of [-1,1]){
      const x=end*1.52;
      quad(eave(x,0,0),eave(x,1,0),eave(x,1,-.093),eave(x,0,-.093),slate);
    }
  }
  block(0,2.765,0,3.1,.107,.13,slate);
  const portal=collect('omote-cycle-gate');
  portal.rotation.y=cycle.yaw;
  // Working side of the gate. Tiled plaster return to the east and a
  // low iron guard on a cast kerb to the west. Preserve the open aisle.
  const recesses=[];
  function fixture(i){
    recesses.push({end:positions.length/3,spec:cycleFixtures[i]});
  }
  for(let j=0;j<8;j++){
    const z=11.19+1.085*(j+.5);
    block(-68.18,-.045,z,.25,.67,1.085,j%2?0x5a5752:0x625e55);
    block(-68.18,1.435,z,.212,2.29,1.085,j%2?0xe1ded2:0xe5e2d7);
    block(-68.18,2.62,z,.36,.08,1.085,0x595760);
    if(!coarse)for(let i=-1;i<=1;i++)
      block(-68.18,2.685,z+i*.362,.38,.054,.063,0x746f69);
  }
  fixture(0);
  block(-70.49,-.018,16.1,.26,.514,6.96,0xbab4a7);
  for(const y of [.33,1.05])block(-70.49,y,16.1,.06,.068,6.96,0x373638);
  for(let i=0;i<=40;i++){
    const w=i%10?.019:.056;
    block(-70.49,.624,12.65+i*.1725,w,.858,w,0x34343a);
  }
  fixture(1);
  const [signX,signZ,signW,signD,signH]=cycleSign;
  block(signX,(signH-.14)/2,signZ,signW,signH+.14,signD,0x363239);
  fixture(2);
  // Stationary city cycles. Solid envelopes include the basket and bars.
  // Paired annular tyres, bent tubes, an open mesh basket and a step-through.
  const metal=0xada99f,rubber=0x343136;
  for(const [index,[x,z,colour]] of parked.entries()){
    const tube=(u,y,v,h,r,t)=>{
      const a=[x-r,y,z+u],b=[x+r,y,z+u],c=[x+r,h,z+v],d=[x-r,h,z+v];
      quad(a,b,c,d,t);
      const len=Math.hypot(v-u,h-y),dy=(v-u)*r/len,dz=(h-y)*r/len;
      quad([x,y+dy,z+u+dz],[x,y-dy,z+u-dz],[x,h-dy,z+v-dz],[x,h+dy,z+v+dz],t);
    };
    for(const u of [-.55,.55]){
      const n=coarse?12:20;
      const point=(j,r,w)=>[x+w,.338+Math.sin(j*2*Math.PI/n)*r,z+u+Math.cos(j*2*Math.PI/n)*r];
      for(let j=0;j<n;j++){
        const a=j+1;
        for(const side of [-.021,.021])
          quad(point(j,.339,side),point(a,.339,side),point(a,.3,side),point(j,.3,side),rubber);
        quad(point(j,.339,-.021),point(j,.339,.021),point(a,.339,.021),point(a,.339,-.021),rubber);
        if(j%(coarse?3:2)===0)tube(u,.338,u+.301*Math.cos(j*2*Math.PI/n),.338+.301*Math.sin(j*2*Math.PI/n),.004,metal);
      }
    }
    for(const [u,y,v,h] of [[.55,.338,.08,.31],[.55,.338,.19,.76],[.08,.31,.19,.81],
      [.08,.31,-.42,.72],[.13,.54,-.43,.76],[-.55,.338,-.39,.96]])tube(u,y,v,h,.021,colour);
    block(x,.83,z+.19,.164,.065,.238,0x453630);
    block(x,.967,z-.39,.52,.035,.041,metal);
    tube(-.435,.71,-.638,.72,.018,metal);
    block(x,.726,z-.638,.34,.02,.308,metal);
    for(const y of [.81,.947]){
      for(const f of [-1,1]){
        block(x+.17*f,y,z-.638,.018,.015,.31,metal);
        block(x,y,z-.638+.154*f,.34,.015,.018,metal);
      }
    }
    for(const f of [-1,1])for(const g of [-1,1])
      block(x+.17*f,.834,z-.638+.154*g,.017,.228,.017,metal);
    fixture(index+3);
  }
  // Fixed lock rails, open pickets and capped terminals (P1050217).
  // The same extents drive both plans, refit and the walk collision.
  for(const [i,[x,z,w,d,h]] of cycleRails.entries()){
    const span=w-d,count=Math.round(span/.16);
    for(const side of [-1,1]){
      const u=x+side*span/2;
      block(u,.37,z,d,.922,d,0x302e31);
      block(u,h-.021,z,d,.042,d,0x494749);
    }
    for(const y of [.126,.802])block(x,y,z,span,.047,.046,0x363438);
    for(let j=1;j<count;j++)
      block(x-span/2+span*j/count,.464,z,.018,.64,.019,0x2f2e31);
    fixture(cycleFixtures.length-cycleBeds.length-cycleRails.length+i);
  }
  // Anchor soil, exposed stems and chipped kerbs in the same refittable
  // batch as the sign. Keep the clear sill, pit and stair landing free.
  for(const [i,[x,z,w,d,h]] of cycleBeds.entries()){
    const rock=i===0,n=Math.ceil(w/(rock ? .31:.42)),span=w/n;
    const front=z-d/2,lip=rock ? .18:.072;
    for(let j=0;j<n;j++){
      const a=x-w/2+j*span,u=a+span/2,m=(j+2*i)%4;
      block(u,-.079,z+lip/2,span-.001,.234,d-lip,[0x504538,0x544838,0x463e32,0x493e34][m]);
      if(rock){
        const t=[.246,.185,.222,.17][m],r=span/2;
        const p=[a,-.18,front],b=a+span,c=front+lip;
        const A=[u-r*.72,t*.81,front+.028],B=[u-r*.61,t,c-.012],
          C=[u+r*.84,t*.93,c-.025],D=[u+r*.64,t*.69,front+.006];
        quad(A,B,C,D,[0x797669,0x716b61,0x67655b,0x817c71][m]);
        quad(p,[a,-.18,c],B,A,0x544f46);
        quad([a,-.18,c],[b,-.18,c],C,B,0x625d51);
        quad([b,-.18,c],[b,-.18,front],D,C,0x504e48);
        quad([b,-.18,front],p,A,D,m%2?0x615e56:0x5b564c);
      }else block(u,-.068,front+lip/2,span-.004,.246,lip,m%2?0xb3aca0:0xa9a497);
      const v=z+lip/2,height=h-[0,.069,.027,.052][m];
      const greens=rock?[0x4b572a,0x5c632f,0x465529,0x646536]:
        [0x4d602e,0x636637,0x59612e,0x49562a];
      block(u,.134,v,.024,.218,.028,0x524335);
      oval(u,height*.57,v,span*.49,height*.39,(d-lip)*.46,greens[m]);
      if(!coarse){
        oval(u+span*.19,height*.78,v-.026,span*.29,height*.22,.108,greens[(m+1)%4]);
        oval(u-span*.18,height*.51,v-.083,span*.29,height*.23,.084,greens[(m+2)%4]);
      }
    }
    fixture(cycleFixtures.length-cycleBeds.length+i);
  }
  const yard=collect('omote-cycle-aisle'),rest=yard.geometry.attributes.position.array.slice();
  let marker;
  if(!coarse&&typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=128;canvas.height=512;
    const ctx=canvas.getContext('2d');
    if(ctx){
      ctx.fillStyle='#353137';ctx.fillRect(0,0,128,512);
      for(const y of [8,141]){
        ctx.fillStyle='#edece4';ctx.fillRect(6,y,116,114);
        ctx.lineWidth=4;ctx.strokeStyle='#302f32';
        for(const x of [31,96]){
          ctx.beginPath();ctx.arc(x,y+76,19,0,2*Math.PI);ctx.stroke();
        }
        ctx.beginPath();ctx.moveTo(31,y+76);ctx.lineTo(52,y+49);
        ctx.lineTo(85,y+49);ctx.lineTo(64,y+76);ctx.lineTo(31,y+76);
        ctx.moveTo(64,y+76);ctx.lineTo(46,y+36);ctx.lineTo(37,y+36);
        ctx.moveTo(96,y+76);ctx.lineTo(81,y+31);ctx.lineTo(95,y+31);ctx.stroke();
        if(y===141){ctx.fillStyle='#302f32';ctx.fillRect(30,y+36,47,11);ctx.fillRect(50,y+50,25,22)}
      }
      ctx.fillStyle=ctx.strokeStyle='#edece4';ctx.font='30px sans-serif';ctx.textAlign='center';
      ctx.fillText('Parking',64,329,120);ctx.lineWidth=13;
      ctx.beginPath();ctx.moveTo(14,420);ctx.lineTo(110,420);
      ctx.moveTo(69,379);ctx.lineTo(110,420);ctx.lineTo(69,461);ctx.stroke();
      const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
      const geo=new T.PlaneGeometry(signW-.016,.896);
      marker=new T.Mesh(geo,new T.MeshLambertMaterial({map:texture}));
      marker.rotation.y=Math.PI;west.add(marker);
      geo.addEventListener('dispose',()=>texture.dispose());
    }
  }
  const lights=lampPair.map(([x,z],i)=>{
    const light=lamp.clone();light.name='omote-lantern-'+i;
    light.position.set(x,0,z);west.add(light);return light;
  });
  // A single static colour batch. Anchor groups are transformed only on
  // terrain revisions, never on a per-frame camera update.
  const runs=[];
  function save(x,z){runs.push([positions.length/3,x,z]);}
  for(const [x,z] of stops){
    drum(x,z,-.28,.59,.14,.135,0xa6a29a);
    oval(x,.59,z,.135,.124,.135,0xbdb9b1);
    save(x,z);
  }
  for(const [x,z,i,k] of grove){
    const h=2.87+.27*Math.sin(i*3+k);
    drum(x,z,-.35,h,.115,.066,0x594437,k*.14);
    for(const j of [-1,1]){
      oval(x+j*.28,h-.44,z+k*.14,.063,.69,.068,0x49392f,-j*.5);
      oval(x+j*.61,h+.24,z+k*.38,1.05,1.05,.95,j===1?0x557436:0x456632);
    }
    oval(x,h+.93,z+k*.25,1.29,1.03,1.18,i%3?0x668341:0x517730);
    block(x,.018,z,.85,.036,.85,0x575249);
    save(x,z);
  }
  // Reuse the terrain anchors and the night-responsive paper material.
  const uraFirst=runs.length;
  for(const [x,z,h] of uraPines){
    drum(x,z,-.38,2.42,.16,.117,0x514233,.11);
    drum(x,z+.11,2.42,h,.117,.035,0x614935,-.24);
    for(let j=0;j<6;j++){
      const k=j%2?1:-1,a=.99-.085*j,b=2.86+(h-3.32)*j/6;
      const d=z+.11-(b-2.42)*.24/(h-2.42);
      oval(x+k*a/2,b,d,a*.63,.058,.062,0x554231,k*.4);
      oval(x+k*a,b+a*.25,d,.71-j*.038,.29,.59,
        [0x344723,0x415831,0x566338][j%3],k*.14);
      if(!coarse)oval(x+k*a*.87,b+a*.25+.21,d+.15,.46,.205,.38,0x667840);
    }
    oval(x,h,z-.13,.53,.36,.51,0x516931);
    save(x,z);
  }
  {
    const [x,z]=uraPole;
    drum(x,z,-.47,8.4,.205,.124,0x594637);
    for(const y of [1.34,3.46,5.44,6.85,7.99])
      drum(x,z,y,y+.067,.221-y*.009,.221-y*.009,0x37383a);
    block(x,7.94,z,1.88,.089,.124,0x625752);
    for(const k of [-1,1]){
      block(x+k*.27,6.14,z,.51,.08,.14,0x393838);
      block(x+k*.414,6.54,z,.394,.72,.39,0x747477);
      for(const y of [6.23,6.81])block(x+k*.414,y,z,.428,.034,.422,0x424348);
      for(const y of [8.08,8.19])drum(x+k*.77,z,y-.1,y,.085,.048,0xa89f91);
    }
    save(x,z);
  }
  const uraGlass=lamp.children[0].clone();
  {
    const [x,z]=uraBeacon;
    block(x,-.13,z,.74,.66,.74,0x807971);
    block(x,.405,z,.49,.41,.49,0xaaa499);
    block(x,1.53,z,.185,1.84,.185,scarlet);
    block(x,2.50,z,.79,.10,.79,shade);
    for(const k of [-1,1]){
      for(const j of [-1,1])
        block(x+k*.282,2.785,z+j*.282,.064,.47,.064,scarlet);
      block(x+k*.17,2.246,z,.18,.408,.135,scarlet);
      block(x,2.246,z+k*.17,.135,.408,.18,scarlet);
      block(x,2.99,z+k*.273,.50,.060,.042,black);
      block(x+k*.273,2.99,z,.042,.060,.50,black);
    }
    block(x,3.075,z,.83,.11,.84,scarlet);
    for(const k of [-1,1]){
      const pt=(r,y,t)=>[x+k*r,y,z+t*.55];
      for(const [a,b,u,v] of [[0,3.55,.33,3.264],[.33,3.264,.66,3.13]]){
        quad(pt(a,b,-1),pt(a,b,1),pt(u,v,1),pt(u,v,-1),0x393c3a);
        quad(pt(a,b-.065,-1),pt(a,b-.065,1),pt(u,v-.065,1),pt(u,v-.065,-1),shade);
        for(const t of [-1,1])
          quad(pt(a,b,t),pt(u,v,t),pt(u,v-.065,t),pt(a,b-.065,t),0x594b40);
      }
      quad(pt(.66,3.13,-1),pt(.66,3.13,1),pt(.66,3.065,1),pt(.66,3.065,-1),black);
      const d=z+k*.404;
      tri([x-.33,3.13,d],[x,3.49,d],[x+.33,3.13,d],shade);
    }
    block(x,3.56,z,.14,.104,1.15,black);
    uraGlass.scale.set(.525/.508,.41/.64,.525/.508);
    uraGlass.position.set(x,2.755,z);
    west.add(uraGlass);
    save(x,z);
  }
  const fittings=collect('omote-stone-and-planting');
  const original=fittings.geometry.attributes.position.array.slice();
  // The flight uses one batch. Shared row boundaries keep the toe
  // and the nine risers closed when the terrain is fitted again.
  const entryRows=[],entryFaces=[];
  {
    const {l,r,toe,end,n,run}=sideEntry;
    const mid=(l+r)/2;
    const surface=(a,b,z,v,j,tint)=>{
      quad([a,0,z],[a,0,v],[b,0,v],[b,0,z],tint);
      entryFaces.push(j,j,j,j,j,j);
    };
    for(let i=0;i<n;i++){
      const z=toe+i*run,v=i===n-1?end:toe+(i+1)*run;
      const j=i+1;
      entryRows.push([mid,z,v,r-l,j]);
      for(let k=0;k<5;k++){
        const a=l+(r-l)*k/5,b=l+(r-l)*(k+1)/5;
        quad([a,0,z],[a,0,z],[b,0,z],[b,0,z],(k+i)%2?0x8f8c86:0x96938f);
        entryFaces.push(i||-1,j,j,i||-1,j,i||-1);
        surface(a,b,z,z+.044,j,0xc8c3ba);
        surface(a,b,z+.044,v,j,[0xaaa8a2,0xb2afa7,0xaba9a5][(k+2*i)%3]);
      }
    }
    // Continue the same five landing facets without an internal skirt.
    // Nonnegative grid indices start above the last tread index.
    const grid=(i,j)=>n+1+j*6+i;
    const pt=(i,j)=>{
      const [x,z]=apronEdge[i];
      return [x,0,end+(z-end)*j/apronRuns];
    };
    for(let j=0;j<apronRuns;j++){
      for(let i=0;i<5;i++){
        const k=grid(i,j);
        quad(pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j),0x5b6271);
        entryFaces.push(k,k+6,k+7,k,k+7,k+1);
      }
      for(const i of [0,5]){
        const k=grid(i,j);
        quad(pt(i,j),pt(i,j+1),pt(i,j+1),pt(i,j),0x666562);
        entryFaces.push(-2,-2,k+6,-2,k+6,k);
      }
    }
    // Close the short exposed returns beyond the staggered wall ends.
    for(const [x,z,j] of [[l,10.925,1],[r,14.69,n]]){
      const a=j===1?toe:z,b=j===1?z:end;
      quad([x,0,a],[x,0,b],[x,0,b],[x,0,a],0x95928e);
      entryFaces.push(-1,-1,j,-1,j,j);
    }
  }
  const flight=collect('omote-side-steps');
  const sides=[];
  for(const [x,a,b,h] of cheeks){
    for(let i=0;i<5;i++){
      const z=a+(b-a)*i/5,v=a+(b-a)*(i+1)/5;
      const top=h+.08+i*.245;
      const skirt=.56+i*.26;
      block(x,(skirt-.64)/2,(z+v)/2,.25,skirt+.64,v-z,i%2?0x99948e:0x918d85);
      block(x,(skirt+top)/2,(z+v)/2,.198,top-skirt,v-z,0xe2e0d8);
      block(x,top+.035,(z+v)/2,.28,.07,v-z,0x696664);
      if(!coarse)for(let k=0;k<4;k++)
        block(x,top+.087,z+(v-z)*(k+.5)/4,.296,.034,.05,0x545457);
      sides.push([x,z,v,top+.104]);
    }
  }
  const returns=collect('omote-side-cheeks');
  const sideY=Array.from({length:returns.geometry.attributes.position.count},
    (_,i)=>returns.geometry.attributes.position.getY(i));
  // Stone lanterns 10236494264 and 10236505915. One moulded base,
  // weathered shaft, open light chamber and swept stone cap per side.
  const courtLights=shrineLamps.map(([x,z])=>{
    block(0,-.18,0,1.08,.62,1.08,0x817e76);
    block(0,.205,0,.91,.15,.91,0xb2aaa0);
    drum(0,0,.28,.47,.46,.26,0x918a81);
    drum(0,0,.47,1.08,.19,.165,0x9e988f);
    drum(0,0,1.08,1.24,.24,.43,0x827c72);
    block(0,1.295,0,.78,.11,.78,0xada69b);
    for(const a of [-.235,.235])for(const b of [-.235,.235])
      block(a,1.55,b,.098,.4,.098,0x88847c);
    block(0,1.55,0,.32,.335,.32,0x47433a);
    drum(0,0,1.75,1.81,.61,.61,0x716d65);
    drum(0,0,1.81,1.92,.61,.32,0x969085);
    drum(0,0,1.92,2.06,.32,.13,0x99938a);
    oval(0,2.15,0,.12,.145,.12,0xb5afa1);
    const mesh=collect('omote-stone-lantern');
    mesh.position.set(x,0,z);
    return mesh;
  });
  // One static batch. Local -Z leads through the stone torii into
  // the covered bay. No additional entrance through the blind.
  const reikonBay=(()=>{
    const granite=0xb6afa2,ash=0x827c72,cedar=0x81543a,beam=0x573726,
      bronze=0xb79752,roof=0x493932,trim=0x372a26;
    const at=(x,y,d,w,h,t,color)=>block(x,y,-d,w,h,t,color);
    const slope=(a,b,y,v,d,e,t,color)=>{
      const p=(x,h,z)=>[x,h,-z];
      const A=p(a,y,d),B=p(b,v,d),C=p(b,v,e),D=p(a,y,e);
      const down=([x,h,z])=>[x,h-t,z];
      quad(A,B,C,D,color);quad(down(A),down(D),down(C),down(B),beam);
      quad(A,down(A),down(B),B,trim);quad(D,C,down(C),down(D),beam);
      quad(A,D,down(D),down(A),color);quad(B,down(B),down(C),C,color);
    };
    // The stone crossbar leaves 1.96 m above the gate centre.
    for(const k of [-1,1]){
      const x=k*.655;
      at(x,-.135,0,.312,.45,.312,ash);
      drum(x,0,.09,2.26,.092,.078,granite);
      at(x,2.25,0,.209,.065,.208,ash);
      at(k*.69,1.505,1.35,.128,2.11,.128,cedar);
      at(k*.60,2.17,2.79,.128,1.94,.128,beam);
      at(k*.754,.08,2.035,.128,1.02,2.59,ash);
      for(let j=0;j<15;j++){
        const d=.78+j*.18;
        at(k*.754,.92,d,.084,.71,.099,j%2?0x69574a:0x776658);
      }
      at(k*.754,.99,2.035,.114,.082,2.59,beam);
      at(k*.754,1.835,2.75,.118,.085,1.16,cedar);
      for(let j=0;j<5;j++){
        const d=1.60+j*.20;
        at(k*.754,1.03+j*.13,d,.09,.55,.079,beam);
        at(k*.754,1.31+j*.13,d,.128,.077,.206,cedar);
      }
      at(k*.68,2.55,1.94,.155,.145,1.65,beam);
      at(k*.68,2.719,1.35,.195,.21,.21,cedar);
      at(k*.68,2.45,1.35,.24,.105,.245,bronze);
    }
    at(0,2.02,0,1.58,.12,.14,granite);
    at(0,2.1775,0,.115,.195,.12,ash);
    // Round granite kasagi with end grain and paired dark keys.
    const arc=(x,i)=>[x,2.368+.093*Math.cos(i*Math.PI/8),.093*Math.sin(i*Math.PI/8)];
    for(let i=0;i<16;i++){
      quad(arc(-1.035,i),arc(1.035,i),arc(1.035,i+1),arc(-1.035,i+1),granite);
      for(const x of [-1.035,1.035])tri([x,2.368,0],arc(x,i),arc(x,i+1),0xa69e90);
    }
    for(const k of [-1,1])at(k*.061,2.02,-.086,.024,.072,.044,trim);
    for(const [a,b,h] of reikonTreads){
      const stone=h<=.45;
      const bottom=stone?-.39:h-.15;
      at(0,(bottom+h-.044)/2,(a+b)/2,2*reikon.half,h-.044-bottom,b-a,stone?ash:beam);
      at(0,h-.022,(a+b)/2,2*reikon.half,.044,b-a,stone?granite:cedar);
    }
    at(0,.03,2.345,1.38,.84,1.55,trim);
    for(const k of [-1,1]){
      for(const d of [2.46,2.91])at(k*reikonRail,.75,d,.092,.60,.092,beam);
      // A pair of cedar stringers, rising with the timber nosings.
      const x=k*.647;
      const a=(u,y)=>[x+u,.45+y,-1.57],b=(u,y)=>[x+u,1.05+y,-2.37];
      for(const u of [-.04,.04])quad(a(u,0),b(u,0),b(u,.15),a(u,.15),cedar);
      for(const y of [0,.15])quad(a(-.04,y),a(.04,y),b(.04,y),b(-.04,y),beam);
    }
    at(0,1.33,3.385,1.64,3.46,.53,beam);
    at(0,3.08,3.06,1.97,.12,1.26,cedar);
    for(let j=0;j<10;j++){
      const y=.71+j*.222,tone=j%2?0x764933:0x805139;
      at(0,y,3.661,1.53,.211,.022,tone);
      for(const k of [-1,1])at(k*.831,y,3.385,.022,.211,.53,tone);
    }
    for(const k of [-1,1]){
      at(k*.791,1.71,3.63,.113,2.54,.113,beam);
      for(const y of [1.203,2.738]){
        at(k*.848,y,3.385,.046,.098,.634,cedar);
        oval(k*.875,y,-3.632,.017,.033,.033,bronze);
        oval(k*.791,y,-3.715,.033,.033,.017,bronze);
      }
      if(!coarse)for(let j=0;j<16;j++)
        at(k*1.038,2.989,2.49+j*.092,.294,.062,.038,beam);
    }
    for(const y of [1.203,2.738])at(0,y,3.683,1.696,.098,.038,cedar);
    // Paired stair returns, fitted inside the original flanking posts.
    // Heights and rail spacing are photo estimates. No central barrier.
    for(const k of [-1,1]){
      const x=k*reikonRail;
      at(x,.894,1.587,.084,.888,.084,beam);
      drum(x,-1.587,1.338,1.402,.042,.039,bronze);
      drum(x,-1.587,1.402,1.422,.041,.028,0xe2b351);
      oval(x,1.45,-1.587,.036,.038,.036,bronze);
      for(const d of [2.37,2.903])at(x,1.455,d,.075,.51,.075,beam);
      for(const h of [1.472,1.722]){
        const end=h-.54;
        const pt=(u,d,y)=>[x+u,y,-d];
        const edge=(u,v)=>{
          const a=pt(u,1.615,end),b=pt(u,2.37,h);
          const c=pt(v,2.37,h-.052),e=pt(v,1.615,end-.052);
          quad(a,b,c,e,beam);
        };
        for(const u of [-.029,.029])edge(u,u);
        for(const dy of [0,-.052])quad(pt(-.029,1.615,end+dy),pt(.029,1.615,end+dy),
          pt(.029,2.37,h+dy),pt(-.029,2.37,h+dy),dy?beam:cedar);
        at(x,h-.026,2.654,.058,.052,.568,cedar);
      }
      // Mortised crossheads and bronze stud on the underside.
      at(k*.69,2.382,1.35,.314,.061,.177,beam);
      at(k*.69,2.318,1.35,.207,.067,.158,cedar);
      oval(k*.69,2.45,-1.22,.034,.034,.014,0xe1b856);
    }
    for(let j=0;j<5;j++){
      const d=1.57+j*.2,h=.60+j*.15;
      at(0,h-.022,d-.006,2*(reikonRail-.043),.044,.012,j%2?0x986947:0x90603f);
    }
    // Indigo border, bamboo blind, paired cords and tassels.
    at(0,1.98,3.101,1.09,1.49,.038,0x243354);
    for(const k of [-1,1]){
      at(k*.259,1.91,3.073,.483,1.28,.018,0xe3ab4c);
      if(!coarse)for(let j=0;j<23;j++)at(k*.259,1.31+j*.054,3.059,.478,.007,.009,0xb67e3b);
      at(k*.266,2.48,3.041,.016,.34,.016,0xa32328);
      for(const [y,h,tone] of [[2.31,.07,0xf5debf],[2.25,.05,0xbe2b22],[2.16,.13,0x281e26]])
        drum(k*.266,-3.04,y-h/2,y+h/2,.047,.036,tone);
    }
    if(!coarse)for(const k of [-1,1]){
      for(let j=1;j<6;j++)at(k*(.0175+j*.0805),1.91,3.052,.004,1.277,.004,0x976334);
      for(let i=0;i<4;i++)for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        oval(k*(.126+.18*i*.65)+.035*Math.cos(a),2.635+.035*Math.sin(a),
          -3.079,.013,.013,.006,0x152441);
      }
    }
    at(0,2.84,3.06,.24,.28,.068,0xc99453);
    // Gabled rear and low forward canopy, layered eaves and ridge finials.
    for(const k of [-1,1]){
      tri([0,4.03,-3.66],[k*.98,3.05,-3.66],[0,3.05,-3.66],cedar);
      tri([0,4.03,-2.46],[k*.98,3.05,-2.46],[0,3.05,-2.46],beam);
      for(let j=0;j<5;j++){
        const y=t=>4.23-1.36*t+.32*t*t;
        slope(k*j*.236,k*(j+1)*.236,y(j/5),y((j+1)/5),2.24,3.97,.162,roof);
      }
      for(const d of [2.29,3.89])
        slope(-k*.16,k*.49,4.03,4.73,d,d+.07,.075,bronze);
    }
    at(0,4.247,3.105,.14,.104,1.83,trim);
    for(const d of [2.69,3.12,3.55])at(0,4.34,d,.61,.09,.095,bronze);
    for(let j=0;j<7;j++){
      const d=.68+.24*j,h=t=>2.777+.057*t+.006*t*t;
      const y=h(j),v=h(j+1);
      const pt=(k,t,l)=>[k*1.16,l,t];
      const A=pt(-1,-d,y),B=pt(1,-d,y),C=pt(1,-d-.24,v),D=pt(-1,-d-.24,v);
      const low=([x,l,z])=>[x,l-.145,z];
      quad(A,B,C,D,j%2?0x554239:roof);quad(low(A),low(D),low(C),low(B),cedar);
      for(const [u,w] of [[A,D],[B,C]])quad(u,w,low(w),low(u),trim);
      if(!j)quad(A,B,low(B),low(A),beam);
    }
    for(let j=-6;j<=6;j++)at(j*.17,2.614,.78,.06,.064,.32,beam);
    // History board and the east stone lantern of the adjoining rail.
    at(-1.275,.46,1.01,.052,1.58,.061,cedar);
    at(-1.275,1.29,1.01,.43,.53,.09,0xe0cfac);
    for(const k of [-1,1])slope(-1.275,-1.275+k*.265,1.64,1.55,.93,1.09,.055,cedar);
    // IMG_5728. Stepped square footing, waisted stone shaft, open
    // firebox and a pyramidal cap on the return to Fujio.
    at(-3.045,-.175,-.65,.68,.37,.68,ash);
    at(-3.045,.08,-.65,.549,.14,.549,granite);
    drum(-3.045,.65,.15,.76,.194,.105,granite);
    at(-3.045,.81,-.65,.49,.1,.49,ash);
    for(const k of [-1,1])for(const j of [-1,1])
      at(-3.045+k*.158,1,-.65+j*.158,.063,.28,.063,granite);
    at(-3.045,1.157,-.65,.63,.034,.63,ash);
    for(const k of [-1,1]){
      const a=k*.315,b=k*.082;
      quad([-3.36,1.174,.65+a],[-2.73,1.174,.65+a],
        [-2.963,1.32,.65+b],[-3.127,1.32,.65+b],ash);
      quad([-3.045+a,1.174,.335],[-3.045+a,1.174,.965],
        [-3.045+b,1.32,.732],[-3.045+b,1.32,.568],0x938b81);
    }
    at(-3.045,1.33,-.65,.18,.02,.18,granite);
    oval(-3.045,1.37,.65,.08,.096,.08,granite);
    return collect('omote-reikonsha');
  })();
  function shelfRails(runs,put,red,black){
    // The front ends stand apart at the actual opening. Use an open
    // picket interval, black shoes and caps, and two thin rails.
    const corners=new Set();
    for(const [a,b,u,v] of runs){
      const dx=u-a,dz=v-b,n=Math.ceil(Math.hypot(dx,dz)/.21);
      for(const [y,h,tone] of [[.04,.09,black],[.22,.064,red],[.48,.064,red]])
        put((a+u)/2,y,(b+v)/2,Math.abs(dx)||.06,h,Math.abs(dz)||.06,tone);
      for(let j=0;j<=n;j++){
        const x=a+dx*j/n,d=b+dz*j/n;
        const key=Math.round(x*1000)+':'+Math.round(d*1000);
        if(corners.has(key))continue;
        corners.add(key);
        const w=(j===0||j===n) ? .094 : .066;
        put(x,.237,d,w,.754,w,red);
        put(x,.64,d,w,.052,w,black);
        const e=w/2;
        for(const k of [-1,1]){
          tri([x-e,.666,-d+k*e],[x+e,.666,-d+k*e],[x,.69,-d],black);
          tri([x+k*e,.666,-d-e],[x+k*e,.666,-d+e],[x,.69,-d],black);
        }
      }
    }
  }
  const fujioBay=(()=>{
    const red=0xd44324,post=0xac3320,black=0x302425,stone=0xb2a397;
    const plaster=0xffe4d6,brass=0xc99346,lead=0x575354;
    const put=(x,y,d,w,h,t,tone)=>block(x,y,-d,w,h,t,tone);
    shelfRails(fujioRails,put,red,black)
    for(const [a,b,h] of fujioSteps){
      put(0,(h-.344)/2,(a+b)/2,1.13,h+.256,b-a,0x968678);
      put(0,h-.022,(a+b)/2,1.13,.044,b-a,stone);
    }
    put(0,.028,1.74,1.36,.776,1.18,0x99867a);
    put(0,.468,1.74,1.23,.104,1.10,stone);
    put(0,.56,1.74,1.12,.08,1.02,black);
    put(0,.91,1.74,1.02,.62,.94,plaster);
    put(0,1.73,1.94,1.02,1.02,.54,plaster);
    put(0,1.26,1.72,1.13,.08,1.04,red);
    put(0,2.21,1.73,1.36,.1,1.19,red);
    put(0,2.318,1.69,1.88,.116,1.94,post);
    for(const k of [-1,1]){
      for(const d of [1.27,1.68,2.21]){
        put(k*.509,1.39,d,.074,1.66,.074,post);
        for(const y of [1.26,2.21])put(k*.553,y,d,.038,.043,.049,brass);
      }
      for(const y of [1.26,2.21])put(k*.51,y,1.74,.084,.078,1.055,red);
      put(k*.507,1.26,1.188,.051,.051,.032,brass);
      put(k*.52,2.38,1.63,.095,.067,1.82,red);
    }
    // Pale timber offering box, exposed fixings, woven blinds and two
    // hanging cords. The brass bell has no remote interaction or audio.
    put(0,.80,1.12,.105,.75,.13,black);
    put(0,.89,1.065,.46,.54,.17,0xaa9075);
    for(const k of [-1,1])for(let j=0;j<5;j++)
      put(k*.209,.67+j*.11,.975,.014,.014,.014,black);
    put(0,1.685,1.66,.95,.77,.03,0x323451);
    for(const k of [-1,1]){
      put(k*.224,1.596,1.636,.405,.54,.016,0xdca548);
      if(!coarse)for(let j=0;j<14;j++)put(k*.224,1.351+j*.037,1.624,.398,.005,.007,0xb57934);
      put(k*.197,1.85,1.601,.012,.31,.014,0x922634);
      for(const [y,h,t] of [[1.701,.05,plaster],[1.658,.036,red],[1.59,.1,black]])
        drum(k*.197,-1.60,y-h/2,y+h/2,.035,.027,t);
    }
    put(0,2.074,1.22,.022,.18,.021,black);
    oval(0,1.916,-1.22,.094,.103,.094,brass);
    drum(0,-1.22,1.918,1.94,.104,.104,0xe1ac56);
    for(const [y,h] of [[1.26,.074],[2.21,.085]]){
      put(0,y,2.253,1.128,h,.079,post);
      for(const k of [-1,1]){
        oval(k*.509,y,-2.295,.033,.032,.013,brass);
        if(!coarse)oval(k*.509,y,-2.307,.014,.014,.007,0x965432);
      }
    }
    for(let j=-5;j<=5;j++){
      put(j*.177,2.332,2.644,.046,.059,.169,red);
      put(j*.177,2.332,2.734,.046,.059,.011,brass);
    }
    // Broad, shallow front sweep, shorter rear pitch, tiled crest.
    for(let i=1;i<fujioCurve.length;i++){
      const [a,h]=fujioCurve[i-1],[b,v]=fujioCurve[i];
      const pt=(k,d,y)=>[k*1.08,y,-d];
      const A=pt(-1,a,h),B=pt(1,a,h),C=pt(1,b,v),D=pt(-1,b,v);
      const low=([x,y,z])=>[x,y-.102,z];
      quad(A,B,C,D,i%2?0x493831:0x503d32);
      quad(low(A),low(D),low(C),low(B),0x773d2d);
      for(const [p,q] of [[A,D],[B,C]])quad(p,q,low(q),low(p),black);
      if(i===1)quad(A,B,low(B),low(A),black);
      if(i===fujioCurve.length-1)quad(D,C,low(C),low(D),black);
      for(const k of [-1,1])quad([k*.51,2.37,-a],[k*.51,2.37,-b],
        [k*.51,v-.102,-b],[k*.51,h-.102,-a],plaster);
    }
    for(let j=-4;j<=4;j++)put(.204*j,2.34,.705,.037,.041,.047,brass);
    put(0,3.132,1.93,2.2,.17,.20,lead);
    if(!coarse)for(let j=-10;j<=10;j++)
      oval(j*.099,3.15,-2.036,.04,.04,.013,0x777478);
    put(0,3.232,1.93,2.24,.054,.226,0x787172);
    if(!coarse)for(let j=-10;j<=10;j++)oval(j*.099,3.15,-1.823,.04,.04,.013,0xa39a91);
    for(const k of [-1,1])oval(k*1.089,3.153,-1.93,.064,.148,.147,lead);
    // Western lantern completes the pair with the one at the eastern edge.
    const lampX=-1.315;
    put(lampX,-.105,-1.1,.68,.51,.68,0x827c72);
    drum(lampX,1.1,.15,.76,.194,.105,stone);
    put(lampX,.81,-1.1,.49,.1,.49,0x827c72);
    put(lampX,1,-1.1,.33,.28,.33,black);
    for(const k of [-1,1])for(const j of [-1,1])put(lampX+k*.158,1,-1.1+j*.158,.063,.28,.063,stone);
    drum(lampX,1.1,1.14,1.32,.415,.09,0x827c72);
    oval(lampX,1.37,1.1,.08,.096,.08,stone);
    put(-1.035,.42,.61,.059,1.23,.064,0x73513c);
    put(-1.035,1.278,.61,.39,.52,.085,0xe2cea8);
    for(const k of [-1,1]){
      const x=-1.035,u=x+k*.24;
      quad([x,1.64,-.52],[u,1.535,-.52],[u,1.535,-.7],[x,1.64,-.7],0x91775e);
    }
    return collect('omote-fujiosha');
  })();
  // Kumano presents the gable to the walk. Its ridge runs across
  // Fujio's, with a distinct shallow swept canopy above the bell.
  const kasuga=[[0,3.31],[.22,3.04],[.44,2.82],[.66,2.66],[.86,2.57],[1.07,2.53]];
  const bellRoof=d=>2.40+.30*(d-.56)*(d-.56);
  const kumanoBay=(()=>{
    const red=0xcf4021,oxide=0xa72e19,black=0x302426,brass=0xdba54f,
      chalk=0xf5ddd4,bark=0x514534,blue=0x33395b;
    const put=(x,y,d,w,h,t,tone)=>block(x,y,-d,w,h,t,tone);
    shelfRails(kumanoRails,put,red,black);
    for(const [a,b,h] of kumanoSteps){
      put(0,(h-.341)/2,(a+b)/2,1.13,h+.259,b-a,0x9a8c80);
      put(0,h-.0205,(a+b)/2,1.13,.041,b-a,0xbeb4a9);
    }
    put(0,.015,1.77,1.29,.75,1.16,0xa39687);
    put(0,.433,1.77,1.18,.086,1.07,0xc8baab);
    put(0,.518,1.77,1.13,.084,1.03,black);
    put(0,.87,1.78,1.02,.62,.96,chalk);
    put(0,1.217,1.75,1.14,.074,1.07,red);
    put(0,1.783,1.953,1.02,1.058,.615,chalk);
    for(const k of [-1,1]){
      for(const d of [1.31,1.65,2.26]){
        put(k*.508,1.44,d,.083,1.76,.083,red);
        for(const y of [1.218,2.177])put(k*.558,y,d,.025,.048,.052,brass);
      }
      put(k*.513,2.177,1.79,.09,.086,1.104,oxide);
      put(k*.51,1.217,1.207,.051,.051,.02,brass);
      put(k*.505,2.256,1.493,.129,.084,.546,oxide);
    }
    put(0,2.177,2.263,1.09,.086,.076,red);
    put(0,1.217,2.304,1.13,.074,.057,oxide);
    for(const k of [-1,1]){
      for(const [y,d] of [[1.217,2.337],[2.177,2.306]])
        oval(k*.508,y,-d,.031,.032,.012,brass);
      put(k*.563,2.34,2.08,.16,.048,1.18,oxide);
      for(let j=0;j<9;j++){
        const d=1.54+j*.133;
        put(k*.829,2.394,d,.449,.06,.049,red);
        put(k*1.059,2.394,d,.011,.06,.049,brass);
      }
    }
    put(0,2.177,1.638,1.094,.086,.082,red);
    put(0,2.269,1.268,1.58,.092,.14,red);
    // Open rim on the timber offering box, scroll cloth, split blind,
    // tassels, brass bell and the blue offering vessel on the shelf.
    put(0,.81,1.1,.454,.054,.18,black);
    for(const k of [-1,1]){
      put(k*.213,.996,1.1,.028,.318,.18,0x87715c);
      put(0,.996,1.1+k*.078,.398,.318,.024,0xad9782);
    }
    put(0,.581,1.15,.11,.41,.077,black);
    put(0,1.692,1.634,.932,.876,.024,blue);
    for(const k of [-1,1]){
      put(k*.222,1.594,1.612,.394,.592,.018,0xe3b354);
      if(!coarse)for(let j=0;j<21;j++)
        put(k*.222,1.317+.028*j,1.60,.39,.004,.007,0xac763e);
      put(k*.209,1.923,1.58,.012,.344,.014,oxide);
      for(const [y,t,h] of [[1.745,chalk,.046],[1.709,red,.026],[1.642,black,.108]])
        drum(k*.209,-1.58,y-h/2,y+h/2,.034,.026,t);
      if(!coarse)for(let j=0;j<8;j++)
        oval(k*.333+.048*Math.cos(j*Math.PI/4),2+.048*Math.sin(j*Math.PI/4),-1.617,.017,.018,.006,0x171b36);
    }
    put(0,1.267,1.44,.27,.026,.196,0xdfb671);
    drum(0,-1.44,1.28,1.402,.041,.04,0x293b90);
    put(0,1.409,1.44,.08,.014,.08,chalk);
    put(0,2.145,1.218,.018,.165,.022,black);
    oval(0,1.962,-1.218,.101,.114,.101,brass);
    drum(0,-1.218,1.961,1.982,.109,.109,0xffc35c);
    // Bark roof with moss-darkened courses, vermilion soffit and
    // a raised ceramic ridge. Front and rear end panels fill the gable.
    const skin=(A,B,C,D,tone)=>{
      const low=([x,y,z])=>[x,y-.106,z];
      quad(A,B,C,D,tone);quad(low(A),low(D),low(C),low(B),oxide);
      for(const [u,v] of [[A,B],[B,C],[C,D],[D,A]])quad(u,v,low(v),low(u),black);
    };
    for(let i=1;i<kasuga.length;i++){
      const [a,h]=kasuga[i-1],[b,y]=kasuga[i];
      for(const k of [-1,1]){
        skin([k*a,h,-1.45],[k*b,y,-1.45],[k*b,y,-2.71],[k*a,h,-2.71],
          [bark,0x514634,0x41432a,0x46442d,0x54482e,0x473d32][i]);
        for(const d of [1.65,2.26]){
          const x=k*Math.min(a,.51),u=k*Math.min(b,.51);
          if(x!==u)quad([x,2.31,-d],[u,2.31,-d],[u,y-.105,-d],[x,h-.105,-d],chalk);
        }
      }
    }
    put(0,3.342,2.08,.198,.159,1.38,0x565355);
    put(0,3.439,2.08,.232,.043,1.42,0x797476);
    for(const k of [-1,1]){
      oval(0,3.338, -2.08+k*.69,.131,.151,.069,0x4c4a4c);
      if(!coarse)for(let i=0;i<16;i++)
        put(k*.104,3.34+.021*Math.sin(i*Math.PI/2),1.478+i*.08,.018,.038,.081,0x908980);
    }
    for(let i=0;i<5;i++){
      const a=.56+i*.18,b=a+.18;
      skin([-1.04,bellRoof(a),-a],[1.04,bellRoof(a),-a],
           [1.04,bellRoof(b),-b],[-1.04,bellRoof(b),-b],bark);
    }
    for(let j=-6;j<=6;j++){
      put(j*.146,2.271,.93,.041,.052,.704,red);
      put(j*.146,2.271,.571,.041,.052,.014,brass);
    }
    // Wooden history board. No invented inscription.
    put(-.955,.401,.72,.055,1.19,.077,0x755439);
    put(-.955,1.26,.72,.402,.55,.086,0xe5cfa7);
    for(const k of [-1,1]){
      const u=-.955+k*.247;
      quad([-.955,1.639,-.63],[u,1.532,-.63],[u,1.532,-.81],[-.955,1.639,-.81],0xa78760);
    }
    return collect('omote-kumanosha');
  })();
  // Course the exposed granite face with staggered joints. The rail sits
  // on the coping, independent of the walk below. Refit in bank metres.
  const bankCount=18,course=bankLength/bankCount;
  const backing=(()=>{
    const t=northBank.depth;
    block(bankLength/2,.42,-t/2-.028,bankLength,1.86,t-.056,0x696158);
    for(let j=0;j<4;j++){
      const half=j%2 ? .5 : 0;
      for(let i=0;i<bankCount+(half?1:0);i++){
        const left=Math.max(0,i-half)*course,right=Math.min(bankCount,i+1-half)*course;
        block((left+right)/2,.125+j*.35,-.031,right-left-.009,.342,.056,
          [0x90867a,0x968e80,0x817972,0x8b8174][(i+3*j)%4]);
      }
    }
    for(let i=0;i<bankCount;i++)
      block((i+.5)*course,1.425,-t/2,course-.006,.15,t,0xb9af9b);
    block(bankLength/2,1.548,-.405,bankLength,.096,.18,0x37302e);
    for(const h of [1.755,2.115])block(bankLength/2,h,-.454,bankLength,.077,.071,0xcf4a30);
    for(let i=0;i<bankCount*3;i++){
      const x=(i+.5)*course/3;
      block(x,1.948,-.361,.112,.704,.114,i%3?0xda492f:0xbc3c26);
      block(x,2.348,-.361,.114,.096,.116,0x362e2b);
    }
    const mesh=collect('omote-north-bank');
    mesh.position.set(northBank.x,0,northBank.z);mesh.rotation.y=bankYaw;
    return {mesh,rest:mesh.geometry.attributes.position.array.slice()};
  })();
  // One shared vertex-colour batch, conformed by panel at each
  // terrain revision. Local +Z is transverse to the wall.
  const uraRows=[];
  for(const f of uraSides){
    const {length,count,height,depth,kind}=f,w=length/count;
    for(let j=0;j<count;j++){
      const mid=(j+.5)*w,top=height;
      const from=positions.length/3;
      const metal=0x614c43,iron=0x493932;
      const open=kind==='pickets'||kind==='wire';
      const plinth=kind==='stone'?1.39:open ? .23 : .37;
      if(kind==='curb'){
        const count=Math.ceil(w/.66);
        for(let i=0;i<count;i++){
          const t=j*w+(i+.5)*w/count;
          block(t,-.099,0,w/count-.004,.722,depth-.018,
            [0x85817b,0x938e83,0x8e8a80][(i+j)%3]);
          block(t,.301,0,w/count-.006,.078,depth,0xb6b1a6);
        }
      }else{
      block(mid,(plinth-.46)/2,0,w,plinth+.46,depth,
        kind==='stone'?0x7c7266:0x80796e);
      if(kind==='timber'){
        const n=coarse?4:9;
        for(let i=0;i<n;i++)
          block(j*w+(i+.5)*w/n,(top+plinth)/2,0,w/n,top-plinth,.071,
            [0x624332,0x583928,0x674738,0x55382d][(i+j)%4]);
        for(const h of [.51,1.56])block(mid,h,.056,w,.075,.038,0x402f26);
        block(j*w+.047,1.15,0,.084,1.61,.146,0x433329);
        block(mid,top+.033,0,w,.066,.157,0x3d3029);
      }else if(kind==='stone'){
        for(let i=0;i<4;i++){
          const n=i%2?3:2;
          for(let k=0;k<n;k++)block(j*w+(k+.5)*w/n,.162+i*.35,-.128,
            w/n-.012,.336,.025,[0x98917e,0x82796b,0x968874][(i+j+k)%3]);
        }
        block(mid,1.435,0,w,.09,.27,0xaea493);
      }else if(kind==='plaster'){
        block(mid,(top+plinth)/2,0,w,top-plinth,.153,0xe3ddcd);
        block(j*w+.045,(top+plinth)/2,0,.087,top-plinth,.194,0xc9c2b0);
        block(mid,top+.035,0,w,.07,.205,0xb3aea1);
      }else{
        block(mid,top-.03,0,w,.06,.067,metal);
        for(const x of [j*w+.031,(j+1)*w-.031])
          block(x,(top+plinth)/2,0,.055,top-plinth,.062,iron);
        if(kind==='pickets'){
          const n=Math.ceil(w/.16);
          for(let i=1;i<n;i++)block(j*w+i*w/n,(top+plinth)/2,0,.035,top-plinth,.043,metal);
        }else if(!coarse){
          // Thin diagonal strips clipped at all four frame edges.
          const a=j*w+.055,b=(j+1)*w-.055,h=top-.06-plinth;
          for(const k of [-1,1])for(let i=-h;i<b-a;i+=.145){
            const u=Math.max(0,i),v=Math.min(b-a,i+h);
            if(v-u<.01)continue;
            const pt=(x,d)=>[a+x,plinth+(k>0?x-i:h-x+i)+d,.009*k];
            quad(pt(u,0),pt(v,0),pt(v,.011),pt(u,.011),iron);
          }
        }
      }
      }
      const to=positions.length/3;
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
      for(let i=from;i<to;i++){
        const x=positions[3*i],z=positions[3*i+2];
        positions[3*i]=f.x+c*x+s*z;positions[3*i+2]=f.z-s*x+c*z;
      }
      uraRows.push({f,j,w,from,to});
    }
  }
  const uraWalls=collect('omote-urasando-passage');
  const uraRest=uraWalls.geometry.attributes.position.array.slice();
  // IMG_7142, small red safety cabinet on the bank's approach face.
  // No invented interaction, lettering or duplicated roadway pole.
  const uraBox=(()=>{
    block(0,-.083,0,.35,.346,.295,0xb6a38d);
    block(0,.42,0,.317,.66,.24,0xa42922);
    block(0,.43,.129,.276,.592,.023,0xc3392a);
    block(0,.761,0,.35,.022,.286,0x8c2923);
    block(.098,.433,.15,.019,.108,.024,0xb1a58f);
    for(const x of [-.118,.118])block(x,.675,.146,.023,.033,.012,0xe8d6b4);
    return collect('omote-west-cabinet');
  })();
  const walls=[];
  for(const [x,z,u,v,h,timber] of screens){
    const len=Math.hypot(u-x,v-z),yaw=-Math.atan2(v-z,u-x);
    const count=Math.ceil(len/1.56),w=len/count;
    for(let j=0;j<count;j++){
      const a=w*(j+.5);
      block(a,.01,0,w,.8,.25,0x736c61);
      block(a,(h+.41)/2,0,w,h-.41,.194,0xe5dcc6);
      if(timber){
        block(a,.62,0,w,1.12,.22,0x936748);
        block(a,1.207,0,w,.054,.252,0x614730);
        block(a-w/2+.05,.62,0,.088,1.12,.253,0x50362b);
        if(!coarse)for(let t=1;t<=6;t++)
          block(a+w*(t/7-.5),.62,0,.015,1.12,.23,0x654837);
      }
      // Short near-side stone border under the clipped planting.
      // https://fushimiinari-guide.com/wp-content/uploads/IMG_6469_20210313.jpg
      if(x===-57.78){
        for(let k=0;k<3;k++){
          const cx=a+w*(k-1)/3;
          block(cx,.02,-.34,w/3-.009,.69,.43,[0x58595a,0x666562,0x595759][(j+k)%3]);
          oval(cx,.50,-.34,w*.245,.195+.04*Math.sin(j+k),.213,(j+k)%2?0x6a733f:0x5b683f);
        }
      }
      block(a,h+.035,0,w,.07,.365,slate);
      block(a,h+.096,0,w,.052,.27,0x68635d);
      if(!coarse)for(let k=0;k<5;k++)block(a+w*(k/5-.4),h+.126,0,.043,.035,.304,0x4c4944);
    }
    const mesh=collect('omote-plaster-return');
    mesh.position.set(x,0,z);mesh.rotation.y=yaw;
    walls.push({mesh,x,z,u,v,h,w,count,yaw,orig:mesh.geometry.attributes.position.array.slice()});
  }
  // Surveyed 8 m walk, pale dressed stone centre and darker shoulders.
  // UV repeats are narrower across the walk, like the axial pavers. Alternate stone colours are vertex tints.
  const rows=[];
  for(let i=1;i<omoteAxis.length;i++){
    const a=omoteAxis[i-1][0],b=omoteAxis[i][0],n=Math.ceil(b-a);
    for(let j=0;j<n;j++)rows.push(a+(b-a)*j/n);
  }
  rows.push(omoteAxis.at(-1)[0]);
  const bands=[-5.06,-4,-3,-2,-1,0,1,2,3,4,5.06];
  // A one-metre stone can straddle a terrain crease. Its chord then
  // cuts through the path just 5 mm below it. Split on the same x, z
  // and x+z lines as roadSurface and terrain.height, keeping the UVs.
  // Grid phase comes from district coordinates, never the floating origin.
  const lift=.087;
  let paving,phaseX,phaseZ,ends,padEnds,courtCuts,gravelCuts,uraCuts;
  function layout(dx,dz){
    const xyz=[],rgb=[],uv=[],tint=new T.Color();
    ends=[0];
    const point=(i,k)=>[rows[i]+dx,0,axisZ(rows[i])+bands[k]+dz,
      rows[i]-rows[0],(bands[k]+6)*1.75];
    function face(a,b,c,color){
      tint.set(color);
      for(const p of [a,b,c]){
        xyz.push(p[0]-dx,0,p[2]-dz);
        uv.push(p[3],p[4]);
        rgb.push(tint.r,tint.g,tint.b);
      }
    }
    const flat=()=>0;
    // The side approach is surfaced in small grey setts, unlike
    // the pale long slabs of the walking strip. DSC_0663-1 and IMG_7698.
    // Use the same faces and grade. No second plane across the threshold.
    for(let i=0;i<rows.length-1;i++){
      const turn=rows[i]>=-75&&rows[i+1]<=-61.2;
      for(let k=0;k<bands.length-1;k++){
        if(turn&&k>=bands.length-3){
          // Recess of the roadside tree at (-65.15,8.98). Split
          // the setts around the soil square rather than hiding a decal
          // under the trunk or laying another plane on top.
          const tx=-65.15,td=8.98-axisZ(tx);
          const cuts=(a,b,c)=>[a,...[-.39,-.33,.33,.39].map(t=>c+t).filter(t=>t>a&&t<b),b];
          const xs=cuts(rows[i],rows[i+1],tx),ds=cuts(bands[k],bands[k+1],td);
          for(let j=1;j<xs.length;j++)for(let m=1;m<ds.length;m++){
            const a=xs[j-1],b=xs[j],l=ds[m-1],r=ds[m];
            const radius=Math.max(Math.abs((a+b)/2-tx),Math.abs((l+r)/2-td));
            const sett=(x,d)=>[x+dx,0,axisZ(x)+d+dz,
              radius<.39 ? .5+x-tx:(x+71.57)/.122,radius<.39 ? .5+d-td:(d-3)/.112];
            const tone=radius<.33?0x544738:radius<.39?0x716e66:
              [0xaca79f,0xa5a39f,0xb0ada8,0xa9a49f][(i+3*k)%4];
            pave([sett(a,l),sett(a,r),sett(b,r),sett(b,l)],0,tone,flat,face);
          }
          continue;
        }
        const edge=k===0||k===bands.length-2;
        const color=edge?0x898580:[0xbdb9b0,0xc4bfb6,0xb8b4ac,0xcac6bd][(i*17+k*k+3*k)%4];
        pave([point(i,k),point(i,k+1),point(i+1,k+1),point(i+1,k)],0,color,flat,face);
      }
      ends.push(xyz.length/3);
    }
    // Join the exact south edge, including the slight grade across
    // the shoulder. Split the apron on the same DEM diagonals. Keep
    // asphalt UVs within the aggregate, avoiding dressed stone seams.
    function strip(l,r,a,b,t){
      const pt=(x,z,u,v)=>[x+dx,0,z+dz,u,v];
      pave([pt(l,a,.04,.04),pt(l,b,.04,.96),pt(r,b,.96,.96),
        pt(r,a,.96,.04)],0,t,flat,face);
    }
    // The stone approach begins on the actual slanted sett edge.
    const {l:stairLeft,r:stairRight,toe}=sideEntry;
    const pt=(x,z)=>[x+dx,0,z+dz,(x-stairLeft)/.122,(z-toe)/.112];
    const foot=[stairLeft,-61.2,stairRight];
    for(let i=1;i<foot.length;i++){
      const l=foot[i-1],r=foot[i];
      pave([pt(l,axisZ(l)+5.06),pt(l,toe),pt(r,toe),pt(r,axisZ(r)+5.06)],
        0,0xaaa7a1,flat,face);
    }
    padEnds=[xyz.length/3];
    for(const [pad,[l,r,a,b]] of cyclePads.entries()){
      if(pad>=2){
        // Jointed concrete, white bay divisions and service-side stripes.
        // The paint replaces strips of aggregate within this terrain cut.
        const edge=pad<=3?25.11:pad===4?0:24.70;
        const bays=pad===2||pad>=5?2:1;
        for(let j=0;j<bays;j++){
          const u=l+(r-l)*j/bays,v=l+(r-l)*(j+1)/bays;
          const tint=(pad+j)%2?0xa6a39e:0x9e9b97;
          if(edge){
            if(j||pad===5){
              strip(u,u+.052,a,edge,0xd8d6ce);
              strip(u+.052,v,a,edge,tint);
            }else strip(u,v,a,edge,tint);
            strip(u,v,edge,edge+.052,0xd8d6ce);
            strip(u,v,edge+.052,b,0x58595c);
          }else strip(u,v,a,b,0x58595c);
        }
        padEnds.push(xyz.length/3);
        continue;
      }
      if(a<11){
        // Continue the setts up to a narrow dressed stone sill.
        const pt=(x,z)=>[x+dx,0,z+dz,(x+71.57)/.122,(z-axisZ(x)-3)/.112];
        pave([pt(l,axisZ(l)+5.06),pt(l,10.99),pt(r,10.99),pt(r,axisZ(r)+5.06)],
          0,0xa9a49f,flat,face);
        strip(l,r,10.99,11.34,0xbcb9b1);
      }
      const start=Math.max(a,11.34),n=Math.ceil(b-start);
      const cuts=a<11?[l,(l+r)/2,r]:[l,-74.82,-74.76,-73.88,-73.82,-72.99,-72.93,-72.11,-72.05,-71,-70,-69,r];
      const cols=cuts.length-1;
      for(let i=0;i<cols;i++)for(let j=0;j<n;j++)
        strip(cuts[i],cuts[i+1],start+(b-start)*j/n,start+(b-start)*(j+1)/n,
          cuts[i+1]-cuts[i]<.07&&j>=n-2?0xd8d6ce:
            j>=n-2&&a>=11?((i%3===0)?0x9e9b97:0xa6a39e):[0x535459,0x58595c,0x56575b][(i+2*j)%3]);
      padEnds.push(xyz.length/3);
    }
    // Split the flared path and every tread on the same grid as the
    // underlying footway. Pin the near edge to both avenue segments.
    courtCuts=[];
    {
      const {l,r,end}=shrineMouth;
      const cuts=[l,-71.57,r];
      const stone=(x,z)=>[x+dx,0,z+dz,(x-l)/.132,z/.127];
      for(let j=0;j<=3;j++){
        const start=xyz.length/3;
        const a=j===3?end:shrineLip(j),b=j?shrineLip(j-1):axisZ(l)-5.06;
        for(let k=1;k<cuts.length;k++){
          const u=cuts[k-1],v=cuts[k];
          const far=x=>j?b:axisZ(x)-5.06;
          if(j===0)pave([stone(u,a),stone(u,far(u)),stone(v,far(v)),stone(v,a)],0,0xaaa59c,flat,face);
          else{
            if(j===3)strip(u,v,end,shrineLip(3),0x928f86);
            strip(u,v,shrineLip(j),b-.045,0xaaa59c);
            strip(u,v,b-.045,b,0xc5bfb5);
          }
        }
        const top=xyz.length/3;
        if(j){
          // Lower two corners follow the previous tread. Split each
          // riser at exactly the x and diagonal terrain boundaries.
          const xs=cuts.slice();
          for(const phase of [dx,dx+dz+b]){
            const x=10*Math.ceil((l+phase)/10)-phase;
            if(x>l&&x<r)xs.push(x);
          }
          xs.sort((a,b)=>a-b);
          const edge=(x,h)=>[x+dx,0,b+dz,.05+(x-l)*.12,h];
          for(let k=1;k<xs.length;k++){
            const u=xs[k-1],v=xs[k];
            if(v-u<1e-6)continue;
            face(edge(u,.1),edge(v,.1),edge(v,.9),0x837d72);
            face(edge(u,.1),edge(v,.9),edge(u,.9),0x837d72);
          }
        }
        const sidesAt=xyz.length/3;
        // Trace just the outer edges of the split triangles for the
        // exposed stone returns. Same z cuts as the upper surface.
        if(j)for(let i=start;i<top;i+=3)for(let k=0;k<3;k++){
          const u=(i+k)*3,v=(i+(k+1)%3)*3,x=xyz[u];
          if((Math.abs(x-l)>1e-5&&Math.abs(x-r)>1e-5)||
             Math.abs(x-xyz[v])>1e-5||Math.abs(xyz[u+2]-xyz[v+2])<1e-5)continue;
          const side=(idx,h)=>[x+dx,0,xyz[idx+2]+dz,idx===u?.1:.9,h];
          face(side(u,.1),side(v,.1),side(v,.9),0x827f76);
          face(side(u,.1),side(v,.9),side(u,.9),0x827f76);
        }
        courtCuts.push({start,top,sidesAt,stop:xyz.length/3,j,a,b});
      }
    }
    gravelCuts=[xyz.length/3];
    for(const [l,r,a,b] of reikonPads){
      const n=Math.ceil(r-l),m=Math.ceil(b-a);
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){
        const u=l+i*(r-l)/n,v=l+(i+1)*(r-l)/n,h=a+(j+1)*(b-a)/m;
        const tint=[0x928f86,0x959188,0x928f86][(i+j*2)%3];
        if(j===0&&a===northBank.z){
          pave([[u+dx,0,bankFace(u)+dz,.04,.04],[u+dx,0,h+dz,.04,.96],
                [v+dx,0,h+dz,.96,.96],[v+dx,0,bankFace(v)+dz,.96,.04]],0,tint,flat,face);
        }else strip(u,v,a+j*(b-a)/m,h,tint);
      }
      gravelCuts.push(xyz.length/3);
    }
    // All ribbons meet edge-to-edge. Crease cuts share the avenue
    // grid. Use smaller UVs for the sett band at the road mouth.
    uraCuts=[];
    for(const q of uraSections){
      const {a,b,kind}=q,from=xyz.length/3;
      const n=Math.ceil(a-b),m=kind==='sett'?Math.ceil((q.right-q.left)/.2):
        kind==='earth'&&q.right-q.left>5?12:kind==='asphalt'?5:3;
      const tones={court:0x938e85,lip:0xb4a896,earth:0x968069,grit:0x90867a,
        asphalt:0x646468,walk:0x978e7c,sett:0xada99f};
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){
        const pt=(k,f)=>{
          const z=a+(b-a)*k/n;
          const fraction=kind==='asphalt'?[0,.023,.053,.36,.69,1][f]:
            kind==='court'?[0,.143,.50,1][f]:f/m;
          const x=q.low(z)+(q.high(z)-q.low(z))*fraction;
          if(kind==='court'&&j===0)return [x+dx,0,z+dz,f*4.0,(z-a)/.097];
          // One fixed sett grid through the flare and oblique street edge.
          if(kind==='sett')return [x+dx,0,z+dz,(x+89.42)/.198,(-74.78-z)/.155];
          return [x+dx,0,z+dz,.04+.92*(f-j),.04+.92*(k-i)];
        };
        const tone=kind==='asphalt'&&a>-64.13&&j===1?0xd9d3c3:
          kind==='lip'?[0xb9aea0,0xc2b6a5,0xb1a899][j]:
          kind==='court'&&j===0?0x706a63:
          kind==='earth'&&m===12?[0xa28c72,0xa79075,0xa58e76,0xa28c72][(j*5+i*3)%4]:
          kind==='earth'&&j===1?0x9f8972:tones[kind];
        pave([pt(i+1,j),pt(i,j),pt(i,j+1),pt(i+1,j+1)],0,tone,flat,face);
      }
      const top=xyz.length/3;
      if(kind==='lip'){
        const pt=(x,h)=>[x+dx,0,a+dz,(x-q.l)*.28,h];
        const cuts=[q.l,q.l+(q.r-q.l)/3,q.l+2*(q.r-q.l)/3,q.r];
        for(const phase of [dx,dx+dz+a]){
          const cut=10*Math.ceil((q.l+phase)/10)-phase;
          if(cut>q.l&&cut<q.r)cuts.push(cut);
        }
        cuts.sort((x,y)=>x-y);
        for(let j=1;j<cuts.length;j++){
          const u=cuts[j-1],v=cuts[j];
          if(v-u<.00001)continue;
          const stoneTone=[0x827c70,0x908777,0x797469][Math.floor(3*((u+v)*.5-q.l)/(q.r-q.l))];
          face(pt(u,.1),pt(v,.1),pt(v,.9),stoneTone);
          face(pt(u,.1),pt(v,.9),pt(u,.9),stoneTone);
        }
      }
      uraCuts.push({q,from,top,to:xyz.length/3});
    }
    if(!paving){
      paving=batch('omote-flagstones',xyz,rgb);
      west.add(paving);
      paving.material=paving.material.clone();
      paving.material.map=map;
      paving.castShadow=false;
    }else{
      // Retire the old buffers on a grid change without retiring the texture.
      paving.geometry.removeEventListener('dispose',release);
      paving.geometry.dispose();
      const g=paving.geometry=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    }
    paving.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    paving.geometry.addEventListener('dispose',release);
    phaseX=dx;phaseZ=dz;
  }
  const size=96,pixels=new Uint8Array(size*size*4);
  for(let i=0;i<size;i++)for(let j=0;j<size;j++){
    const p=(i*size+j)*4,t=i===0||j===0?159:233+((i*193+j*71+i*j*43)%23);
    pixels.set([t,t,t,255],p);
  }
  const map=new T.DataTexture(pixels,size,size);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.needsUpdate=true;
  function release(){map.dispose()}
  function refresh(mesh){
    const g=mesh.geometry;
    g.attributes.position.needsUpdate=true;
    g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
  }
  root.userData.fitOmote=(sample,hit,ox,oz,base,cx,cz)=>{
    const dx=cx%10,dz=cz%10;
    if(!paving||dx!==phaseX||dz!==phaseZ)layout(dx,dz);
    const grade=(x,z)=>sample(x,z)+lift;
    function shelfFlight({x,z,half},steps,datum){
      for(const [a,b,h] of steps)
        hit(x,z-(a+b)/2,2*half+.00002,b-a+.00002,0,datum-.30,datum+h,{
          stair:true,footprint(u,v){
            const d=z-(v-oz);
            return Math.abs(u-ox-x)<=half&&d>=a-.000001&&d<=b+.000001;
          }
        });
    }
    const p=paving.geometry.attributes.position;
    for(let n=0;n<rows.length-1;n++){
      const l=rows[n],r=rows[n+1],left=axisZ(l),right=axisZ(r);
      let lo=Infinity,hi=-Infinity;
      for(let j=ends[n];j<ends[n+1];j++){
        const y=grade(p.getX(j),p.getZ(j));
        p.setY(j,y);
        lo=Math.min(lo,y);hi=Math.max(hi,y);
      }
      // One smooth contact per course as before. Use the very same
      // terrain plane at the foot, including the new crease vertices.
      hit((l+r)/2,(left+right)/2,r-l,10.12+Math.abs(right-left),0,
        lo-.18,hi,{stair:true,sampleTop(x,z){
          const u=Math.max(l,Math.min(r,x-ox)),v=left+(right-left)*(u-l)/(r-l);
          return base+grade(u,Math.max(v-5.06,Math.min(v+5.06,z-oz)));
        }});
    }
    {
      const {l,r,toe,end,n}=sideEntry;
      const a=flight.geometry.attributes.position;
      let low=Infinity,high=-Infinity;
      for(let j=ends.at(-1);j<padEnds[0];j++){
        const y=grade(p.getX(j),p.getZ(j));
        p.setY(j,y);low=Math.min(low,y);high=Math.max(high,y);
      }
      const start=axisZ(r)+5.06;
      hit((l+r)/2,(start+toe)/2,r-l,toe-start,0,low-.18,high,
        {stair:true,sampleTop(x,z){
          const u=Math.max(l,Math.min(r,x-ox));
          return base+grade(u,Math.max(axisZ(u)+5.06,Math.min(toe,z-oz)));
        }});
      // Preserve the crossfall of the avenue rather than flattening
      // the full width to the uphill corner. Match both corners in
      // sampleTop, including the landing. No support beyond the cut.
      const levels=Array.from({length:6},(_,i)=>grade(l+(r-l)*i/5,toe));
      const bottom=Math.min(...levels),top=Math.max(...levels);
      const sill=x=>{
        const t=Math.max(0,Math.min(5,(x-l)*5/(r-l))),i=Math.min(4,Math.floor(t));
        return levels[i]+(t-i)*(levels[i+1]-levels[i]);
      };
      const rise=.15;
      // Blend out only the difference between the built crest and
      // terrain. Follow the streaming grade all the way to the aisle.
      const heights=[],offset=apronEdge.map(([x],i)=>levels[i]+rise*n-grade(x,end));
      for(let j=0;j<=apronRuns;j++){
        const f=j/apronRuns;
        for(const [i,[x,z]] of apronEdge.entries()){
          heights.push(j===0?levels[i]+rise*n:
            grade(x,end+f*(z-end))+Math.max(0,offset[i])*(1-f));
        }
      }
      const far=apronEdge[0][1];
      hit((l+r)/2,(end+far)/2,r-l,far-end,0,Math.min(...heights)-.52,
        Math.max(...heights),{stair:true,
          footprint(u,v){return v-oz<=apronSpan(u-ox)},
          sampleTop(u,v){
            // Same diagonal as quad(A,B,C,D). At fixed x, the split
            // runs from the near left corner to the far right corner.
            const x=u-ox,z=v-oz;
            const t=Math.max(0,Math.min(5,(x-l)*5/(r-l))),i=Math.min(4,Math.floor(t)),w=t-i;
            const dz=(apronSpan(x)-end)/apronRuns;
            const j=Math.max(0,Math.min(apronRuns-1,Math.floor((z-end)/dz)));
            const k=j*6+i,left=heights[k],right=heights[k+1];
            const dl=(apronEdge[i][1]-end)/apronRuns,dr=(apronEdge[i+1][1]-end)/apronRuns;
            const d=z-end-j*dz-w*dr;
            return base+(1-w)*left+w*heights[k+7]+(d<0?
              d*(heights[k+7]-right)/dr:d*(heights[k+6]-left)/dl);
          }});
      for(let i=0;i<a.count;i++){
        const j=entryFaces[i],x=a.getX(i);
        a.setY(i,j>n?heights[j-n-1]:j===-2?grade(x,a.getZ(i))-.52:
          j<0?Math.min(sill(x),grade(x,a.getZ(i)))-.52:sill(x)+rise*j);
      }
      refresh(flight);
      for(const [x,z,v,w,j] of entryRows){
        hit(x,(z+v)/2,w,v-z,0,bottom-.52,
          top+rise*j,{stair:true,sampleTop(u){return base+sill(u-ox)+rise*j}});
      }
      // Returns are fixed to the two respective ends of the approach.
      const q=returns.geometry.attributes.position;
      for(let i=0;i<q.count;i++)q.setY(i,sideY[i]+sill(q.getX(i)));
      refresh(returns);
      for(const [x,z,v,h] of sides)
        hit(x,(z+v)/2,.25,v-z,0,sill(x)-.64,sill(x)+h);
    }
    // One open ground level. Keep the whole cut surface in the
    // broad phase, including extrema inside an aisle or parking pad.
    for(const [n,[l,r,a,b]] of cyclePads.entries()){
      let lo=Infinity,hi=-Infinity;
      for(let i=padEnds[n];i<padEnds[n+1];i++){
        const y=grade(p.getX(i),p.getZ(i));
        p.setY(i,y);lo=Math.min(lo,y);hi=Math.max(hi,y);
      }
      const floor=(x,z)=>{
        const u=Math.max(l,Math.min(r,x));
        return grade(u,Math.max(n===0?axisZ(u)+5.06:a,Math.min(b,z)));
      };
      hit((l+r)/2,(a+b)/2,r-l,b-a,0,lo-.2,hi,
        {stair:true,sampleTop(x,z){return base+floor(x-ox,z-oz)}});
    }
    {
      const {l,r}=shrineMouth;
      for(const {start,top,sidesAt,stop,j,a,b} of courtCuts){
        let lo=Infinity,hi=-Infinity;
        for(let i=start;i<stop;i++){
          const z=p.getZ(i),corner=(i-top)%6;
          const lower=corner===0||corner===1||corner===3;
          const level=i<top?shrineLevel(z,j):i>=sidesAt?(lower?-.16:shrineLevel(z,j)):
            (lower?j-1:j)*shrineMouth.rise;
          const y=grade(p.getX(i),z)+level;
          p.setY(i,y);lo=Math.min(lo,y);hi=Math.max(hi,y);
        }
        hit((l+r)/2,(a+b)/2,r-l,b-a,0,lo-.2,hi,{stair:true,sampleTop(x,z){
          const u=Math.max(l,Math.min(r,x-ox));
          const v=Math.max(a,Math.min(j?b:axisZ(u)-5.06,z-oz));
          return base+grade(u,v)+shrineLevel(v,j);
        }});
      }
      courtLights.forEach((mesh,i)=>{
        const [x,z]=shrineLamps[i];
        const h=grade(x,z)+(x>=l?shrineLevel(z,3):0);
        mesh.position.y=h;
        hit(x,z,1.08,1.08,0,h-.49,h+.28);
        hit(x,z,.4,.4,0,h+.28,h+1.08);
        hit(x,z,.86,.86,0,h+1.08,h+1.75);
        hit(x,z,1.22,1.22,0,h+1.75,h+2.295);
      });
    }
    {
      const {x,z,half}=reikon;
      const datum=grade(x,z-.28);
      reikonBay.position.set(x,datum,z);
      for(const [i,[l,r,a,b]] of reikonPads.entries()){
        let lo=Infinity,hi=-Infinity;
        for(let k=gravelCuts[i];k<gravelCuts[i+1];k++){
          const y=grade(p.getX(k),p.getZ(k));
          p.setY(k,y);lo=Math.min(lo,y);hi=Math.max(hi,y);
        }
        // The default toe pad can otherwise borrow the adjacent uphill
        // strip at a seam. Match the drawn clipped face after every refit.
        hit((l+r)/2,(a+b)/2,r-l+.00002,b-a+.00002,0,lo-.16,hi,{
          stair:true,footprint(u,v){
            const X=u-ox,Z=v-oz;
            return X>=l-.000001&&X<=r+.000001&&Z<=b+.000001&&
              Z>=(a===northBank.z?bankFace(X):a)-.000001;
          },sampleTop(u,v){return base+grade(u-ox,v-oz)}
        });
      }
      hit(x,z-2.345,2*half,1.55,0,datum-.39,datum+.45,{stair:true});
      for(const [a,b,h] of reikonTreads){
        hit(x,z-(a+b)/2,2*half+.00002,b-a+.00002,0,
          datum+(h<=.45?-.39:h-.15),datum+h,{
            stair:true,footprint(u,v){
              const depth=z-(v-oz);
              return Math.abs(u-ox-x)<=half&&depth>=a-.000001&&depth<=b+.000001;
            }
          });
      }
      for(const k of [-1,1])for(const d of [2.46,2.91])
        hit(x+k*reikonRail,z-d,.092,.092,0,datum+.45,datum+1.05);
      for(const [u,d,w,t,a,b] of reikonBlocks)
        hit(x+u,z-d,w,t,0,datum+a,datum+b);
      hit(x,z,1.58,.14,0,datum+1.96,datum+2.08);
      hit(x,z,.115,.12,0,datum+2.08,datum+2.275);
      hit(x,z-3.06,1.97,1.26,0,datum+3.02,datum+3.14,{crossbar:true});
      for(const [w,a,b] of [[.549,.01,.15],[.388,.15,.76],[.49,.76,.86],
        [.379,.86,1.14],[.63,1.14,1.32],[.18,1.32,1.466]])
        hit(x-3.045,z+.65,w,w,0,datum+a,datum+b);
      hit(x,z,2.07,.19,0,datum+2.275,datum+2.461);
      for(let j=0;j<7;j++){
        const d=.68+.24*j,h=t=>2.777+.057*t+.006*t*t;
        hit(x,z-d-.12,2.32,.24,0,datum+h(j)-.145,datum+h(j+1),{
          sampleTop(u,v){return base+datum+h(j)+(h(j+1)-h(j))*(z+oz-v-d)/.24}
        });
      }
      hit(x,z-3.105,2.36,1.73,0,datum+3.028,datum+4.23,{
        sampleTop(u){const t=Math.min(1,Math.abs(u-ox-x)/1.18)
          return base+datum+4.23-1.36*t+.32*t*t}
      });
    }
    {
      const {x,z,half}=fujio;
      const datum=grade(x,z+.09);
      fujioBay.position.set(x,datum,z);
      shelfFlight(fujio,fujioSteps,datum);
      for(const [u,d,w,t,a,b] of fujioFootprint)
        hit(x+u,z-d,w,t,0,datum+a,datum+b);
      hit(x,z-1.69,1.88,1.94,0,datum+2.26,datum+2.376,{crossbar:true});
      for(let i=1;i<fujioCurve.length;i++){
        const [a,h]=fujioCurve[i-1],[b,v]=fujioCurve[i];
        hit(x,z-(a+b)/2,2.16,b-a,0,datum+Math.min(h,v)-.102,datum+Math.max(h,v),{
          sampleTop(u,w){return base+datum+h+(v-h)*(z+oz-w-a)/(b-a)}
        });
      }
    }
    {
      const {x,z,half}=kumano,datum=grade(x,z+.10);
      kumanoBay.position.set(x,datum,z);
      shelfFlight(kumano,kumanoSteps,datum);
      for(const [u,d,w,t,a,b] of kumanoBlocks)
        hit(x+u,z-d,w,t,0,datum+a,datum+b);
      for(let i=1;i<kasuga.length;i++){
        const [a,h]=kasuga[i-1],[b,y]=kasuga[i];
        for(const k of [-1,1])hit(x+k*(a+b)/2,z-2.08,b-a,1.26,0,
          datum+y-.106,datum+h,{sampleTop(u){return base+datum+h+(y-h)*(k*(u-ox-x)-a)/(b-a)}});
      }
      for(let j=0;j<5;j++){
        const a=.56+j*.18,h=bellRoof(a),v=bellRoof(a+.18);
        hit(x,z-a-.09,2.08,.18,0,datum+h-.155,datum+v,{
          sampleTop(u,w){return base+datum+h+(v-h)*(z+oz-w-a)/.18}
        });
      }
    }
    {
      const p=backing.mesh.geometry.attributes.position;
      const levels=Array.from({length:bankCount+1},(_,i)=>grade(...bankPoint(i*course,0)));
      for(let i=0;i<p.count;i++){
        const u=Math.max(0,Math.min(bankCount,p.getX(i)/course));
        const j=Math.min(bankCount-1,Math.floor(u));
        p.setY(i,backing.rest[i*3+1]+levels[j]+(levels[j+1]-levels[j])*(u-j));
      }
      refresh(backing.mesh);
      for(let j=0;j<bankCount;j++){
        const at=(j+.5)*course,lo=Math.min(levels[j],levels[j+1]),hi=Math.max(levels[j],levels[j+1]);
        hit(...bankPoint(at,-northBank.depth/2),course,northBank.depth,bankYaw,lo-.51,hi+1.50);
        hit(...bankPoint(at,-.405),course,.18,bankYaw,lo+1.50,hi+2.396);
      }
    }
    for(const {q,from,top,to} of uraCuts){
      let lo=Infinity,hi=-Infinity;
      for(let i=from;i<to;i++){
        const x=p.getX(i),z=p.getZ(i),corner=(i-top)%6;
        const y=grade(x,z)+(i>=top&&(corner===0||corner===1||corner===3)?0:q.rise(z));
        p.setY(i,y);lo=Math.min(lo,y);hi=Math.max(hi,y);
      }
      hit((q.left+q.right)/2,(q.a+q.b)/2,q.right-q.left,q.a-q.b,0,lo-.16,hi,{
        stair:true,footprint(u,v){return u-ox>=q.low(v-oz)&&u-ox<=q.high(v-oz)},
        sampleTop(u,v){return base+grade(u-ox,v-oz)+q.rise(v-oz)}
      });
    }
    for(const {f,j,w,from,to} of uraRows){
      const p=uraWalls.geometry.attributes.position;
      const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
      const x=f.x+c*j*w,z=f.z-s*j*w;
      const l=grade(x,z),r=grade(x+c*w,z-s*w);
      for(let i=from;i<to;i++){
        const t=Math.min(1,Math.max(0,((p.getX(i)-x)*c-(p.getZ(i)-z)*s)/w));
        p.setY(i,uraRest[i*3+1]+l+(r-l)*t);
      }
      hit(x+c*w/2,z-s*w/2,w,f.depth,f.yaw,Math.min(l,r)-.46,
          Math.max(l,r)+f.height+(f.kind==='plaster'||f.kind==='timber' ? .07 : 0));
    }
    refresh(uraWalls);
    {
      const [x,z,w,t]=uraCabinet,y=grade(x,z);
      uraBox.position.set(x,y,z);
      hit(x,z,w,t,0,y-.256,y+.772);
    }
    let first=0;
    const ap=yard.geometry.attributes.position;
    for(const {end,spec} of recesses){
      const [x,z,w,d,h]=spec;
      // The marker stands on the unpaved strip. Keep its face parallel
      // to its post on slopes by moving the whole object rigidly.
      const sign=spec===cycleSign,foot=sign?sample(x,z):0;
      if(sign&&marker)marker.position.set(x,foot+h-.469,z-d/2-.003);
      let bottom=Infinity,top=-Infinity;
      for(;first<end;first++){
        const y=sign?foot:grade(ap.getX(first),ap.getZ(first));
        bottom=Math.min(bottom,y);top=Math.max(top,y);
        ap.setY(first,y+rest[first*3+1]);
      }
      hit(x,z,w,d,0,bottom-(sign?.14:.38),top+h);
    }
    refresh(yard);
    refresh(paving);
    const y=Math.max(...[-1,1].map(k=>grade(...atIchi(0,k*3.21))));
    gate.position.set(ichi.x,y,ichi.z);
    for(const k of [-1,1]){
      for(const [z,r,lo,hi] of [[3.18,.55,-.45,1.355],[3.07,.54,1.355,4.5],[2.91,.54,4.5,7.98]]){
        const [x,v]=atIchi(0,k*z);
        hit(x,v,2*r,2*r,ichi.yaw,y+lo,y+hi);
      }
    }
    hit(ichi.x,ichi.z,.314,9.87,ichi.yaw,y+6.12,y+6.69);
    hit(ichi.x,ichi.z,.261,.675,ichi.yaw,y+6.69,y+7.934);
    for(let j=-6;j<6;j++){
      const z=(j+.5)*11.5/12,[x,v]=atIchi(0,z);
      hit(x,v,1.116,11.5/12,ichi.yaw,y+7.93+bow(z),y+8.78+bow(z));
    }
    const landing=Math.max(...[-1,0,1].map(k=>grade(...cyclePost(k))));
    portal.position.set(cycle.x,landing,cycle.z);
    for(const k of [-1,1])hit(...cyclePost(k),.225,.258,cycle.yaw,landing-.4,landing+2.42);
    hit(cycle.x,cycle.z,3.04,1.31,cycle.yaw,landing+2.243,landing+2.818);
    lights.forEach((light,i)=>{
      const [x,z]=lampPair[i],h=grade(x,z);
      light.position.y=h;
      for(const [r,a,b] of [[.72,-.39,.15],[.55,.15,.38],[.225,.38,1.83],[.77,1.83,2.927],[1.54,2.927,3.64]])
        hit(x,z,r,r,0,h+a,h+b);
    });
    const attr=fittings.geometry.attributes.position;
    let from=0;
    runs.forEach(([end,x,z],i)=>{
      const h=grade(x,z);
      for(;from<end;from++)attr.setY(from,original[3*from+1]+h);
      if(i<stops.length)hit(x,z,.28,.28,0,h-.28,h+.714);
      else if(i<uraFirst)hit(x,z,.24,.31,0,h-.35,h+2.61);
      else if(i<uraFirst+uraPines.length){
        const height=uraPines[i-uraFirst][2];
        hit(x,z+.025,.32,.36,0,h-.38,h+1.02);
        hit(x,z+.0825,.28,.326,0,h+1.02,h+2.42);
        const fork=(2.42+height)/2;
        hit(x,z+.05,.234,.354,0,h+2.42,h+fork);
        hit(x,z-.07,.152,.272,0,h+fork,h+height);
      }else if(i===runs.length-2){
        hit(x,z,.41,.41,0,h-.47,h+8.4);
        hit(x,z,1.26,.43,0,h+6.1,h+6.9);
        hit(x,z,1.88,.13,0,h+7.895,h+7.985);
      }else{
        uraGlass.position.y=h+2.755;
        for(const [w,a,b] of [[.74,-.46,.20],[.49,.20,.61],[.185,.61,2.042],
            [.52,2.042,2.45],[.79,2.45,2.55],[.63,2.55,3.02],[.83,3.02,3.065]])
          hit(x,z,w,w,0,h+a,h+b);
        hit(x,z,1.32,1.15,0,h+3.065,h+3.612);
      }
    });
    refresh(fittings);
    for(const {mesh,x,z,u,v,h,w,count,yaw,orig} of walls){
      const a=mesh.geometry.attributes.position;
      const grades=Array.from({length:count+1},(_,j)=>sample(x+(u-x)*j/count,z+(v-z)*j/count));
      for(let i=0;i<a.count;i++){
        const t=Math.max(0,Math.min(count,a.getX(i)/w)),j=Math.min(count-1,Math.floor(t));
        a.setY(i,orig[3*i+1]+grades[j]+(grades[j+1]-grades[j])*(t-j));
      }
      refresh(mesh);
      for(let j=0;j<count;j++){
        const t=(j+.5)/count;
        if(x===-57.78)hit(x+(u-x)*t-.34*Math.sin(yaw),z+(v-z)*t-.34*Math.cos(yaw),
          w,.43,yaw,Math.min(grades[j],grades[j+1])-.325,Math.max(grades[j],grades[j+1])+.72);
        hit(x+(u-x)*t,z+(v-z)*t,w,.25,yaw,Math.min(grades[j],grades[j+1])-.39,
          Math.max(grades[j],grades[j+1])+h+.144);
      }
    }
  };
}
