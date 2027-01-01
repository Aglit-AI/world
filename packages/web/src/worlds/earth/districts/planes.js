import {seasonMonth} from './calendar.js';
import * as T from 'three';
import {makeRng} from '../../../core.js';
import {round} from '../../../mechanics/climb/solids.js';

const tau=Math.PI*2;
const v=(x,y,z)=>new T.Vector3(x,y,z);
const radius=.37;

// A shared, wrapping bark tile. Vary the outlines of the flaking plates
// at several scales, with a pale fresh edge against the older olive bark.
function paint(month,flush){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  canvas.width=256;canvas.height=512;
  const rng=makeRng('London plane'),bark=ctx.createImageData(256,256);
  function noise(n){
    const grid=Float32Array.from({length:n*n},()=>rng()-.5);
    const at=(x,y)=>grid[(x%n)+(y%n)*n];
    return (x,y)=>{
      const u=x*n/256,w=y*n/256,i=u|0,j=w|0;
      const a=T.MathUtils.smoothstep(u-i,0,1),b=T.MathUtils.smoothstep(w-j,0,1);
      return (at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b;
    };
  }
  const patches=noise(7),chips=noise(16),wear=noise(31),lines=noise(71);
  const tones=[[104,98,81],[139,137,108],[162,159,137],[190,183,157],[222,211,178],[239,227,197]];
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    const i=4*(y*256+x),w=wear(x,y),f=lines(x,y);
    const a=patches(x,y)+chips(x,y)*.48+w*.23+f*.11;
    const band=Math.min(5,Math.max(0,Math.floor(3+a*4.8)));
    const edge=3+a*4.8-band;
    const fleck=12*w+19*f+17*(rng()-.5)+(edge<.055?12:edge>.95?-12:0);
    for(let k=0;k<3;k++)bark.data[i+k]=tones[band][k]+fleck;
    bark.data[i+3]=255;
  }
  ctx.putImageData(bark,0,0);
  if(flush){
    // A dark interior under sprays of palmately lobed leaves.
    const colors=month>=9?['#803421','#bf4421','#e36926','#f5a532','#ffdb61']:
      month<=5?['#55803e','#78a943','#94c74b','#b4db6a','#def19a']:
      ['#34623f','#477944','#6e9f4d','#9ebb54','#c1d971'];
    ctx.translate(128,384);ctx.fillStyle=colors[0];
    ctx.beginPath();ctx.ellipse(0,0,74,61,0,0,tau);ctx.fill();
    for(let j=0;j<152;j++){
      const a=j*2.4,r=Math.sqrt(rng()),x=Math.cos(a)*r*91,y=Math.sin(a)*r*76;
      ctx.save();ctx.translate(x,y);ctx.rotate(a*.48);
      ctx.fillStyle=colors[Math.min(4,Math.floor(rng()*2.6+(80-y)/62))];
      const size=13+rng()*15;
      ctx.beginPath();ctx.moveTo(0,size*.8);
      for(let i=-4;i<=4;i++){
        const d=i*.49,l=size*(i%2?.39:1-.08*Math.abs(i));
        ctx.lineTo(Math.sin(d)*l,-Math.cos(d)*l);
      }
      ctx.closePath();ctx.fill();ctx.restore();
    }
  }else if(flush===0){
    // At bud break, three young London plane
    // leaves share one stem at (128,491) on the unused half of the bark map.
    ctx.lineCap='round';ctx.lineJoin='round';
    for(const [x,y,turn,size,dark,bright] of [
      [101,419,-1.02,.84,'#43803f','#8dba4c'],
      [156,425,1.11,.76,'#5b943a','#abd85a'],
      [131,379,.09,1.05,'#589537','#b6dc58']
    ]){
      ctx.beginPath();ctx.moveTo(128,491);ctx.quadraticCurveTo(124,452,x,y);
      ctx.strokeStyle='#71963e';ctx.lineWidth=5;ctx.stroke();
      ctx.save();ctx.translate(x,y);ctx.rotate(turn);ctx.scale(size,size);
      const tint=ctx.createLinearGradient(-39,3,24,-62);
      tint.addColorStop(0,dark);tint.addColorStop(1,bright);
      ctx.fillStyle=tint;ctx.strokeStyle=dark;ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(0,0);
      const lobes=[[16,4],[40,0],[32,-8],[54,-22],[39,-23],[49,-49],
        [29,-39],[28,-51],[13,-37],[17,-65],[10,-62],[0,-88]];
      for(const [a,b] of lobes)ctx.lineTo(-a,b);
      for(let i=lobes.length-2;i>=0;i--)ctx.lineTo(...lobes[i]);
      ctx.closePath();ctx.fill();ctx.stroke();
      ctx.strokeStyle='#dbed88';ctx.lineWidth=2.3;
      for(const [a,b] of [[0,-77],[-41,-40],[41,-40],[-41,-17],[41,-17]]){
        ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(a,b);ctx.stroke();
      }
      ctx.restore();
    }
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=4;
  return new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:flush?.4:.29});
}

// Sweep connected rings around each bent limb. Radius changes are in the
// profile itself, from flared roots to the swollen ends of the cut stems.
function plane(seed,flush,distant=false,esplanade=false){
  const rng=makeRng(seed),pos=[],uv=[],col=[],idx=[],joins=[];
  function vertex(p,u,t,tone){
    pos.push(p.x,p.y,p.z);uv.push(u,t);col.push(tone,tone,tone);
  }
  function tube(path,n){
    const thickness=n===20?.78:n===12?.66:n===7?.72:1;
    let t=rng(),u=rng();
    // Preserve both RNG draws per tube so the silhouettes, branch tips and
    // leaf angles stay aligned across resolutions. Pruning scars are subpixel.
    if(distant){
      if(n===20){path=[path[0],path[1],path[3],path[7],path[8],path[10],path[11]];n=7}
      else if(n===12){path=[path[0],path[2],path[4],path[5],path[6],path[8],path[9]];n=5}
      else if(n===4){path=[path[0],path[2]];n=3}
      else return;
    }
    const axis=v(0,0,0),side=v(1,0,0),normal=v(0,0,0),p=v(0,0,0);
    for(let i=0;i<path.length;i++){
      const [origin,r,shade,lobe=.06]=path[i],base=pos.length/3;
      axis.subVectors(path[Math.min(path.length-1,i+1)][0],path[Math.max(0,i-1)][0]).normalize();
      if(Math.abs(axis.dot(side))>.99)side.set(0,0,1);
      normal.crossVectors(axis,side).normalize();side.crossVectors(normal,axis);
      if(i)t+=origin.distanceTo(path[i-1][0])/2.28;
      const tv=.514+.47*Math.abs(1-t%2);
      for(let j=0;j<=n;j++){
        const a=tau*j/n,f=Math.cos(5*a+t*.9)*.63+Math.sin(3*a+t)*.37;
        const rad=thickness*r*(1+lobe*f);
        p.copy(origin).addScaledVector(side,Math.cos(a)*rad).addScaledVector(normal,Math.sin(a)*rad);
        vertex(p,u+j/n,tv,shade*(1+.12*f));
        if(i&&j){
          const k=base+j,b=k-n-1;
          idx.push(b-1,b,k-1,b,k,k-1);
        }
      }
      joins.push(base,base+n);
    }
  }
  function leaves(p,yaw,w,tilt){
    const start=pos.length/3,c=Math.cos(yaw),s=Math.sin(yaw);
    const ex=v(c,0,s),ey=v(-s*Math.sin(tilt),Math.cos(tilt),c*Math.sin(tilt));
    // Reverse just the leaf card. The closed trunk and branches stay
    // single-sided. The sprout's petioles meet the tip of the actual twig.
    for(const face of [1,-1])for(const y of [-1,1])for(const x of [-1,1]){
      vertex(p.clone().addScaledVector(ex,x*w).addScaledVector(ey,(y+(flush?0:.86))*w*.91),
        .5+.494*x,.25+.243*y,1+y*.17);
    }
    idx.push(start,start+1,start+2,start+1,start+3,start+2);
    idx.push(start+4,start+6,start+5,start+5,start+6,start+7);
  }
  const bend=rng.range(-.118,.118),fork=v(bend,2,.07);
  tube([[v(0,-.58,0),.64,.39,.32],[v(0,.02,0),.535,.58,.29],[v(0,.2,0),.425,.71,.21],
    [v(0,.52,0),.388,.83,.09],[v(0,.68,0),radius,.92,.02],[v(0,1.22,0),radius,.98,.02],
    [v(bend*.67,1.49,.036),.345,1.05],[v(bend,1.76,.065),.39,.95,.09],
    [fork,.423,.84,.11],[v(bend,2.17,.07),.345,.92],[v(bend,2.29,.07),.222,1.02],[v(bend,2.34,.07),0,.92]],20);
  const arms=seed%2?4:5;
  for(let i=0;i<arms;i++){
    const a=i*tau/arms+rng.range(-.18,.18),c=Math.cos(a),s=Math.sin(a);
    const length=(esplanade?rng.range(1.48,2.05):rng.range(.96,1.51)),lean=rng.range(-.34,.34),h=rng.range(.82,1.29);
    const at=(reach,dy,twist=0)=>v(fork.x+c*reach-s*twist,2+dy,fork.z+s*reach+c*twist);
    const head=at(length,h,lean),r=esplanade?rng.range(.23,.31):rng.range(.206,.276);
    tube([[at(.08,-.23),.29,.56],[at(length*.31,.02),.265,.78],
      [at(length*.56,h*.21,-lean*.3),.208,.97],[at(length*.77,h*.42,lean*.18),.155,1.02],
      [at(length*.91,h*.61,lean*.75),.142,1.09],[at(length*.99,h-.18,lean),r*.83,.85,.1],
      [head,r,.75,.13],[head.clone().add(v(0,r*.54,0)),r*.94,.76,.13],
      [head.clone().add(v(0,r*.93,0)),r*.61,.72,.13],[head.clone().add(v(0,r*1.1,0)),0,.62]],12);
    // Berkeley pollards these rows back to the knuckles each winter.
    // https://news.berkeley.edu/2010/12/16/sproul-plaza-pollarding/
    for(let j=0;j<4;j++){
      const dir=a+j*2.4,up=v(Math.cos(dir),j===3?2.3:.83,Math.sin(dir)).normalize();
      const point=d=>head.clone().addScaledVector(up,d);
      const bud=point(r+.095);
      tube([[point(r*.55),.074,.71],[point(r),.094,.57,.16],[bud,.06,.51],[point(r+.11),0,.96]],7);
      if(flush===null||(!flush&&j>=2)){
        // Advance past both twig tubes and the leaf tilt so the next
        // permanent limb stays in the same place after pruning.
        rng();rng();rng();rng();
        if(j!==3)rng();
        continue;
      }
      const tip=bud.clone().addScaledVector(up,.18+flush*.48);tip.y+=.13+flush*.72;
      const elbow=bud.clone().lerp(tip,.46);elbow.x+=.078*c;elbow.z+=.062*s;
      tube([[distant?head:bud,.03,.51],[elbow,.021,.43],[tip,.003,.53]],4);
      const extra=tip.clone().add(v(.25*Math.sin(dir),-.07,.25*Math.cos(dir)));
      tube([[elbow,.016,.42],[extra,.002,.51]],3);
      if(flush)leaves(tip,dir,.37+flush*.62,j===3?1.1:rng.range(-.7,.6));
      else{
        rng(); // Match the summer tilt draw at bud break.
        leaves(tip,dir-Math.PI*.5+.28*Math.sin(a+j),.239+.036*Math.cos(a*3+j),.62+.35*Math.cos(dir));
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  geo.setIndex(idx);geo.computeVertexNormals();
  // UVs wrap around each tube. Average the duplicated seam normals.
  const N=geo.attributes.normal,p=v(0,0,0),q=v(0,0,0);
  for(let k=0;k<joins.length;k+=2){
    const i=joins[k],j=joins[k+1];
    p.fromBufferAttribute(N,i).add(q.fromBufferAttribute(N,j)).normalize();
    N.setXYZ(i,p.x,p.y,p.z);N.setXYZ(j,p.x,p.y,p.z);
  }
  return geo;
}

function season(){
  const month=seasonMonth;
  // null = pruned wood, 0 = the first spring leaves.
  const flush=[null,null,null,0,.62,.86,1,1,1,.9,.76,.61,null][month];
  return {month,flush};
}

export function planeFigure(compact=false){
  const {month,flush}=season();
  const obj=new T.Mesh(plane(452,flush,compact,true),paint(month,flush));
  return {obj,free(){obj.geometry.dispose();obj.material.map.dispose();obj.material.dispose()}};
}

// Share one pair of seasonal meshes across all fitted survey trees.
// Fit both detail levels inside the approved footprint, keeping the pivot.
// Replace shared buffers in place so every resident instance updates together.
function repaint(material,next){
  material.map.dispose();
  material.map=next.map;
  material.alphaTest=next.alphaTest;
  next.dispose();
}
function reshape(geometry,next){
  geometry.dispose();
  geometry.copy(next);
}

// Fit the surveyed tree once at full spread. Winter pruning must not
// enlarge the wood to fill the space its summer leaves occupied.
let summerFit;
function planeFit(){
    const geo=plane(452,1,false,true),p=geo.attributes.position;
    let reach=0,top=0;
    for(let i=0;i<p.count;i++){
      reach=Math.max(reach,Math.hypot(p.getX(i),p.getZ(i)));
      top=Math.max(top,p.getY(i));
    }
    geo.dispose();
    return [3/reach,7/top,3/reach];
}
export function planeParts(){
  const {month,flush}=season();
  summerFit??=planeFit();
  const lods=[false,true].map(far=>plane(452,flush,far,true).scale(...summerFit));
  const material=paint(month,flush);
  let last=month;
  function refresh(){
    if(last===seasonMonth)return;
    last=seasonMonth;
    const [next]=planeParts();
    repaint(material,next.material);
    lods.forEach((geo,i)=>reshape(geo,next.lods[i]));
  }
  return [{slot:'Plane',leaves:true,material,lods:[...lods,lods[1]],refresh}];
}

export function planeRows(city,trees,ground,store,offset){
  const {month,flush}=season();
  const paintwork=paint(month,flush),rows=new Map(),radii=new Map();
  const obj=new T.Object3D();
  for(const [x,z] of trees){
    const rng=makeRng(x+','+z),r=rng.range(.315,.43),h=rng.range(1.86,2.24)*(z>200?1.34:1.17),y=ground(x,z);
    obj.position.set(x,y,z);obj.rotation.y=rng()*tau;
    obj.scale.set(r/radius,h/2,r/radius);obj.updateMatrix();
    // Separate the Campanile and the two Sproul walks for frustum culling.
    const variant=rng.int(0,2),key=variant+(z<200?0:z<280?3:6);
    if(!rows.has(key))rows.set(key,[]);
    rows.get(key).push({matrix:obj.matrix.clone(),x,y,z,switchAt:48+rng()*12,level:-1});
    radii.set(x+','+z,r*.78);
    store?.add(round(offset.x+x,offset.z+z,r*.78,-Infinity,offset.y+y+h+.8,'wall',{tree:'London plane',base:offset.y+y}));
  }
  const geometry=[],batches=[];
  for(const [key,parts] of rows){
    const meshes=[0,1].map(level=>{
      const k=key%3,shape=geometry[k+level*3+(key<3?6:0)]??=plane(452+k,flush,level===1,key<3);
      const mesh=new T.InstancedMesh(shape,paintwork,parts.length);
      mesh.name='London planes · '+['Campanile','Upper Sproul','Bancroft'][Math.floor(key/3)];
      mesh.receiveShadow=level===0;mesh.visible=false;mesh.count=0;
      city.add(mesh);return mesh;
    });
    batches.push({parts,meshes});
  }
  let px=Infinity,py=Infinity,pz=Infinity;
  let last=month;
  radii.follow=({x,y,z})=>{
    if(last!==seasonMonth){
      last=seasonMonth;
      const next=season();
      repaint(paintwork,paint(last,next.flush));
      geometry.forEach((geo,i)=>reshape(geo,plane(452+i%3,next.flush,i%6>=3,i>=6)));
      for(const {meshes} of batches)for(const mesh of meshes)mesh.boundingSphere=null;
    }
    if((px-x)**2+(py-y)**2+(pz-z)**2<9)return;
    px=x;py=y;pz=z;
    for(const {parts,meshes} of batches){
      let changed=false;
      for(const p of parts){
        const d=(x-p.x)**2+(z-p.z)**2+(y-p.y-2)**2;
        const level=d>(p.switchAt+(p.level===0?8:0))**2?1:0;
        if(level!==p.level){p.level=level;changed=true}
      }
      if(!changed)continue;
      for(const mesh of meshes)mesh.count=0;
      for(const p of parts){
        const mesh=meshes[p.level];
        mesh.setMatrixAt(mesh.count++,p.matrix);
      }
      for(const mesh of meshes){
        mesh.visible=mesh.count>0;
        if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.boundingSphere=null}
      }
    }
  };
  radii.follow({x:0,y:0,z:0});
  return radii;
}
