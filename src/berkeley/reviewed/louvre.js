// Cour Napoléon, local east and south axes rotated to the palace.
// Dimensions and glazing: https://www.louvre.fr/decouvrir/le-palais/une-pyramide-pour-symbole
// Basin layout and alignment estimated from overhead geometry. West threshold and upper landing only.
import * as T from 'three';
import {addBench} from '../../benches.js';
import {box} from '../../climb/solids.js';

const pyramids=[[0,0,17.6,21.6,18],[0,-46,3.97,4.86,4],[45.8,0,3.97,4.86,4],[0,46,3.97,4.86,4]];
// Cour Napoléon. OSM ways 53815251–256 and 53815258, © OpenStreetMap
// contributors (ODbL). Fit the diagonals to the existing pyramid frame.
// Basin corners and the paving courses are estimates in local metres.
const pools=[
  [[18.25,-17.75],[18.25,17.75],[36,0]],
  ...[-1,1].flatMap(k=>[
    [[-37.4,37.4*k],[-1.1,37.4*k],[-19.25,19.25*k]],
    [[-17.75,18.25*k],[17.75,18.25*k],[0,36*k]],
    [[1.1,37.4*k],[37.4,37.4*k],[37.4,1.1*k]]
  ])
];
// https://www.openstreetmap.org/way/53815252 (2018-04-05) and five
// adjoining walls give 0.5 m. Infer the same on 53815255 by symmetry.
// Rounded granite seat, recessed toe, shallow freeboard and visitor use:
// https://www.ksl.com/article/46232504/the-louvre-museum-welcomed-81-million-visitors-in-2017
// https://www.santemagazine.fr/sante/dossiers/physiologie/comment-bien-supporter-la-chaleur-172308
// https://cdn.getyourguide.com/img/tour/648e03380586c.jpeg/148.jpg
// Capture dates unknown. Section widths and operating level estimated.
// Keep the palace fit of the existing paths (about 2 m off cadastral northing).
const paving=.065,lip=paving+.5,coping=.58,level=lip-.065;

// Only the three broad, paved outer runs facing the Denon approach.
// Stay clear of the mitres, diagonal walks and satellite pyramids.
// The seat registry searches within 4 m per axis, so divide the continuous
// stone into short spans. A replacement batch retires on every rebase.
function seatEdges(p,o,cx,cz,y){
  const state=entrances.get(p);
  if(!state)return;
  const {root}=state;
  if(!state.seats){
    root.addEventListener('removed',()=>state.seats.removeFromParent());
  }else state.seats.removeFromParent();
  const owner=state.seats=new T.Group();
  root.add(owner);
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
  const matrix=new T.Matrix4(),scale=new T.Vector3((3+.58)/2.78,(lip-paving)/.52,1);
  function edge([x,z],[a,b]){
    const length=Math.hypot(a-x,b-z),du=(a-x)/length,dv=(b-z)/length;
    matrix.makeRotationY(p.yaw+Math.atan2(-dv,du)).scale(scale);
    for(let i=0;i<10;i++){
      const t=length/2+(i-4.5)*3;
      const u=x+du*t+dv*.28,v=z+dv*t-du*.28;
      matrix.setPosition(cx+c*u+s*v,y+paving,cz+c*v-s*u);
      addBench(owner,matrix,o);
    }
  }
  for(const basin of p.pools){
    const [a,b,d]=basin;
    if(a[1]!==37.4||b[1]!==37.4)continue;
    edge(a,b);
    if(b[0]===d[0])edge(b,d);
  }
}
// Inner and outer edges satisfy |u| + |v| = 36 and 38.5 respectively.
// Clip the mitres at the axes. Never extend an end under a satellite.
const walks=[-1,1].flatMap(k=>[
  [[0,36*k],[36,0],[38.5,0],[0,38.5*k]],
  [[0,36*k],[-18,18*k],[-19.25,19.25*k],[0,38.5*k]]
]);
function rim(basin){
  const lengths=basin.map(([x,z],i)=>{
    const [a,b]=basin[(i+1)%3];
    return Math.hypot(a-x,b-z);
  });
  const perimeter=lengths.reduce((a,b)=>a+b,0);
  const [x,z]=basin.reduce(([u,v],[a,b],i)=>{
    const w=lengths[(i+1)%3]/perimeter;
    return [u+a*w,v+b*w];
  },[0,0]);
  const [[a,b],[c,d]]=basin,r=Math.abs((x-a)*(d-b)-(z-b)*(c-a))/lengths[0];
  return (inset,h)=>basin.map(([u,v])=>[u+(x-u)*inset/r,h,v+(z-v)*inset/r]);
}
const plan={yaw:-.361,pyramids,pools};
// The reviewed footprint uses district axes, not the rotated courtyard grid.
plan.footprint=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>{
  const c=Math.cos(plan.yaw),s=Math.sin(plan.yaw),w=pyramids[0][2];
  return [w*(u*c+v*s),w*(v*c-u*s)];
});
export default plan;

export function covers(b,x,z){
  const ring=b.rim?.[0];if(!ring?.length)return false;
  const c=Math.cos(plan.yaw),s=Math.sin(plan.yaw);
  let l=Infinity,r=-Infinity,t=Infinity,d=-Infinity;
  for(const [u,v] of ring){
    const a=(u-x)*c-(v-z)*s,h=(u-x)*s+(v-z)*c;
    l=Math.min(l,a);r=Math.max(r,a);t=Math.min(t,h);d=Math.max(d,h);
  }
  return pyramids.some(([a,h,w])=>{
    const tol=w>10?5:2.3;
    return Math.max(Math.abs((l+r)/2-a),Math.abs((t+d)/2-h))<tol&&
      Math.max(Math.abs((r-l)/2-w),Math.abs((d-t)/2-w))<tol;
  });
}

// Cour Napoléon west entrance. Two rows of the actual diamond grid
// determine the rake and head. Level landing only, no below-grade link.
// https://www.louvre.fr/decouvrir/le-palais/une-pyramide-pour-symbole
// October 2025 photographs and fit assumptions in reviews/louvre-pyramid.md.
const bay=17.6/18,gate=-16*bay,half=4*bay,side=6*bay,deck=.16,stop=-6;
const jamb=1.02,head=2.34,travel=1.055;
const entrances=new WeakMap();
function entrance(root,p,bar,quad,tri,frame,glass){
  const dark=0x394147,trim=0x879197,clear=0xb4d3d8;
  const front=gate-.12;
  // The inclined edges return to the recessed glazed screen.
  for(const s of [-1,1]){
    const a=[-17.6,.22,s*side],b=[gate,2.62,s*half],c=[gate,deck,s*half];
    tri(glass,a,b,c,clear);
    tri(glass,a,c,[-17.6,deck,s*side],clear);
    bar(a,b,.132,dark);
    bar(c,b,.09,dark);
    const wing=(z,y)=>[gate,y,s*z];
    for(const [l,r] of [[jamb,2.04],[2.04,3.06],[3.06,half]]){
      quad(glass,wing(l,deck),wing(l,head),wing(r,head),wing(r,deck),clear);
      bar(wing(l,deck),wing(l,head),.058,dark);
    }
    bar(wing(jamb,deck+.06),wing(half,deck+.06),.09,trim);
    // Return the glass balustrade around the supported top landing.
    const u=gate+.1,v=s*side;
    quad(glass,[u,deck,v],[stop,deck,v],[stop,1.23,v],[u,1.23,v],clear);
    bar([u,1.23,v],[stop,1.23,v],.064,trim);
    quad(glass,[gate,deck,s*half],[u,deck,v],[u,1.23,v],[gate,1.23,s*half],clear);
    bar([gate,1.23,s*half],[u,1.23,v],.064,trim);
    for(let i=0;i<=6;i++){
      const x=u+(stop-u)*i/6;
      bar([x,deck,v],[x,1.23,v],.035,trim);
    }
  }
  quad(glass,[stop,deck,-side],[stop,deck,side],[stop,1.23,side],[stop,1.23,-side],clear);
  bar([stop,1.23,-side],[stop,1.23,side],.066,trim);
  for(let i=-3;i<=3;i++)bar([stop,deck,i*side/4],[stop,1.23,i*side/4],.035,trim);

  // The fascia itself carries the photographed museum lettering.
  const canvas=document.createElement('canvas');
  canvas.width=1536;canvas.height=64;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#303540';ctx.fillRect(0,0,1536,64);
  ctx.fillStyle='#ece6d9';ctx.font='bold 48px sans-serif';ctx.textAlign='center';
  Array.from('MUSÉE DU LOUVRE').forEach((ch,i)=>ctx.fillText(ch,768+(i-7)*74,51));
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const lintel=new T.Mesh(new T.BoxGeometry(.2,.28,half*2),new T.MeshLambertMaterial({map}));
  lintel.position.set(gate-.05,2.48,0);
  root.add(lintel);

  // The paired door motion is a fit. One transform drives the glazing,
  // metalwork and registered swept contacts, including after a rebase.
  const state={root,shift:0,contacts:[]};
  entrances.set(p,state);
  const metal=new T.MeshStandardMaterial({color:0x666d70,metalness:.43,roughness:.35});
  const pane=new T.MeshPhongMaterial({color:0xbad5db,transparent:true,opacity:.27,
    side:T.DoubleSide,depthWrite:false,forceSinglePass:true});
  const leaves=[-1,1].map(s=>{
    const leaf=new T.Group();
    leaf.name='Louvre · Pyramide · '+(s<0?'nord':'sud');
    const panel=new T.Mesh(new T.PlaneGeometry(jamb-.084,head-deck-.15),pane);
    panel.rotation.y=-Math.PI/2;panel.position.y=(head+deck)/2;
    panel.userData.glass=true;leaf.add(panel);
    function rail(y,z,w,h,d){
      const part=new T.Mesh(new T.BoxGeometry(w,h,d),metal);
      part.position.set(0,y,z);leaf.add(part);
    }
    for(const sign of [-1,1]){
      rail((head+deck)/2,sign*(jamb/2-.022),.065,head-deck,.042);
      rail(sign>0?head-.038:deck+.038,0,.064,.076,jamb-.086);
    }
    root.add(leaf);
    leaf.position.set(front,0,s*jamb/2);
    return leaf;
  });
  let phase=0,last=0,held=false;
  // Only the modeled deck behind the gate, excluding the outdoor apron.
  const landing={kind:'hall',x:gate,z:-side,w:stop-gate,d:2*side};
  const plans=[{building:'louvre-pyramide',id:'1',revision:1,floorLabel:'RDC',y:deck,
    estimated:true,trainingEligible:false,rooms:[landing],doors:[[gate,0,0,2*jamb]],furniture:[],
    features:[{kind:'exit',id:'west',publicEntry:true,x:gate,z:0,outdoors:true,to:[]}]}];
  root.userData.mapAt=(dx,dz,y)=>{
    if(Math.abs(y-deck)>.9)return;
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw),x=dx*c-dz*s,z=dx*s+dz*c;
    if(x<=gate||x>=stop||Math.abs(z)>=side)return;
    return {name:'Pyramide du Louvre',plans,id:'1',x,z,planAngle:-p.yaw,outline:true};
  };
  root.userData.animateHall=(x,z)=>{
    const dx=x-root.position.x,dz=z-root.position.z;
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
    const normal=Math.abs(dx*c-dz*s-front),lateral=Math.abs(dx*s+dz*c);
    held=normal<(held?3.6:3.1)&&lateral<(held?2.56:1.65);
    const now=performance.now(),dt=Math.min(.075,(now-last)*.001);last=now;
    const next=Math.max(0,Math.min(1,phase+dt*(held?2.05:-1.42)));
    if(next===phase)return;
    phase=next;state.shift=travel*phase*phase*(3-2*phase);
    leaves.forEach((leaf,i)=>{
      leaf.position.z=(i?1:-1)*(jamb/2+state.shift);
      state.contacts[i]?.(leaf.position.z);
    });
  };
}

// Denon side to the west landing. Clip the paving at the 38.5 m
// mitre and stop before the glazed satellite at v=42.03. Reuse these
// same polygons for foot contact. No slab crosses a basin or ramp.
const approach=[
  [[-40.5,37.4],[-1.1,37.4],[0,38.5],[-40.5,38.5]],
  [[0,38.5],[1.1,37.4],[41.3,37.4],[41.3,38.5]],
  [[-40.5,38.5],[41.3,38.5],[41.3,41.3],[-40.5,41.3]],
  [[-40.5,0],[-37.4,0],[-37.4,37.4],[-40.5,37.4]],
  [[-37.4,0],[-21,0],[-21,side],[-37.4,side]],
  [[37.4,1.1],[41.3,1.1],[41.3,37.4],[37.4,37.4]],
  [[38.5,0],[41.3,0],[41.3,1.1],[37.4,1.1]]
];

// Eastern fountain groups and smaller single plumes. Positions fitted
// to the mapped triangles, not to the camera. Reference views:
// zeit.de/reisen/2013-09/fs-paris-luftbild-von-oben
// commons.wikimedia.org/wiki/File:Cour_Napoléon_du_Louvre_(228021559).jpg
function fountains(root,coarse,tri,frame){
  const positions=[],flows=[];
  const turn=2*Math.PI;
  function spray(u,v,large){
    const radius=large?2.32:.77;
    const at=i=>[u+radius*Math.cos(i*turn/32),level+.007,v+radius*Math.sin(i*turn/32)];
    for(let i=0;i<32;i++)tri(frame,[u,level+.007,v],at(i),at(i+1),0x496766);
    const jets=large?17:3, drops=coarse?28:84;
    for(let j=0;j<jets;j++){
      const angle=turn*j/(jets-1),r=j===0?0:large?(j%2?1.22:.65):.16;
      const height=(large?4.9:1.85)*(j===0?1:.85-.19*r+.09*Math.sin(7*j));
      for(let i=0;i<drops;i++){
        const phase=(i+j*.37)/drops,fan=angle+i*2.4;
        positions.push(u+r*Math.cos(angle),level+.011,v+r*Math.sin(angle));
        flows.push(phase,height,.37*Math.cos(fan),.37*Math.sin(fan));
      }
    }
  }
  for(const k of [-1,1]){
    spray(26.77,26.77*k,true);
    spray(-19.25,29.88*k,false);
    spray(0,25.6*k,false);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('flow',new T.Float32BufferAttribute(flows,4));
  g.computeBoundingSphere();g.boundingSphere.radius+=6;
  // Ballistic droplets share one draw. Water stays visual, leaving the
  // stone coping as the only raised contact around each pool.
  const time={value:0};
  const mat=new T.PointsMaterial({color:0xe8f7fb,size:coarse ? .39 : .26,
    transparent:true,opacity:.64,depthWrite:false});
  mat.customProgramCacheKey=()=> 'cour-napoleon-spray-v1';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.jetTime=time;
    shader.vertexShader='attribute vec4 flow; uniform float jetTime;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float progress=fract(flow.x+jetTime*sqrt(9.81/(8.*flow.y)));
        transformed.y+=4.*flow.y*progress*(1.-progress);
        transformed.xz+=flow.zw*progress*(.6+progress);
      `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      diffuseColor.a*=1.-smoothstep(.12,.5,length(gl_PointCoord-.5));
    `);
  };
  const mist=new T.Points(g,mat);
  mist.onBeforeRender=()=>{time.value=performance.now()*.001};
  root.add(mist);
  return time;
}

export function sculpt(p,coarse){
  const root=new T.Group(),frame=[[],[]],glass=[[],[]],col=new T.Color();
  const silver=0x9caeb6,edge=0x5c727e,stone=0xd5c9b3;
  function tri(group,a,b,c,k){
    group[0].push(...a,...b,...c);col.set(k);
    for(let i=0;i<3;i++)group[1].push(col.r,col.g,col.b);
  }
  function quad(group,a,b,c,d,k){tri(group,a,b,c,k);tri(group,c,d,a,k)}
  function bar(a,b,width,k){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
    const t=new T.Vector3(Math.abs(v.y)>.95?1:0,Math.abs(v.y)>.95?0:1,0).cross(v).normalize();
    const l=v.clone().cross(t);
    const sides=[t,l,t.clone().negate(),l.clone().negate()].map(n=>n.multiplyScalar(width*.68).toArray());
    const at=(a,i)=>a.map((e,j)=>e+sides[i%4][j]);
    for(let i=0;i<4;i++)quad(frame,at(a,i),at(a,i+1),at(b,i+1),at(b,i),k);
  }
  for(const [x,z,w,height,n] of p.pyramids){
    const base=.22;
    for(let f=0;f<4;f++){
      const [nx,nz]=[[-1,0],[0,1],[1,0],[0,-1]][f];
      const door=n===18&&f===0;
      const at=(u,j,offset=0)=>{
        const q=w*(1-j/n)+offset;
        return [x+nx*q+nz*u*w/n,base+height*j/n,z+nz*q-nx*u*w/n];
      };
      // Diamond centres alternate by half a pane. The visible lattice is a
      // set of continuous diagonals, independent of pixel resolution.
      for(let i=-n+1;i<n;i+=2){
        if(door&&Math.abs(i)<6)continue;
        tri(glass,at(i-1,0),at(i+1,0),at(i,1),0x9bc4ca);
      }
      for(let j=1;j<n;j++)for(let u=-n+j+1;u<n-j;u+=2){
        const k=[0xa4c8ce,0xadced1,0x99bcc8,0xabc6d3][(f*3+j*5+u*3)&3];
        if(door&&j===1&&Math.abs(u)<=4)continue;
        if(door&&j===2&&Math.abs(u)<=3){
          tri(glass,at(u-1,j),at(u+1,j),at(u,j+1),k);
          continue;
        }
        quad(glass,at(u,j-1),at(u+1,j),at(u,j+1),at(u-1,j),k);
      }
      for(let i=0;i<n;i++)for(const sign of [-1,1]){
        const u=sign*(-n+2*i),end=n-i;
        const begin=door&&i>=7&&i<=11?(i===11?1:2):0;
        const point=(j,t)=>at(u+sign*j+t,j,.026);
        const a=i===0?.094:.043;
        quad(frame,point(begin,-a),point(begin,a),point(end,a),point(end,-a),i%3?edge:silver);
        if(n===18&&i%3===0)
          bar(at(u+sign*begin,begin,-.24),at(u+sign*end,end,-.24),.082,edge);
      }
      bar(at(-n,0),at(0,n),.14,silver);
      const foot=(j,h)=>{const a=at(j,0);a[1]=h;return a};
      for(const [l,r] of door?[[-n,-6],[6,n]]:[[-n,n]]){
        quad(frame,foot(l,-1.8),foot(r,-1.8),at(r,0),at(l,0),edge);
        bar(at(l,0),at(r,0),.17,silver);
      }
      if(door)entrance(root,p,bar,quad,tri,frame,glass);
    }
    const floor=(l,r,t,b)=>quad(frame,[l,deck,t],[l,deck,b],[r,deck,b],[r,deck,t],0x485564);
    if(n===18){
      floor(stop,w,-w,w);
      floor(-w,stop,-w,-side);floor(-w,stop,side,w);
    }else floor(x-w,x+w,z-w,z+w);
  }
  // One opaque batch for the stone. UVs use metres so the paving rhythm
  // carries through the midpoint of a walk and the ends meet on a mitre.
  const vertices=[],uv=[],colors=[];
  function stoneFace(a,b,c,d,t,project){
    col.set(t);
    for(const v of [a,b,c,a,c,d]){
      vertices.push(...v);colors.push(col.r,col.g,col.b);
      uv.push(...project(v));
    }
  }
  stoneFace([-19,deck,-side],[-19,deck,side],[stop,deck,side],[stop,deck,-side],
    0xc3bcb1,([u,,v])=>[u,v]);
  // Feather the existing 16 cm plinth into the approach over two metres.
  stoneFace([-21,0,-side],[-21,0,side],[-19,deck,side],[-19,deck,-side],
    0xc3bcb1,([u,,v])=>[u,v]);
  for(const k of [-side,side]){
    tri(frame,[-21,0,k],[-19,deck,k],[-19,0,k],stone);
    quad(frame,[-19,0,k],[-19,deck,k],[-p.pyramids[0][2],deck,k],[-p.pyramids[0][2],0,k],stone);
  }
  // Slab courses stay in the courtyard frame across every mitre.
  for(const section of approach){
    const surface=section.map(([u,v])=>[u,paving,v]);
    stoneFace(...surface,0xb6b0a6,([u,,v])=>[u,v]);
  }
  const clock=fountains(root,coarse,tri,frame),waterVertices=[];
  for(const walk of walks){
    const sign=Math.sign(walk[1][0]*walk[0][1]),scale=Math.SQRT1_2;
    const surface=walk.map(([u,v])=>[u,paving,v]);
    stoneFace(...surface,0xbeb9b1,([u,,v])=>[(u-sign*v)*scale,
      (Math.abs(u)+Math.abs(v)-36)*scale]);
    for(let i=0;i<4;i++){
      const a=surface[i],b=surface[(i+1)%4];
      quad(frame,a,b,[b[0],-.88,b[2]],[a[0],-.88,a[2]],0x756f68);
    }
  }
  for(const basin of p.pools){
    const ring=rim(basin),water=ring(coping,level);
    for(const point of water)waterVertices.push(...point);
    // Dark rolled nose, a lighter crown and a short reveal down to water.
    const profile=[
      [.078,-1.36],[.078,paving+.10],[.035,paving+.135],[.008,paving+.19],
      [0,lip-.19],[.014,lip-.117],[.056,lip-.056],[.117,lip-.014],
      [.19,lip],[coping-.035,lip],[coping,lip-.025],[coping,level]
    ];
    const rims=profile.map(([inset,h])=>ring(inset,h));
    for(let i=0;i<3;i++){
      const j=(i+1)%3,[x,z]=basin[i],[a,b]=basin[j],len=Math.hypot(a-x,b-z);
      const project=([u,h,v])=>[((u-x)*(a-x)+(v-z)*(b-z))/len,
        Math.abs((v-z)*(a-x)-(u-x)*(b-z))/len+h-.5];
      for(let k=1;k<rims.length;k++){
        const prev=rims[k-1],next=rims[k];
        stoneFace(prev[i],prev[j],next[j],next[i],k<4?0x292931:k===9?0x666670:k===11?0x383939:0x535461,project);
      }
      const near=ring(coping+.012,level+.002),far=ring(coping+.05,level+.002);
      quad(frame,near[i],near[j],far[j],far[i],0x92b4af);
    }
  }
  // All seven water surfaces share one draw and the spray clock. Small
  // wavelets break up the sky highlight without a reflection pass.
  const surface=new T.BufferGeometry();
  surface.setAttribute('position',new T.Float32BufferAttribute(waterVertices,3));
  surface.computeVertexNormals();
  const waterMat=new T.MeshPhongMaterial({color:0x839c92,side:T.DoubleSide,
    specular:0x899baf,shininess:67});
  waterMat.customProgramCacheKey=()=> 'cour-napoleon-water-1';
  waterMat.onBeforeCompile=shader=>{
    shader.uniforms.basinTime=clock;
    shader.vertexShader='varying vec2 basinUv;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n basinUv = position.xz;');
    shader.fragmentShader='varying vec2 basinUv; uniform float basinTime;\n'+
      shader.fragmentShader.replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec2 q=basinUv;
        float t=basinTime;
        float wave=sin(dot(q,vec2(4.,7.))-t*2.1);
        vec2 ripple=sin(vec2(dot(q,vec2(13.,-8.)),dot(q,vec2(6.,19.)))+
                        vec2(t*2.4,-t*3.)+wave);
        float detail=1.-smoothstep(.04,.2,length(fwidth(q)));
        normal=normalize(normal+mat3(viewMatrix)*vec3(ripple.x,0.,ripple.y)*.065*detail);
        float sky=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.44,.55,.61),sky*.72);
      `);
  };
  const sheet=new T.Mesh(surface,waterMat);
  sheet.receiveShadow=true;
  root.add(sheet);
  // Two longitudinal slab rows, tight cross joints and flecked coping.
  const geo=new T.BufferGeometry();
  for(const [key,data,n] of [['position',vertices,3],['color',colors,3],['uv',uv,2]])
    geo.setAttribute(key,new T.Float32BufferAttribute(data,n));
  geo.computeVertexNormals();
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.73});
  material.customProgramCacheKey=()=> 'cour-napoleon-stone-1';
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 courtUv;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n courtUv = uv;');
    shader.fragmentShader='varying vec2 courtUv;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 unit=courtUv / vec2(1.17,.88388);
      vec2 width=max(fwidth(unit),vec2(.0001));
      vec2 seams=abs(fract(unit+.5)-.5)/width;
      float joint=1.-smoothstep(.0,.84,min(seams.x,seams.y));
      float fade=1.-smoothstep(.08,.44,max(width.x,width.y));
      float variation=fract(sin(dot(floor(unit),vec2(13.87,87.53)))*317.5);
      float grain=fract(sin(dot(floor(courtUv*134.),vec2(18.53,9.42)))*781.73);
      diffuseColor.rgb*=1.+fade*((variation-.5)*.135-.35*joint)
        +(grain-.5)*.24*(1.-smoothstep(.003,.018,max(width.x,width.y)));
    `);
  };
  const pavingMesh=new T.Mesh(geo,material);
  pavingMesh.name='Cour Napoléon · basin coping and diagonal walks';
  pavingMesh.receiveShadow=true;root.add(pavingMesh);
  for(const data of [frame,glass]){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(data[0],3));
    g.setAttribute('color',new T.Float32BufferAttribute(data[1],3));
    g.computeVertexNormals();g.computeBoundingSphere();
    const mat=data===frame?new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}):
      new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,
        depthWrite:false,opacity:.59,specular:0x252c31,shininess:23,emissive:0x172532});
    mat.forceSinglePass=true;
    const mesh=new T.Mesh(g,mat);
    mesh.receiveShadow=data===frame;root.add(mesh);
  }
  root.rotation.y=p.yaw;return root;
}

export function contacts(p,solids,o,cx,cz,y){
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
  for(const [u,v,w,h] of p.pyramids){
    const x=o.x+cx+u*c+v*s,z=o.z+cz+v*c-u*s,base=o.y+y+.22;
    const topAt=(a,b)=>{
      const X=(a-x)*c-(b-z)*s,Z=(a-x)*s+(b-z)*c;
      return base+h*Math.max(0,1-Math.max(Math.abs(X),Math.abs(Z))/w);
    };
    if(w!==17.6){
      // Keep the glass slope solid without offering a vertical grip at its square bounds.
      solids.add(box(x,z,w,w,p.yaw,base-2,base+h,'wall',{sampleTop:topAt,noGrip:true}));
      continue;
    }
    const add=(u,v,hx,hz,lo,hi,more)=>solids.add(box(x+u*c+v*s,z-u*s+v*c,
      hx,hz,p.yaw,o.y+y+lo,o.y+y+hi,'smooth',{noGrip:true,...more}));
    // Split the original volume at the landing. Only the inclined roof
    // remains above the walk, so its top cannot lift someone underneath.
    const volume=(l,r,t,b)=>add((l+r)/2,(t+b)/2,(r-l)/2,(b-t)/2,-1.78,h+.22,{sampleTop:topAt});
    volume(stop,w,-w,w);
    for(const k of [-1,1]){
      volume(-w,stop,k<0?-w:side,k<0?-side:w);
      add(gate,k*(half+jamb)/2,.05,(half-jamb)/2,deck,2.62);
      add(gate+.05,k*(side+half)/2,.055,(side-half)/2,deck,1.23);
      // Glass return in plan, from the foot of the rake to the jamb.
      const a=(gate-w)/2,b=k*(side+half)/2;
      solids.add(box(x+a*c+b*s,z-a*s+b*c,Math.SQRT2*bay,.05,
        p.yaw+k*Math.PI/4,o.y+y+deck,o.y+y+2.62,'smooth',{noGrip:true}));
    }
    solids.add(box(x+(gate+stop)*c/2,z-(gate+stop)*s/2,(stop-gate)/2,side,
      p.yaw,o.y+y+2.4,base+h,'roof',{sampleTop:topAt,noGrip:true}));
    add((stop-19)/2,0,(stop+19)/2,side,-.42,deck);
    solids.add(box(x-20*c,z+20*s,side,1,p.yaw+Math.PI/2,o.y+y-.42,o.y+y,
      'smooth',{tilt:deck,thick:.42,noGrip:true}));
    add(gate-.05,0,.1,half,head,2.62);
    const state=entrances.get(p);
    if(state)state.contacts=[-1,1].map(k=>{
      const u=gate-.12;
      const q=add(u,0,.034,jamb/2,deck,head,{sweepRadius:2.25});
      const place=v=>{q.x=x+u*c+v*s;q.z=z-u*s+v*c};
      place(k*(jamb/2+state.shift));
      return place;
    });
  }
  seatEdges(p,o,cx,cz,y);
  // These low contacts end at the visible edges. A rectangular collider
  // over the whole basin would also cover the neighbouring crossing.
  function patch(points,h){
    const ring=points.map(([u,v])=>[o.x+cx+c*u+s*v,o.z+cz+c*v-s*u]);
    const xs=ring.map(a=>a[0]),zs=ring.map(a=>a[1]);
    const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs);
    function footprint(x,z){
      let inside=false;
      for(let i=0,j=ring.length-1;i<ring.length;j=i++){
        const [a,d]=ring[i],[m,n]=ring[j];
        if((d>z)!==(n>z)&&x<(m-a)*(z-d)/(n-d)+a)inside=!inside;
      }
      return inside;
    }
    // If streamed terrain falls below an edge, resolve toward the actual
    // diagonal rather than ejecting the walker to a bounding-box side.
    const winding=Math.sign(ring.reduce((sum,[x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length];
      return sum+x*v-z*u;
    },0));
    function boundary(x,z){
      let best=Infinity,result;
      for(let i=0;i<ring.length;i++){
        const [a,d]=ring[i],[m,n]=ring[(i+1)%ring.length],dx=m-a,dz=n-d;
        const l=dx*dx+dz*dz;
        if(l<1e-8)continue;
        const k=Math.max(0,Math.min(1,((x-a)*dx+(z-d)*dz)/l));
        const px=a+k*dx,pz=d+k*dz,dist=(px-x)**2+(pz-z)**2;
        if(dist>=best)continue;
        const f=winding/Math.sqrt(l);
        result={x:px,z:pz,nx:dz*f,nz:-dx*f};best=dist;
      }
      return result;
    }
    solids.add(box((l+r)/2,(t+b)/2,(r-l)/2,(b-t)/2,0,o.y+y-.88,o.y+y+h,'smooth',{footprint,boundary,noGrip:true}));
  }
  for(const section of approach)patch(section,paving);
  for(const walk of walks)patch(walk,paving);
  for(const basin of p.pools){
    const inner=rim(basin)(coping,lip).map(([u,,v])=>[u,v]);
    for(let i=0;i<3;i++){
      const j=(i+1)%3;
      patch([basin[i],basin[j],inner[j],inner[i]],lip);
    }
  }
}
