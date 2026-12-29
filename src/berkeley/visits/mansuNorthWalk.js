// Mansu north walk, east / south in metres from the Grand Monument.
// OSM 540395240, 267565160 and 2850419272, OFM tile 13915/6259.
// Uri Tours 13205468794, Jan Engelhardt Chollima 01 and 06. The two-arm
// lighting profile and evergreen habit are visible. Positions estimated.
const fork=[[-26.48,-147.48],[-7.46,-178.1]];
const loop=[[-22.77,-216.13],[-24.62,-228.66],[-24.16,-235.62],[-20.45,-240.72]];
const spur=[loop[0],[-12.56,-222.63]];
const verge=[[72,-154],[55,-169],[42,-190],[32,-218],[26,-242],[22,-261]];
// OFM 540395240, wooded verges 11055747392 and 12741803222.
const streetTrees=[[-22,-297],[-7,-290],[104,-400],[34,-450],[6,-327],[14,-431],[102,-414],[61,-322],[12,-350],[-7,-319],[-18,-321],[37,-470],[69,-275],[72,-306],[87,-402],[31,-433],[51,-300],[-4,-330],[-28,-273],[-39,-424],[76,-343],[78,-331],[-31,-454],[-18,-279],[64,-287],[-15,-349],[101,-275],[28,-410],[57,-278],[-11,-300],[106,-389],[63,-341],[35,-460],[104,-304],[-1,-348],[5,-421],[-32,-305],[-27,-483],[100,-447],[-2,-310],[10,-441],[90,-436],[76,-394],[97,-286],[74,-295],[83,-412],[23,-449],[9,-403],[-40,-281],[14,-413],[-35,-467],[41,-492],[100,-435],[86,-387],[-3,-363],[33,-421],[-24,-427],[-15,-336],[-36,-434],[86,-463],[104,-321],[89,-420],[-24,-414],[-44,-294],[23,-401],[-41,-271],[67,-331],[1,-409],[13,-361],[61,-307],[52,-288],[-30,-283],[23,-425],[89,-448],[5,-339],[-19,-310],[-34,-295],[96,-457],[73,-319],[29,-476],[52,-268],[3,-431],[-25,-472],[-22,-462],[-36,-414],[80,-425],[88,-347],[-23,-448],[27,-466],[29,-488],[102,-425],[63,-297],[68,-350],[53,-314],[92,-268],[-27,-343],[43,-482],[-41,-457],[-46,-416],[95,-394],[76,-404],[-42,-442]];
const westWalk=[[17.91,-266.0],[16.66,-272.73],[14.34,-301.02],[16.2,-328.85],[22.23,-354.83],[34.29,-398.9],[42.64,-438.79],[46.35,-462.45],[50.06,-497.7],[51.45,-521.82],[51.01,-571.9],[49.95,-598],[40.8,-670]];
const eastWalk=[[45.63,-266.0],[44.5,-275.04],[45.42,-301.02],[48.67,-320.5],[55.16,-331.17],[76.97,-437.86],[82.53,-475.9],[85.78,-506.98],[86.71,-551.51],[86,-576],[83.9,-601],[81,-632],[76.2,-670]];
const crossPath=[[-.13,-250.37],[-8.51,-270.76],[-10.48,-272.4],[15.74,-283.86]];
// Sungri crossing and its offset companion. East and west footways
// follow OFM 540395240. The lower turn is obscured by tree cover.
const connector=[[-20,-607],[-2,-607],[1,-605],[2,-598],[49.95,-598],[83.9,-601]];
const routes=[connector,fork,loop,spur,crossPath,westWalk,eastWalk];
export function northWalkMap(ctx,x,z){
  ctx.save();ctx.translate(x,z);ctx.strokeStyle='#cec5b0';ctx.lineWidth=4.5;
  for(const path of routes){
    ctx.beginPath();ctx.moveTo(...path[0]);
    for(const v of path.slice(1))ctx.lineTo(...v);
    ctx.stroke();
  }
  ctx.restore();
}
export function onNorthWalk(e,n){
  if(e< -30||e>90||n< -673||n> -144)return false;
  for(const path of routes)for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],a=u-x,b=v-z;
    const t=Math.min(1,Math.max(0,((e-x)*a+(n-z)*b)/(a*a+b*b)));
    if(Math.hypot(e-x-a*t,n-z-b*t)<2.56)return true;
  }
  return false;
}
export function northWalk(T,ground,coarse){
  const root=new T.Group(),rock=[],colors=[],indices=[],tint=new T.Color();
  const rods=[],masses=[],V=T.Vector3;
  // Stop the inside corner pieces short of adjoining paving.
  function roadEdge(path,margin,trim){
    for(let j=1;j<path.length;j++){
      const [x,z]=path[j-1],[u,v]=path[j],d=Math.hypot(u-x,v-z);
      const dx=(u-x)/d,dz=(v-z)/d;
      const start=j===1?trim:.04,end=d-(j===path.length-1?1.6:.04);
      const count=Math.ceil((end-start)/1.08),step=(end-start)/count;
      function strip(a,b,l,r,h,col){
        const k=rock.length/3;
        for(const [f,s] of [[a,l],[b,l],[b,r],[a,r]]){
          const e=x+dx*f-dz*s,n=z+dz*f+dx*s,y=ground(e,n);
          for(const lift of [h,-.13]){
            rock.push(e,y+lift,n);tint.setHex(col).multiplyScalar(lift>0?1:.55);
            colors.push(tint.r,tint.g,tint.b);
          }
        }
        indices.push(k,k+6,k+4,k,k+4,k+2);
        for(let i=0;i<8;i+=2){
          const p=k+i,q=k+(i+2)%8;
          indices.push(p,q,q+1,p,q+1,p+1);
        }
      }
      for(let i=0;i<count;i++){
        const a=start+i*step,b=a+step-.012;
        for(const sign of [-1,1]){
          const p=sign*margin;
          if(j===1&&((path===loop&&sign>0)||(path===spur&&sign<0))&&a<3.22)continue;
          if(path===fork&&sign>0&&b>d-3.1)continue;
          strip(a,b,p-.095,p+.095,.098,0x948f80);
          if(margin<3)strip(a,b,Math.min(p,sign*1.07),Math.max(p,sign*1.07),.061,
            [0xd1c8b4,0xc4bba7,0xd4cbb7,0xcbc1ae][(i+j)%4]);
        }
      }
    }
  }
  roadEdge(fork,2.32,3.6);roadEdge(loop,2.28,1.4);roadEdge(spur,2.09,1.7);
  // Crosswalk to the north stair ends in a widening fan of pale stone.
  // Break every strip into short panels to follow the street camber.
  const fan=[[-10.48,-272.4],[15.74,-283.86]];
  for(const path of [westWalk,eastWalk,fan]){
    const along=path!==fan;
    const width=(z)=>path===westWalk?2.26+Math.max(0,1-Math.abs(z+285)/22)*2.85:2.12;
    for(let j=1;j<path.length;j++){
      const [x,z]=path[j-1],[u,v]=path[j],len=Math.hypot(u-x,v-z),n=Math.ceil(len/1.1);
      const normal=i=>{
        const [x0,z0]=path[Math.max(0,i-1)],[x1,z1]=path[Math.min(path.length-1,i+1)];
        const length=Math.hypot(x1-x0,z1-z0);
        return [(z0-z1)/length,(x1-x0)/length];
      };
      const [nx,nz]=normal(j-1),[mx,mz]=normal(j);
      function at(f,t){
        const a=(1-f)*t*width(z),b=f*t*width(v);
        return [x+(u-x)*f+nx*a+mx*b,z+(v-z)*f+nz*a+mz*b];
      }
      for(let k=0;k<n;k++){
        if(!along&&(k>n-5||k===0))continue;
        const a=k/n,b=(k+.992)/n;
        for(const sign of [-1,1]){
          const gap=(path===westWalk&&sign<0&&Math.abs(z+(v-z)*a+284)<3.5);
          if(gap||along&&Math.abs(z+(v-z)*a+(path===westWalk?598:601))<3.35)continue;
          const edges=along?[.47,.94,1]:[.48,1];
          for(let i=1;i<edges.length;i++){
            const l=sign*edges[i-1],r=sign*edges[i];
            const col=i===2?0xaba79b:[0xc9c1b1,0xccc5b6,0xc7bfaf][k%3];
            const base=rock.length/3;
            for(const [e,s] of [at(a,l),at(a,r),at(b,r),at(b,l)]){
              rock.push(e,ground(e,s)+(i===2?.094:.056),s);
              tint.setHex(col);colors.push(tint.r,tint.g,tint.b);
            }
            indices.push(base,base+1,base+2,base,base+2,base+3);
          }
        }
      }
    }
  }
  // Follow the terrain in short strips, including the white paint.
  function panel(x,z,u,v,width,h,col){
    const l=Math.hypot(u-x,v-z),dx=(z-v)/l*width,dz=(u-x)/l*width;
    const n=Math.ceil(l/.65);
    for(let i=0;i<n;i++){
      const k=rock.length/3;
      for(const [j,side] of [[i,-1],[i,1],[i+1,1],[i+1,-1]]){
        const e=x+(u-x)*j/n+side*dx,b=z+(v-z)*j/n+side*dz;
        rock.push(e,ground(e,b)+h,b);tint.setHex(col);
        colors.push(tint.r,tint.g,tint.b);
      }
      indices.push(k,k+1,k+2,k,k+2,k+3);
    }
  }
  for(const [cx,cz,count,spacing,slope,length] of [[67,-599.5,21,1,-.088,5.1],[-9,-607,10,.93,0,4.3]]){
    for(let i=0;i<count;i++){
      const d=(i-(count-1)/2)*spacing,x=cx+d,z=cz+d*slope;
      panel(x+slope*length/2,z-length/2,x-slope*length/2,z+length/2,.214,.125,0xe1dfd3);
    }
  }
  for(let x=2;x<48;x++){
    panel(x,-598,x+.986,-598,2.34,.082,[0xbbb5a7,0xbcb7ac,0xc4beaf][x%3]);
    for(const side of [-1,1]){
      const z=-598+side*2.38;
      panel(x,z,x+.986,z,.12,.15,0x918c80);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(rock,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.receiveShadow=true;root.add(mesh);
  let seed=27371;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function rod(p,q,r,color){
    const a=new V(...p),b=new V(...q),v=b.clone().sub(a);
    rods.push([a.lerp(b,.5),new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.clone().normalize()),new V(r,v.length(),r),color]);
  }
  function crown(x,y,z,w,h,d,angle,col){
    masses.push([new V(x,y,z),new T.Quaternion().setFromAxisAngle(new V(0,1,0),angle),new V(w,h,d),col]);
  }
  // Irregular layered boughs. Preserve the open view from the main
  // avenue and both geotagged street views across the shaft.
  for(const [x,z] of [[-32,-162],[-36,-170],[-27,-177],[-38,-182],[-34,-192],
      [-31,-201],[-36,-213],[-34,-225],[-35,-235],[-11,-160],[2,-172],
      [1,-180],[5,-170],[9,-161],[-5,-193],[-3,-201],[-10,-210],[-6,-216],
      [23,-147],[32,-137],[43,-128],[49,-123],[60,-121],[13,-138],[2,-129]]){
    const y=ground(x,z)-.24,h=13.4+3.3*Math.sin(x*1.31+z*.77);
    rod([x,y,z],[x,y+h*.96,z],h*.016,0x594435);
    for(let k=0;k<9;k++){
      const f=k/9,cy=y+h*(.29+.69*f),r=h*(.22-.16*f);
      const count=coarse?3:6;
      for(let i=0;i<count;i++){
        const a=i*2*Math.PI/count+2.4*k+rand()*.56,dx=Math.cos(a)*r,dz=Math.sin(a)*r;
        const ox=x+dx*.59,oz=z+dz*.59,oy=cy+r*(rand()-.46)*.46;
        if(!coarse&&k<5)rod([x,cy-.21,z],[ox,oy,oz],.051,0x524331);
        crown(ox,oy,oz,r*(.54+.29*rand()),h*.058,r*.46,-a,
          [0x294635,0x34523a,0x385941,0x3d6045,0x446546][Math.floor(rand()*5)]);
      }
    }
    crown(x,y+h*.95,z,h*.062,h*.099,h*.06,0,0x426343);
  }
  // Two offset poles share a low mounting brace, each with a curved
  // elbow and slim oval luminaire over the street.
  // Repeat paired standards down both curbs, leaving the footway clear.
  function standards(path,side){
    let next=side===1?17:6;
    for(let j=1;j<path.length;j++){
      const [x,z]=path[j-1],[u,v]=path[j],len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len;
      while(next<len){
        // Keep uprights on the paving even where the lane widens.
        const off=side===1?1.48:1.56;
        if(Math.abs(z+next*dz+(side===1?598:601))>4)lamps.push([x+next*dx-side*dz*off,z+next*dz+side*dx*off,Math.atan2(-side*dx,-side*dz)]);
        next+=26.6;
      }
      next-=len;
    }
  }
  const lamps=verge.map(([x,z],i)=>[x,z,[.81,.67,.48,.33,.22,.17][i]]);
  standards(westWalk,1);standards(eastWalk,-1);
  for(const [x,z,a] of lamps){
    const y=ground(x,z);
    const at=(u,h,v)=>[x+u*Math.cos(a)-v*Math.sin(a),y+h,z-u*Math.sin(a)+v*Math.cos(a)];
    for(const side of [-1,1]){
      const off=.24*side;
      rod(at(0,-.34,off),at(0,1.13,off),.124,0x827e75);
      rod(at(0,1.11,off),at(0,8.3,off),.081,0xd4d1bf);
      const points=[[0,8.3,off],[.08,8.65,off],[.27,8.91,off*1.1],[.6,9.08,off*1.4],[2.18,9.57,off*3]];
      for(let j=1;j<points.length;j++)rod(at(...points[j-1]),at(...points[j]),.058,0xc1c1b9);
      crown(...at(2.46,9.64,off*3.3),.63,.139,.21,a-side*.21,0x7e8581);
      crown(...at(2.46,9.55,off*3.3),.55,.085,.174,a-side*.21,0xfff3d6);
    }
    for(const h of [2.7,6.1])rod(at(0,h,-.32),at(0,h,.32),.052,0x737977);
  }
  for(const [x,z] of streetTrees){
    const y=ground(x,z)-.21,h=7.4+rand()*7.2;
    rod([x,y,z],[x,y+.74*h,z],h*.023,0x564236);
    for(let j=0;j<6;j++){
      const a=2.4*j,r=h*.16;
      crown(x+r*Math.cos(a),y+h*(.54+.064*j),z+r*Math.sin(a),r*1.46,r*1.71,r*1.23,a,
        [0x476a3a,0x517c40,0x59793e,0x547043][j%4]);
    }
  }
  // Dark conifer fringe against more open broadleaf crowns on the
  // slope. OFM woods 11796887202, 11796887212 and 12741802792.
  const hillside=[[141,-590],[111,-611],[146,-660],[94,-469],[25,-582],[3,-544],[3,-651],[127,-580],[128,-662],[84,-655],[41,-588],[43,-531],[93,-654],[34,-536],[113,-467],[127,-593],[102,-517],[100,-666],[117,-547],[30,-504],[122,-650],[100,-501],[21,-651],[125,-518],[137,-601],[140,-562],[102,-468],[130,-632],[124,-601],[128,-445],[140,-654],[90,-488],[118,-500],[116,-449],[138,-634],[16,-570],[27,-549],[132,-650],[134,-612],[38,-622],[103,-622],[102,-560],[113,-650],[114,-519],[108,-460],[147,-608],[14,-559],[31,-655],[100,-531],[97,-566],[36,-497],[103,-647],[11,-621],[109,-657],[16,-645],[146,-583],[18,-664],[97,-599],[39,-608],[115,-563],[122,-478],[108,-547],[40,-510],[135,-549],[95,-607],[145,-629],[93,-627],[127,-560],[3,-554],[118,-488],[126,-528],[34,-584],[34,-637],[119,-610],[137,-538],[126,-570],[136,-522],[112,-603],[21,-591],[100,-544],[36,-664],[134,-496],[110,-503],[12,-634],[26,-634],[120,-555],[30,-670],[109,-583],[86,-671],[5,-534],[105,-673],[145,-670],[93,-523],[147,-533],[114,-530],[4,-671],[105,-484],[98,-577],[19,-624],[130,-484],[22,-610],[91,-636],[35,-645],[128,-455],[118,-642],[26,-521],[121,-465],[145,-619],[111,-571],[120,-512],[46,-544],[112,-495],[94,-584],[46,-554],[118,-658],[134,-585],[120,-588],[44,-502],[115,-625],[123,-625],[8,-658],[125,-493],[18,-535],[36,-558],[121,-440],[125,-506],[135,-511],[9,-612],[96,-508],[85,-647],[16,-580],[116,-672],[102,-587],[21,-564],[43,-570],[14,-673],[134,-625],[18,-517],[140,-575],[132,-471],[109,-595],[130,-542],[11,-543],[117,-577],[145,-641],[147,-650],[94,-479],[41,-579],[38,-549],[125,-673],[101,-630],[108,-637],[37,-524],[92,-498],[27,-557],[5,-520],[44,-520],[120,-537],[95,-618],[124,-617],[134,-669],[26,-529],[103,-605],[8,-577],[134,-568],[26,-642],[8,-567],[7,-643],[26,-511],[33,-614],[145,-521],[23,-574],[91,-593],[29,-590],[139,-646],[17,-526],[142,-544],[9,-585],[23,-542],[92,-515],[95,-643],[90,-662],[101,-657],[94,-538],[30,-565],[28,-621],[146,-557],[132,-463],[127,-550],[112,-476],[40,-632],[148,-566],[110,-557],[110,-512],[94,-672],[108,-524],[97,-554],[89,-613],[109,-665],[100,-492],[23,-674],[30,-606],[128,-642],[136,-530],[82,-664],[12,-512],[13,-592]];
  for(const [x,z] of hillside){
    const y=ground(x,z)-.32,h=8.1+rand()*7.6;
    const pine=x>75&&x<97||rand()<.29;
    rod([x,y,z],[x,y+h*(pine?.94:.73),z],h*.017,0x504032);
    const phase=rand()*6.28;
    for(let j=0;j<(coarse?3:6);j++){
      const f=j/(coarse?2:5),a=phase+j*2.39996,r=h*(pine?.224-.155*f:.21-.036*f);
      const offset=r*(pine?.24:.62);
      crown(x+Math.cos(a)*offset,y+h*(pine?.39+.55*f:.55+.31*f),z+Math.sin(a)*offset,
        r,h*(pine?.155:.207),.92*r,a,pine?[0x27463a,0x365542,0x3f6249][j%3]:[0x476338,0x61783c,0x557642][j%3]);
    }
  }
  for(const [geo,rows] of [[new T.CylinderGeometry(.72,1,1,6),rods],[new T.IcosahedronGeometry(1,coarse?0:1),masses]]){
    const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),rows.length),matrix=new T.Matrix4();
    rows.forEach(([p,q,s,col],i)=>{m.setMatrixAt(i,matrix.compose(p,q,s));m.setColorAt(i,tint.setHex(col))});
    m.receiveShadow=true;m.castShadow=!coarse;root.add(m);
  }
  return root;
}
