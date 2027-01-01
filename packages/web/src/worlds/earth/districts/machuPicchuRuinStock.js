// © OpenStreetMap contributors, way 844988173 (building=ruins).
// Tier 3. Surviving course heights are inferred. Retain the terrain as the floor.
import {preserved} from './handmade.js';
import {draw} from './machuPicchuAshlar.js';

// OSM building=ruins. Tile centroid (microdegrees) → way, local axis,
// half-width and half-depth in metres. Excludes authored visits and irregular rings.
const ruins=new Map([
  ['-13162897,-72544959',[844988173,Math.atan2(-.0000437,.0000825*Math.cos(13.163*Math.PI/180)),5.09,3.48]],
  ["-13163773,-72544905",[844863620, -0.531724, 5.73, 3.39]],
  ["-13163613,-72545254",[844865407, 2.432966, 2.78, 5.25]],
  ["-13163755,-72545238",[844865408, 0.915101, 4.77, 5.58]],
  ["-13163204,-72544744",[844865409, 1.012197, 2.74, 3.39]],
  ["-13163167,-72544648",[844865410, 1.107149, 2.6, 4.16]],
  ["-13163120,-72544488",[844865411, 1.3633, 5.62, 2.19]],
  ["-13163268,-72544667",[844865413, 1.138389, 4.29, 5.14]],
  ["-13163290,-72544774",[844865417, 1.107149, 3.25, 3.51]],
  ["-13163368,-72544735",[844865418, 1.107149, 3.19, 3.38]],
  ["-13162922,-72545055",[844988151, 1.126377, 6.76, 2.99]],
  ["-13162986,-72544802",[844988152, -0.507099, 2.8, 3.84]],
  ["-13162921,-72544849",[844988153, 1.05165, 2.47, 2.67]],
  ["-13163065,-72544866",[844988155, 1.107149, 2.67, 4.16]],
  ["-13163022,-72544629",[844988159, 0.463648, 1.89, 6.37]],
  ["-13162789,-72544907",[844988185, -0.394791, 3.91, 6.32]],
  ["-13164283,-72545023",[844863628, 1.267911, 4.87, 1.2]],
  ["-13164147,-72545031",[844863629, -1.907471, 6.16, 2.76]],
  ["-13164264,-72544990",[844863630, 1.180189, 5.29, 2.89]],
  ["-13162879,-72544591",[844988158, -1.418147, 7.5, 2.37]],
  ["-13162820,-72545023",[844988182, -2.007423, 4.81, 1.83]],
  ["-13162752,-72544750",[844988160, -1.965587, 3.78, 2.48]],
  ["-13162668,-72544787",[844988161, 1.176005, 3.78, 2.48]],
  ["-13162731,-72544696",[844988162, -1.965587, 3.78, 2.48]],
  ["-13162646,-72544732",[844988163, 1.203622, 3.97, 2.4]],
  ["-13162699,-72544640",[844988164, -1.837048, 3.17, 2.15]],
  ["-13162628,-72544667",[844988165, 1.144169, 3.38, 2.15]],
  ["-13162405,-72544790",[844988166, 0.982794, 3.14, 2.74]],
  ["-13162491,-72544730",[844988167, -2.137526, 3.71, 2.46]],
  ["-13162483,-72544836",[844988168, 1.022247, 12.27, 4.44]],
  ["-13162363,-72545053",[844988169, 0.868539, 4.95, 3.31]],
  ["-13162405,-72545262",[844988171, 0.851966, 3.09, 2.68]],
  ["-13162534,-72545118",[844988174, -0.463648, 5.01, 3.71]],
  ["-13162627,-72545106",[844988175, 1.165905, 4.43, 1.95]],
  ["-13162689,-72545080",[844988180, 1.19029, 3.13, 1.94]],
  ["-13162756,-72545053",[844988181, 1.19029, 3.0, 1.89]],
  ["-13162559,-72545004",[844988183, -1.989021, 5.73, 3.78]],
]);

// Skewed enclosures require separate wall bearings. Offsets are metres
// relative to the vector centroid. Reject replacement or simplified rings.
const skew=new Map([
  // Eastern quarter and upper terraces. OSM building=ruins matched to
  // OpenFreeMap 20261227. The long-side passages are inferred from the
  // footprint, not surveyed doors. Preserve the ground inside each court.
  ["-13162174,-72545173",[844988170,[[-7.85,-2.76],[-3.78,-7.41],[7.85,2.47],[3.78,7.7]],true]],
  ["-13162671,-72544956",[844988184,[[-1.16,6.98],[-5.81,-4.07],[1.16,-6.98],[5.81,4.07]],true]],
  ["-13162979,-72544929",[844988154,[[-6.98,-0.58],[2.91,-6.4],[6.98,0.58],[-2.91,6.4]],true]],
  ["-13163671,-72544440",[844865422,[[-5.96,3.78],[1.6,-6.69],[5.67,-3.78],[-1.31,6.69]],true]],
  ["-13163912,-72544068",[844863609,[[0.87,-3.78],[4.36,-0.87],[-0.87,3.78],[-4.36,0.87]],true]],
  ["-13164883,-72543634",[844863663,[[-2.62,-4.94],[5.52,0.87],[2.62,4.94],[-5.52,-0.87]],true]],
  ["-13164925,-72543685",[844863662,[[-1.74,-4.94],[5.23,0.29],[1.74,4.94],[-5.23,-0.29]],true]],
  ["-13164819,-72543553",[844863664,[[-6.11,-1.31],[-3.2,-5.38],[6.11,1.6],[3.2,5.09]],true]],
  ["-13164787,-72543506",[844863665,[[-3.63,-5.23],[6.25,1.74],[3.34,5.23],[-5.96,-1.74]],true]],
  ["-13164162,-72544371",[844863614,[[-0.58,6.11],[-5.81,1.45],[0.58,-6.11],[5.81,-1.45]],true]],
  ["-13163938,-72544145",[844863610,[[2.18,5.52],[-6.54,-1.45],[-2.47,-6.11],[6.83,2.04]],true]],
  ["-13163857,-72544125",[844988189,[[-4.07,1.74],[0.58,-4.65],[4.07,-1.74],[-0.58,4.65]],true]],
  ["-13163806,-72544189",[844988187,[[-6.4,2.76],[-1.16,-8.87],[6.98,-1.89],[0.58,8]],true]],
  ["-13163721,-72544299",[844865423,[[-4.94,3.49],[0.29,-5.81],[4.36,-3.49],[0.29,5.81]],true]],
  ["-13163816,-72544351",[844865424,[[-5.09,3.92],[0.73,-6.54],[4.8,-3.63],[-0.44,6.25]],true]],
  ["-13163951,-72544337",[844863611,[[-3.2,1.16],[-0.29,-3.49],[3.2,-1.16],[0.29,3.49]],true]],
  ["-13163896,-72544241",[844988188,[[-5.96,2.62],[-0.73,-7.27],[6.25,-2.04],[0.44,6.69]],true]],
  ["-13164002,-72544264",[844863607,[[-5.23,-1.02],[-2.91,-5.09],[5.23,1.31],[2.91,4.8]],true]],
  ["-13164070,-72544417",[844863613,[[-5.52,-0.44],[-2.04,-5.67],[5.52,0.73],[2.04,5.38]],true]],
  ["-13163972,-72544414",[844863612,[[-5.23,-0.58],[-2.91,-4.65],[5.23,0.58],[2.91,4.65]],true]],
  ["-13163747,-72544485",[844988194,[[3.63,0],[1.31,3.49],[-3.92,0],[-1.02,-3.49]],true]],

  ["-13162304,-72545265",[844988172, [[-6.69, 1.89], [1.45, -6.83], [6.69, -1.6], [-1.45, 6.54]]]],
  ["-13164316,-72544709",[844863646, [[-4.07, -2.91], [1.74, -4.65], [4.07, 2.91], [-1.74, 4.65]]]],
  ["-13163240,-72544476",[844865412,[[0.87, -5.23], [2.04, 5.23], [-0.87, 5.23], [-2.04, -5.23]]]],
  ["-13163148,-72544569",[844865414,[[1.02, -6.54], [3.34, 5.09], [-0.73, 6.83], [-3.63, -5.38]]]],
  ["-13163354,-72544630",[844865416,[[4.8, 3.05], [-1.02, 5.38], [-5.09, -2.76], [1.31, -5.67]]]],
  ["-13162593,-72545179",[844988150,[[-0.29, -4.65], [3.78, 2.33], [0.29, 4.65], [-3.78, -2.33]]]],
  ["-13162875,-72544671",[844988156,[[-2.47, -5.23], [3.34, -9.3], [2.76, 7.56], [-3.63, 6.98]]]],
  ["-13162569,-72544864",[844989024,[[3.34, 4.36], [1.6, 5.52], [-3.63, -4.36], [-1.31, -5.52]]]],
]);
function enclosure(h,way,outline,passage=false){
  const X=h.x,Z=h.z,id='w'+way,unit=.245,half=.25;
  const ring=h.rim[0];
  if(!outline.every(([u,v])=>ring.some(([x,z])=>Math.hypot(x-X-u,z-Z-v)<.2)))return;
  const walls=ring.map(([x,z],i)=>{
    const [u,v]=ring[(i+1)%4],length=Math.hypot(u-x,v-z);
    const c=(u-x)/length,s=(v-z)/length;
    // Offset toward the centroid so the rampart stays inside the plot.
    const inset=Math.sign(c*(Z-z)-s*(X-x))*half;
    return {x:x-s*inset,z:z+c*inset,c,s,length,angle:Math.atan2(s,c)};
  });
  // Use the same missing stone courses for drawing, contact and route checks.
  const front=passage?walls.reduce((a,b)=>a.length>b.length?a:b):null;
  if(front){
    const count=Math.ceil(front.length/.67),step=front.length/count;
    const gap=Math.min(count-2,Math.ceil(1.65/step));
    const first=Math.floor((count-gap)/2);
    front.opening=[first*step,(first+gap)*step];
  }
  const open=(w,t)=>w.opening&&t>w.opening[0]&&t<w.opening[1];
  let built=false;
  function build(ground,offset,store,solid){
    for(const w of walls){
      const count=Math.ceil(w.length/.67),step=w.length/count;
      w.floor=ground(w.x,w.z);w.blocks=[];
      for(let i=0;i<count;i++){
        const l=i*step,r=l+step,t=l+step/2;
        if(open(w,t))continue;
        const x=w.x+w.c*t,z=w.z+w.s*t,y=ground(x,z)-w.floor;
        const start=Math.floor(y/unit)-1,end=Math.round(y/unit)+4+Math.round(1.35*Math.sin(t+way));
        if(store)store.add(solid(x+offset.x,z+offset.z,step/2,half,-w.angle,
          w.floor+offset.y+start*unit,w.floor+offset.y+end*unit,'smooth',{noGrip:true}));
        for(let j=start;j<end;j++){
          const tilt=.021*Math.sin(way+i*3+j*7);
          w.blocks.push({l,r,left:l+tilt,right:r+tilt,z:0,d:half*2,bottom:j*unit,
            top:(j+1)*unit,shade:.92+tilt*4,fieldstone:true});
        }
      }
    }
    built=true;
  }
  const campusArt={id,detailTier:3,wall(){},splitContact:()=>true,
    blockedAt(x,z){return walls.some(w=>{
      const dx=x-w.x,dz=z-w.z,t=dx*w.c+dz*w.s;
      return t>=0&&t<=w.length&&!open(w,t)&&Math.abs(dz*w.c-dx*w.s)<=half;
    })},
    roof(b){
      b.faces.length=0;
      const y=b.base-15;
      return {clipped:true,height:()=>y,contactBounds:{underside:y-.2,top:y}};
    },
    interior(b,{ground,offset,store,solid}){build(ground,offset,store,solid)},
    drawElevation(b,{i,parent,T}){
      if(i===0){
        if(!built)build(()=>b.base);
        for(const w of walls)draw(id,w.angle,0,0,T,parent,w.x,w.z,w.floor,w.blocks);
      }
      return true;
    }};
  Object.assign(h,{campusArt,detailTier:3,coverageTier:3,height:5*unit,levels:1,
    pitched:false,unknown:false,shape:'flat',roofHeight:0,fittings:null,anchor:null,outlets:[],doors:[]});
}

export function apply(data,frame,i,j){
  if(i!==4890||j!==8796)return;
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length!==4||
       preserved(h)||h.detailTier===2||h.coverageTier===2||
       h.authored||h.claimed||h.model||h.profile||h.campusArt||h.part||h.lift||
       h.name||h.mappedEntry||h.landmark||h.plan||h.edited||h.reviewedShell)continue;
    const {x:X,z:Z}=h;
    const [lat,lon]=frame.coords(X,Z);
    const key=Math.round(lat*1e6)+','+Math.round(lon*1e6);
    if(key==='-13165306,-72544251'){
      if(h.unknown&&!h.previewPart&&!h.roofHeight&&!h.owner&&!h.reserved)overlookShelter(h);
      continue;
    }
    const edges=skew.get(key);
    if(edges){enclosure(h,...edges);continue}
    const entry=ruins.get(key);
    if(!entry)continue;
    const [way,angle,width,depth]=entry,id='w'+way;
    if(Math.abs(h.size-4*width*depth)>2)continue;
    const c=Math.cos(angle),s=Math.sin(angle);
    const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)];
    const world=(x,z)=>[X+c*x-s*z,Z+s*x+c*z];
    const rim=h.rim[0].map(p=>local(...p));
    if(!rim.every(([x,z])=>Math.abs(Math.abs(x)-width)<.85&&Math.abs(Math.abs(z)-depth)<.85))continue;
    const w=rim.reduce((a,p)=>a+Math.abs(p[0]),0)/4;
    const d=rim.reduce((a,p)=>a+Math.abs(p[1]),0)/4;
    const half=.29,unit=.245;
    let blocks,floor;
    function build(ground,offset,store,solid){
      floor=ground(X,Z);
      blocks=[];
      let seed=way;
      const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      for(const alongSide of [false,true])for(const side of [-1,1]){
        const span=alongSide?d-2*half:w,at=side*((alongSide?w:d)-half);
        const count=Math.round(2*span/.62);
        for(let k=0;k<count;k++){
          const l=-span+2*span*k/count,r=-span+2*span*(k+1)/count,t=(l+r)/2;
          const [u,v]=alongSide?world(at,t):world(t,at);
          const grade=ground(u,v)-floor;
          const bottom=Math.floor(grade/unit)-1;
          const top=Math.round(grade/unit)+3+Math.round(1.5*Math.sin(t+side)+rand());
          if(offset&&store){
            const a=(r-l)/2,y=floor+offset.y;
            store.add(solid(u+offset.x,v+offset.z,alongSide?half:a,alongSide?a:half,
              -angle,y+bottom*unit,y+top*unit,'smooth',{noGrip:true}));
          }
          for(let row=bottom;row<top;row++){
            const tilt=(rand()-.5)*.05;
            blocks.push({l,r,left:l+tilt,right:r+tilt,z:at,d:2*half-.035*rand(),
              bottom:row*unit,top:(row+1)*unit,shade:.84+.22*rand(),alongSide,fieldstone:true});
          }
        }
      }
    }
    const campusArt={id,detailTier:3,wall(){},splitContact:()=>true,
      blockedAt(u,v){
        const [x,z]=local(u,v),edge=Math.min(w-Math.abs(x),d-Math.abs(z));
        return edge>=0&&edge<=2*half;
      },
      roof(b){
        b.faces.length=0;
        const y=b.base-15;
        return {clipped:true,height:()=>y,contactBounds:{underside:y-.2,top:y}};
      },
      interior(b,{ground,offset,store,solid}){build(ground,offset,store,solid)},
      drawElevation(b,{i,parent,T}){
        if(i===0){
          if(!blocks)build(()=>b.base);
          draw(id,angle,0,0,T,parent,X,Z,floor,blocks);
        }
        return true;
      }};
    Object.assign(h,{campusArt,detailTier:3,coverageTier:3,height:5*unit,levels:1,
      pitched:false,unknown:false,shape:'flat',roofHeight:0,fittings:null,anchor:null,outlets:[],doors:[]});
  }
}

// OSM way 480263540 is a roofed footprint by the viewpoint, not tagged
// as a ruin. Infer an open timber shelter with bundled grass eaves from
// the adjacent terrace architecture. Keep the sloping ground walkable.
function overlookShelter(h){
  const id='w480263540',X=h.x,Z=h.z,angle=Math.atan2(1,8);
  const c=Math.cos(angle),s=Math.sin(angle);
  const local=(x,z)=>[c*(x-X)+s*(z-Z),c*(z-Z)-s*(x-X)];
  const rim=h.rim[0].map(p=>local(...p));
  if(!rim.every(([x,z])=>Math.abs(Math.abs(x)-2.34)<.18&&Math.abs(Math.abs(z)-2.92)<.12))return;
  const posts=[-2,2].flatMap(x=>[-2.58,0,2.58].map(z=>({x,z,u:X+c*x-s*z,v:Z+s*x+c*z})));
  let floor;
  function joinery(T,face){
    const wood=new T.Color('#795236'),reed=new T.Color('#b08a4c');
    function timber(x,z,w,d,b,t){
      const ring=y=>[[x-w,y,z-d],[x+w,y,z-d],[x+w,y,z+d],[x-w,y,z+d]];
      const a=ring(b),r=ring(t);
      for(let i=0;i<4;i++){const j=(i+1)%4;face(a[i],a[j],r[j],r[i],wood)}
      face(...r,wood);face(...a,wood);
    }
    for(const p of posts)timber(p.x,p.z,.115,.115,(p.base??-.6)-.24,2.88);
    for(const z of [-2.58,0,2.58])timber(0,z,2.44,.095,2.73,2.92);
    timber(0,0,.105,3.15,4.38,4.58);
    for(const side of [-1,1]){
      timber(2*side,0,.11,3.1,2.89,3.08);
      const pt=(x,z,dy)=>[side*x,4.57-.74*x+dy,z];
      face(pt(0,-3.18,0),pt(0,3.18,0),pt(2.6,3.18,0),pt(2.6,-3.18,0),wood);
      for(let k=0;k<48;k++){
        const z=-3.18+k*.1325,r=z+.1325,end=2.64+.042*Math.sin(k*23);
        const tint=reed.clone().multiplyScalar(.88+.13*Math.cos(k*7));
        for(let row=0;row<4;row++){
          const a=row*.65,b=row===3?end:a+.71;
          face(pt(a,z,.13),pt(a,r,.13),pt(b,r,.21),pt(b,z,.21),tint);
          face(pt(b,z,.21),pt(b,r,.21),pt(b,r,0),pt(b,z,0),tint);
          for(const edge of [z,r])if(Math.abs(edge)>3.17)
            face(pt(a,edge,0),pt(a,edge,.13),pt(b,edge,.21),pt(b,edge,0),tint);
        }
      }
    }
  }
  const campusArt={id,detailTier:3,wall(){},splitContact:()=>true,
    blockedAt(u,v){
      const [x,z]=local(u,v);
      return posts.some(p=>Math.abs(p.x-x)<.115&&Math.abs(p.z-z)<.115);
    },
    interior(b,{ground,offset,store,solid}){
      const heights=posts.map(p=>ground(p.u,p.v));
      floor=Math.max(...heights);
      posts.forEach((p,k)=>{
        p.base=heights[k]-floor;
        if(store&&offset)store.add(solid(p.u+offset.x,p.v+offset.z,.115,.115,-angle,
          heights[k]+offset.y-.24,floor+offset.y+2.88,'smooth',{noGrip:true}));
      });
    },
    roof(b){
      b.faces.length=0;
      const top=(floor??b.base)+4.73;
      return {clipped:true,height:(x,z)=>top-.74*Math.abs(local(x,z)[0]),
        contactBounds:{underside:top-2,top}};
    },
    drawElevation(b,{i,parent,T}){
      if(!i)draw(id,angle,0,0,T,parent,X,Z,floor??b.base,[],null,joinery);
      return true;
    }};
  Object.assign(h,{campusArt,detailTier:3,coverageTier:3,height:4.73,levels:1,
    pitched:false,unknown:false,shape:'flat',roofHeight:0,fittings:null,anchor:null,outlets:[],doors:[]});
}
