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
// 540395240 turns along the nursery perimeter above An Sang-Thaek
// Street. The crossing is visible at the small triangular splitter.
const lowerBend=[[-19.13, -625.0], [-22.3, -545.95], [-23.69, -537.13], [-30.19, -520.43], [-47.82, -488.89], [-63.12, -471.26], [-76.58, -458.27], [-103.94, -444.82], [-123.43, -438.33], [-147.55, -435.08], [-268.0, -444.78]];
const lowerCross=[[-120,-454],[-114.6,-441.3],[-109.9,-426.4]];
const routes=[lowerBend,lowerCross,connector,fork,loop,spur,crossPath,westWalk,eastWalk];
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
  if(e< -271||e>90||n< -673||n> -144)return false;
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
  // Join the two lower curbs to the path. Stagger the seams at the
  // turn so the drop from the hillside never cuts across a long face.
  for(let j=0;j<13;j++){
    const z=-609.25+j;
    panel(-.28,z,-.28,z+.991,2.28,.095,0xbeb7a9);
    if(j<8)panel(2,z,2,z+.991,.1,.128,0x948f80);
  }
  for(const x of [-20,-19,-18,-17,-16,-15,-4.56,-3.56]){
    panel(x,-607,x+.996,-607,2.24,.09,0xbeb7a9);
  }
  // A continuous stone border, cut back at driveways and the
  // connecting walk. Use averaged normals to join panels at bends.
  for(let j=1;j<lowerBend.length;j++){
    const [x,z]=lowerBend[j-1],[u,v]=lowerBend[j];
    const normal=i=>{
      const [a,b]=lowerBend[Math.max(0,i-1)],[p,q]=lowerBend[Math.min(i+1,lowerBend.length-1)];
      const d=Math.hypot(p-a,q-b);
      return [(b-q)/d,(p-a)/d];
    };
    const [nx,nz]=normal(j-1),[ex,ez]=normal(j);
    const n=Math.ceil(Math.hypot(u-x,v-z)/1.05);
    for(let i=0;i<n;i++){
      const e=x+(u-x)*(i+.5)/n,t=z+(v-z)*(i+.5)/n;
      if(t< -570&&[615,607,582].some(y=>Math.abs(t+y)<6.1)||
          Math.abs(e+114.6)<2.4||Math.abs(e+89)<3.6||Math.abs(e+255)<6.1)continue;
      for(const side of [-1,1]){
        for(const [l,r,h,color] of [[1.06,2.08,.062,[0xbeb6a4,0xc6bfaf,0xc2baaa][i%3]],[2.08,2.24,.105,0x989387]]){
          const k=rock.length/3;
          for(const [f,d] of [[i,l],[i,r],[i+.99,r],[i+.99,l]]){
            const a=f/n,p=x+(u-x)*a+side*d*((1-a)*nx+a*ex),q=z+(v-z)*a+side*d*((1-a)*nz+a*ez);
            rock.push(p,ground(p,q)+h,q);tint.setHex(color);
            colors.push(tint.r,tint.g,tint.b);
          }
          indices.push(k,k+1,k+2,k,k+2,k+3);
        }
      }
    }
  }
  // Leave the raised curbs unpainted. Tie the northern verge back to
  // the bend with flush stone so no grass strip divides the crossing.
  panel(-114.12,-439.34,-113.29,-435.72,1.98,.093,0xbeb6a4);
  for(let j=-3;j<=3;j++){
    const x=-111.75+j*.3,z=-430.85+j*.91;
    panel(x-1.84,z+.61,x+1.84,z-.61,.211,.121,0xe2dfd2);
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
  // Western Kumnung entrance. OFM 49338452 / 7181789882 define the
  // road centres. eHistory PG-1990-0965-001 (16 Oct 1990) shows the
  // shared pale fascia and splayed feet. End unidentified in archive.
  // Keep the existing road renderer responsible for the two bores.
  {
    const gate=new T.Group(),slabs=[],angle=Math.atan2(2.78,14.38);
    gate.rotation.y=-angle;
    const datum=ground(-47.35,-392.17);
    gate.position.set(-47.35,datum,-392.17);root.add(gate);
    function stone(x,y,z,l,h,w,col){
      slabs.push([x,y,z,l,h,w,col]);
    }
    // Independent granite courses. Keep the drive-through envelope
    // free below the standard 5.6 m roof at each lane's own grade.
    const lane=[ground(-45.96,-399.36)-datum,ground(-48.74,-384.98)-datum];
    const lintel=Math.max(...lane)+5.6;
    const base=Math.min(...lane)-1.25;
    stone(3.3,lintel+1.29,0,10.5,1.47,30.7,0xcac2b2);
    stone(3.28,lintel+2.08,0,10.64,.19,30.95,0x968374);
    stone(-1.96,lintel+1.23,0,.24,1.44,30.87,0xe2dcd1);
    stone(-1.96,lintel+.42,0,.37,.22,30.94,0x746f68);
    stone(-1.95,lintel+.24,0,.39,.16,30.92,0xd0c9ba);
    stone(-1.93,lintel+2,0,.35,.14,31,0xeee7d9);
    for(let k=-8;k<=8;k++){
      if(Math.abs(k)>2)stone(-2.085,lintel+1.22,k*1.72,.018,1.37,.024,0xb2aba0);
    }
    for(const side of [-1,1]){
      const y=lane[side===1?1:0],c=side*7.322;
      // Recessed head and soffit ribs follow each bore independently.
      stone(-1.11,(lintel+y+5.44)/2,c,1.58,lintel-y-5.03,12.68,0x938e84);
      stone(-1.17,y+5.47,c,1.44,.21,11.52,0x575651);
      for(let k=-5;k<=5;k++)stone(-1.26,y+5.39,c+k*1.02,1.12,.11,.14,0x87857e);
      for(const edge of [-1,1]){
        // Stepped haunches stay outside the travelled lanes.
        for(let k=0;k<6;k++){
          stone(-1.05,y+5.28-k*.155,c+edge*(5.09+k*.135),1.36,.17,1.51-.25*k,0x706d69);
        }
      }
      for(let k=0;k<10;k++){
        const h=(lintel+.32-base)/10;
        stone(2.8,base+(k+.5)*h,side*14.06,8.86,h-.009,1.68,
          [0xbfb9ac,0xc9c3b6,0xc5bfb2][k%3]);
      }
      for(let k=0;k<15;k++){
        const f=k/15,depth=.12+1.85*(1-f)**3;
        stone(-1.57-depth/2,y+.15+(k+.5)*.305,side*14.06,depth+.21,.317,1.53,0xd0cabc);
      }
      stone(-2.24,y-.15,side*14.06,2.96,.97,1.84,0x716e69);
      // Splayed ends of the retaining wall, stepped back into the bank.
      for(let j=0;j<7;j++){
        const n=8-j;
        for(let k=0;k<n;k++){
          stone(4.3+j*.6,base+.35+k*.7,side*(15.5+j*1.14),1.64,.67,1.13,
            [0x87867b,0xa29e91,0x999688][(k*5+j)%3]);
        }
        stone(4.25+j*.6,base+n*.7,side*(15.5+j*1.14),1.81,.16,1.15,0xb7b0a0);
      }
    }
    stone(2.85,(lintel+.28+base)/2,0,9.18,lintel+.28-base,2.84,0xbdb8ac);
    stone(-1.82,(lintel+.26+base)/2,0,.28,lintel+.26-base,1.46,0xded8ca);
    stone(-1.86,base+.85,0,.44,1.7,1.74,0x817c73);
    // Turf above the cut-and-cover section. Taper into the restored
    // hillside. The inner walls and carriageway are still street meshes.
    for(let j=0;j<16;j++){
      const y=lintel+2.09+j*.103;
      stone(7.9+j,y,0,1.06,.49,30.2+j*.18,[0x576740,0x586a40,0x53663b][j%3]);
    }
    // A low broken hedge behind the headwall, with a few taller bushes.
    for(let j=0;j<19;j++){
      const t=-14+j*1.54,d=10.3+Math.sin(j*2.69)*.82;
      const e=-47.35+d*Math.cos(angle)-t*Math.sin(angle);
      const n=-392.17+t*Math.cos(angle)+d*Math.sin(angle);
      crown(e,datum+lintel+2.47,n,1.13,.64+.24*Math.sin(j),1.2,angle,[0x465d39,0x526b41,0x394e32][j%3]);
    }
    // Successive layers of shade down the recess. Surface scenery is
    // culled by surfaceView on entering either of the drivable tubes.
    const shadow=new T.MeshBasicMaterial({color:0x11141a,transparent:true,opacity:.42,depthWrite:false});
    const veils=new T.InstancedMesh(new T.PlaneGeometry(10.96,5.61),shadow,8);
    for(let j=0;j<4;j++)for(const side of [-1,1]){
      const m=new T.Matrix4().makeRotationY(-Math.PI/2);
      m.setPosition(11-j*2.45,lane[side===1?1:0]+2.79,side*7.322);
      veils.setMatrixAt(j*2+(side===1?1:0),m);
    }
    gate.add(veils);
    const stonework=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),slabs.length);
    const mat=new T.Matrix4();
    slabs.forEach(([x,y,z,l,h,w,col],i)=>{
      stonework.setMatrixAt(i,mat.makeScale(l,h,w).setPosition(x,y,z));
      stonework.setColorAt(i,tint.setHex(col));
    });
    stonework.castShadow=!coarse;stonework.receiveShadow=true;gate.add(stonework);
    const canvas=document.createElement('canvas');
    canvas.width=1024;canvas.height=160;
    const ink=canvas.getContext('2d');
    ink.textAlign='center';ink.textBaseline='middle';
    ink.font='bold 132px "Nanum Myeongjo","AppleMyungjo","Batang",serif';
    ink.fillStyle='#69342c';
    Array.from('금릉동굴').forEach((glyph,i)=>ink.fillText(glyph,155+i*238,85));
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const lettering=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
    lettering.addEventListener('dispose',()=>map.dispose());
    const sign=new T.Mesh(new T.PlaneGeometry(8.68,1.34),lettering);
    sign.rotation.y=-Math.PI/2;sign.position.set(-2.106,lintel+1.2,0);gate.add(sign);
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
  // Two planting patterns visible from above. A narrow arc of taller
  // trees and a rectangular grove (3700095142) with a dark southern row.
  // Crown sizes, evergreen mix and fine branching are inferred.
  const lowerTrees=[[-26.8,-560.3,0],[-27.1,-553.3,0],[-27.3,-546.8,0],[-28.4,-539.9,0],[-30.2,-534.4,0],[-32.8,-527.8,0],[-35.1,-522.0,0],[-38.6,-515.9,0],[-42.0,-509.8,0],[-45.4,-503.7,0],[-48.8,-497.6,0],[-51.7,-492.2,0],[-56.2,-487.0,0],[-60.8,-481.7,0],[-65.4,-476.4,0],[-69.9,-471.8,0],[-75.0,-466.9,0],[-85.0,-459.8,0],[-91.3,-456.7,0],[-97.5,-453.6,0],[-116.3,-446.1,0],[-123.0,-443.9,0],[-128.9,-442.7,0],[-135.8,-441.8,0],[-142.8,-440.9,0],[-148.6,-440.3,0],[-155.6,-440.8,0],[-162.6,-441.4,0],[-169.6,-442.0,0],[-176.5,-442.5,0],[-183.5,-443.1,0],[-190.5,-443.7,0],[-197.5,-444.2,0],[-204.4,-444.8,0],[-211.4,-445.3,0],[-218.4,-445.9,0],[-225.4,-446.5,0],[-232.4,-447.0,0],[-239.3,-447.6,0],[-246.3,-448.1,0],[-144,-378,2],[-129,-383,1],[-19,-492,1],[-93,-606,2],[-128,-597,2],[-162,-599,2],[-79,-604,2],[-188,-396,2],[-109,-608,2],[-167,-605,2],[-136,-610,2],[-109,-593,1],[-144,-604,1],[-199,-597,2],[-123,-609,2],[-112,-384,2],[-32,-370,1],[-78,-590,2],[-190,-403,2],[-80,-372,2],[-129,-374,2],[-121,-595,2],[-86,-602,2],[-55,-590,2],[-58,-608,2],[-182,-607,2],[-67,-427,2],[-189,-609,2],[-144,-592,2],[-74,-379,2],[-164,-389,2],[-73,-368,2],[-51,-424,2],[-72,-594,1],[-194,-603,2],[-89,-368,2],[-49,-372,1],[-88,-383,2],[-156,-605,2],[-49,-435,2],[-56,-369,2],[-178,-599,1],[-167,-380,2],[-56,-434,1],[-172,-386,2],[-101,-609,2],[-119,-602,2],[-114,-368,2],[-61,-375,2],[-65,-596,1],[-188,-596,2],[-33,-477,2],[-43,-468,2],[-121,-371,1],[-72,-606,2],[-118,-389,2],[-138,-386,2],[-120,-379,2],[-201,-607,2],[-101,-383,2],[-107,-600,2],[-102,-595,1],[-135,-603,2],[-92,-598,2],[-67,-381,1],[-153,-596,2],[-177,-396,2],[-41,-372,2],[-62,-421,2],[-66,-369,1],[-165,-396,2],[-41,-364,2],[-96,-373,1],[-18,-469,2],[-160,-611,2],[-19,-476,2],[-20,-440,2],[-19,-505,2],[-132,-391,2],[-94,-591,2],[-30,-447,2],[-137,-379,1],[-106,-375,2],[-18,-418,2],[-50,-364,2],[-171,-598,2],[-128,-604,2],[-31,-421,2],[-65,-608,2],[-84,-609,2],[-140,-372,2],[-19,-485,1],[-66,-434,2],[-85,-592,1],[-183,-401,2],[-151,-610,2]];
  for(const [x,z,kind] of lowerTrees){
    const y=ground(x,z)-.29,h=kind===0?10+rand()*4.2:6.6+rand()*5.9;
    const a=rand()*6.28,wide=kind===0?.196:.243;
    rod([x,y,z],[x,y+h*.79,z],h*.018,0x514137);
    for(let j=0;j<(coarse?3:5);j++){
      const f=j/(coarse?2:4),theta=a+2.4*j;
      const r=h*wide*(kind===1?1-.68*f:1-.19*f);
      const d=kind===1?r*.14:r*(.76-.45*f);
      const p=x+d*Math.cos(theta),q=z+d*Math.sin(theta),b=y+h*(.52+.36*f);
      if(!coarse&&kind!==1)rod([x,y+h*(.27+.28*f),z],[p,b,q],h*.008,0x665044);
      crown(p,b,q,r,h*(kind===1?.18:.208),.82*r,theta,
        (kind===1?[0x2c4c3a,0x3c5944,0x49694e]:[0x52683e,0x596c36,0x647e45])[j%3]);
    }
  }
  for(const [geo,rows] of [[new T.CylinderGeometry(.72,1,1,6),rods],[new T.IcosahedronGeometry(1,coarse?0:1),masses]]){
    const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),rows.length),matrix=new T.Matrix4();
    rows.forEach(([p,q,s,col],i)=>{m.setMatrixAt(i,matrix.compose(p,q,s));m.setColorAt(i,tint.setHex(col))});
    m.receiveShadow=true;m.castShadow=!coarse;root.add(m);
  }
  return root;
}
