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
  let paving,phaseX,phaseZ,ends,padEnds,courtCuts;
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
      else hit(x,z,.24,.31,0,h-.35,h+2.61);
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
