// Caltech walking tour (Summer 2024), pp. 2, 3 and 9.
// https://thisis.caltech.edu/documents/33801/Walking_Tour_Revision-Summer-2024-booklet.pdf
// OpenFreeMap 14/2815/6537, Dec 20 2026. Keep the streamed footprints,
// including Caltech Hall's octagonal east end. Estimated exterior finishes.
// Recesses are opaque. Beckman's south bay opens to a provisional hall.
import {parsons} from './caltechParsons.js';
import {baxter} from './caltechBaxter.js';
import {dabneyGarden} from './caltechDabney.js';
import {lookoutRoom,lookoutWindows} from './caltechLookout.js';
import {recessWalks,coveredWalk,hallLanding} from './caltechArcades.js';
import {hall9,hallFrame} from './caltechHallPlan.js';
import {mountLights} from './beckmanLights.js';
import {beckman} from './beckmanInterior.js';
import {entrance as south,southBank,radius as drumRadius} from './beckmanPlan.js';
import {surface} from '../worlds/earth/regions/us/berkeley/campusMasonry.js';

const ivory='#f5ecd8',stone='#d5be99',bronze='#786047',shadow='#34404b';
// Total heights for west, east and parsons from Overture 2026-12-16
// (USGS lidar). Local grade and individual floor datums remain estimates.
export const caltechSites=[
  ['Beckman Auditorium',34.139190,-118.125539,1692,13,1,'drum'],
  ['Beckman Laboratories of Behavioral Biology',34.138427,-118.125893,2840,17.2,3,'west'],
  ['Baxter Hall',34.138428,-118.125170,2668,15.9,3,'east'],
  ['Parsons-Gates Hall',34.137365,-118.125903,687,13.2,2,'parsons'],
  ['Dabney Hall',34.137327,-118.125328,901,11,2,'dabney'],
  ['Caltech Hall',34.136874,-118.126080,772,4.88,1,'tower']
];

// Beckman south arcade. Paving extents inferred from the mapped ring walk
// and the Caltech tour photographs. Existing stair owns the middle.
// This is a placement mask, independent of door, player and camera state.
const arcStart=drumRadius*Math.sin(Math.PI/32),arcEnd=19.51;
const shoulder=south.stairWidth/2;
const bankBlend=x=>Math.max(0,1-((x-shoulder)/(9.7-shoulder))**2);
const arcR=Math.hypot(shoulder,south.flare);
function arcadeBack(x){
  // Supporting lines of the south-facing sides of the actual 32-gon.
  let back=south.z;
  for(let i=1;i<=6;i++){
    const a=i*Math.PI/16;
    back=Math.min(back,(south.z-x*Math.sin(a))/Math.cos(a));
  }
  return back;
}
const arcadeEdge=x=>Math.sqrt(arcR*arcR-x*x);
function mallArcade(b,{tri,store,offset,solid,ground},y){
  const art=b.campusArt,[cx,cz]=art.center;
  const stops=[arcStart,shoulder,9.7,12,arcEnd];
  for(let i=1;i<14;i++)stops.push(9.7+(arcEnd-9.7)*i/14);
  for(let i=1;i<6;i++){
    const q=drumRadius*Math.sin((i+.5)*Math.PI/16);
    if(q<arcEnd)stops.push(q);
  }
  for(let k=1;k<8;k++)stops.push(shoulder+(9.7-shoulder)*k/8);
  stops.sort((a,b)=>a-b);
  const surfaces=new Map();
  for(const sign of [-1,1]){
    function vertex(x,z,h){return [cx+sign*x,h,cz+z]}
    // Ease onto the existing perimeter way beyond the next piers.
    // Follow grade at the far cross section and the outer turf edge.
    const landing=(x,z)=>{
      if(x<=12)return vertex(x,z,y);
      const t=Math.min(1,(x-12)/(arcEnd-12));
      const native=ground(cx+sign*x,cz+z);
      return vertex(x,z,Math.max(native,y+(native-y)*t));
    };
    function patch(a,b,c,d,tint){
      // A,B run along the drum, D,C along the lawn. Interpolate the
      // same A-C diagonal for climb contacts and the walking query.
      const x0=sign*(a[0]-cx),x1=sign*(b[0]-cx);
      const near=Math.min(a[2],b[2]),far=Math.max(c[2],d[2]);
      const height=(u,v)=>{
        const f=(sign*(u-cx)-x0)/(x1-x0);
        if(f< -1e-8||f>1+1e-8||v<near-1e-7||v>far+1e-7)return;
        const line=(p,q)=>p+f*(q-p);
        if(v<line(a[2],b[2])-1e-7||v>line(d[2],c[2])+1e-7)return;
        const dz=v-line(a[2],c[2]);
        const [p,q]=dz>0?[a,d]:[b,c];
        return line(a[1],c[1])+dz*(q[1]-p[1])/Math.max(1e-7,q[2]-p[2]);
      };
      if(c[2]>b[2]+1e-7)sign>0?tri(a,c,b,tint):tri(a,b,c,tint);
      if(d[2]>a[2]+1e-7)sign>0?tri(a,d,c,tint):tri(a,c,d,tint);
      for(let key=Math.floor(Math.min(a[0],b[0])-cx-1e-6);key<=Math.floor(Math.max(a[0],b[0])-cx+1e-6);key++){
        if(!surfaces.has(key))surfaces.set(key,[]);
        surfaces.get(key).push(height);
      }
      if(store){
        const top=(u,v)=>height(u-offset.x,v-offset.z);
        const ys=[a[1],b[1],c[1],d[1]];
        store.add(solid(offset.x+(a[0]+b[0])/2,offset.z+(near+far)/2,
          (x1-x0)/2+.0001,(far-near)/2+.0001,0,offset.y+Math.min(...ys)-1.35,
          offset.y+Math.max(...ys),'smooth',{
            footprint:(u,v)=>top(u,v)!==undefined,
            sampleTop:(u,v)=>offset.y+top(u,v)
          }));
      }
    }
    for(let i=1;i<stops.length;i++){
      const l=stops[i-1],r=stops[i],returning=r<=shoulder;
      const P=x=>landing(x,arcadeBack(x));
      const Q=x=>landing(x,returning?south.z:arcadeEdge(x));
      const a=P(l),b=P(r),c=Q(r),d=Q(l);
      const tint=i%2?'#d6cbb6':'#d9ceb9';
      if(l>=12){
        let left=a,right=b;
        for(let k=1;k<=6;k++){
          const row=(x,p,q)=>landing(x,p[2]-cz+(q[2]-p[2])*k/6);
          const nextL=row(l,a,d),nextR=row(r,b,c);
          patch(left,right,nextR,nextL,tint);
          left=nextL;right=nextR;
        }
      }else patch(a,b,c,d,tint);
      if(returning)continue;
      // Match linear interpolation between actual bank vertices even
      // where the wall polygon inserts another stop in the same span.
      function turf(x){
        if(x>=9.7){
          const z=Math.min(south.flare,arcadeEdge(x)+3.6);
          return vertex(x,z,ground(cx+sign*x,cz+z));
        }
        const pos=(x-shoulder)*8/(9.7-shoulder);
        const k=Math.min(7,Math.floor(pos));
        const at=j=>{
          const dx=shoulder+(9.7-shoulder)*j/8;
          const g=ground(cx+sign*dx,cz+south.flare);
          return g+bankBlend(dx)*Math.max(0,y-g);
        };
        return vertex(x,south.flare,at(k)+(pos-k)*(at(k+1)-at(k)));
      }
      patch(d,c,turf(r),turf(l),l<7.5?'#839443':'#859745');
    }
  }
  // Continue the mapped ring to the lateral axes. Start with the
  // exact six intervals on each existing x=19.51 end section.
  const turns=art.arcadeReturns=[];
  const first=Math.atan2(arcEnd,arcadeBack(arcEnd)),last=Math.PI/2;
  const cuts=[0,1];
  for(let i=1;i<16;i++)cuts.push(i/16);
  for(let k=5;k<8;k++)cuts.push(((k+.5)*Math.PI/16-first)/(last-first));
  cuts.sort((a,b)=>a-b);
  for(const sign of [-1,1]){
    function cross(t){
      const a=first+(last-first)*t;
      const delta=a-Math.round(a*16/Math.PI)*Math.PI/16;
      const r=south.z/Math.cos(delta),x0=r*Math.sin(a),z0=r*Math.cos(a);
      const q=Math.asin(arcEnd/arcR)*(1-t)+last*t;
      const x1=arcR*Math.sin(q),z1=arcR*Math.cos(q);
      const row=[];
      for(let k=0;k<=6;k++){
        const u=cx+sign*(x0+(x1-x0)*k/6),v=cz+z0+(z1-z0)*k/6;
        const lift=.055*Math.min(1,16*t,16*(1-t));
        row.push([u,ground(u,v)+lift,v]);
      }
      return row;
    }
    let left=cross(0);
    for(let i=1;i<cuts.length;i++){
      const right=cross(cuts[i]),samples=[];
      const lower=p=>[p[0],ground(p[0],p[2])-.04,p[2]];
      const a=left[6],b=right[6],c=lower(b),d=lower(a);
      if(sign>0){tri(a,d,c,'#b6aa92');tri(a,c,b,'#b6aa92')}
      else{tri(a,b,c,'#b6aa92');tri(a,c,d,'#b6aa92')}
      const points=left.concat(right),xs=points.map(p=>p[0]),zs=points.map(p=>p[2]),ys=points.map(p=>p[1]);
      const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
      function facet(a,b,c){
        const dx=b[0]-a[0],dz=b[2]-a[2],ex=c[0]-a[0],ez=c[2]-a[2];
        const det=dx*ez-dz*ex;
        const color=i%2?'#d6cbb6':'#d9ceb9';
        turns.push(det<0?[a,b,c,color]:[a,c,b,color]);
        samples.push((u,v)=>{
          const x=u-a[0],z=v-a[2],f=(x*ez-z*ex)/det,g=(z*dx-x*dz)/det;
          if(f>=-1e-7&&g>=-1e-7&&f+g<=1.0000001)
            return a[1]+f*(b[1]-a[1])+g*(c[1]-a[1]);
        });
      }
      for(let k=0;k<6;k++){
        facet(left[k],right[k],right[k+1]);
        facet(left[k],right[k+1],left[k+1]);
      }
      const height=(u,v)=>{
        if(u<x0-1e-6||u>x1+1e-6||v<z0-1e-6||v>z1+1e-6)return;
        for(const f of samples){const h=f(u,v);if(h!==undefined)return h}
      };
      for(let n=Math.floor(x0-cx-.001);n<=Math.floor(x1-cx+.001);n++){
        if(!surfaces.has(n))surfaces.set(n,[]);
        surfaces.get(n).push(height);
      }
      if(store)store.add(solid(offset.x+(x0+x1)/2,offset.z+(z0+z1)/2,
        (x1-x0)/2+.001,(z1-z0)/2+.001,0,offset.y+Math.min(...ys)-.18,
        offset.y+Math.max(...ys),'smooth',{
          footprint:(u,v)=>height(u-offset.x,v-offset.z)!==undefined,
          sampleTop:(u,v)=>offset.y+height(u-offset.x,v-offset.z)
        }));
      left=right;
    }
  }
  const prior=art.walkAt;
  art.walkAt=(u,v)=>{
    if(Math.abs(u-cx)<=arcR+.001&&v>=cz-1e-6&&v<=cz+south.flare+.001){
      for(const sample of surfaces.get(Math.floor(u-cx))??[]){
        const h=sample(u,v);
        if(h!==undefined)return h;
      }
    }
    return prior(u,v);
  };
}

function reserveBeckman(data,art,x,z){
  const R=drumRadius,apothem=south.z,step=Math.PI/16;
  const previous=data.mask.paving,fits=data.treeFits;
  const half=south.stairWidth/2;
  const flare=south.flare??south.head;
  function occupied(u,v,pad=0){
    const a=u-x,b=v-z;
    if(Math.abs(a)>=arcEnd-pad&&b>=-pad&&Math.hypot(a,b)<=arcR+pad)return true;
    if(Math.abs(a)>R+pad||b< -R-pad||b>south.toe+pad)return false;
    if(b>=apothem-pad&&Math.abs(a)<=half+pad)return true;
    const ax=Math.abs(a);
    if(ax<=arcEnd+pad&&b>=arcadeBack(Math.min(arcEnd,ax+pad))-pad&&
       b<=arcadeEdge(Math.max(shoulder,ax-pad))+pad)return true;
    // Only the narrow band around the 32 sides needs a face projection.
    const rr=a*a+b*b;
    if(rr>(R+pad)*(R+pad))return false;
    if(rr<=(apothem+pad)*(apothem+pad))return true;
    const t=Math.round(Math.atan2(a,b)/step)*step;
    return a*Math.sin(t)+b*Math.cos(t)<=apothem+pad;
  }
  data.mask.paving=(u,v)=>occupied(u,v)||previous?.(u,v);
  // The custom grass banks bridge native grade and the stair slab.
  // Keep tree roots off this fill without classifying the lawn as pavement.
  data.treeFits=(u,v,r=0)=>{
    const d=Math.abs(u-x),s=v-z;
    if(d>=shoulder-r&&d<=arcEnd+r&&s>=arcadeBack(Math.min(arcEnd,d+r))-r&&
       s<=Math.min(flare,arcadeEdge(Math.max(shoulder,d-r))+3.6)+r)return false;
    if(s>=flare-r&&s<=south.toe+r&&d<=9.7+r&&
        s<=south.toe-.53*Math.max(0,d-half-r)+r)return false;
    return !occupied(u,v,r)&&fits(u,v,r);
  };
  // Do not sample sill terrain or construct a plan for outdoor habitat
  // queries. mapAt retains the exact chord, opening and height checks.
  art.floorMapBounds={minX:x-R,maxX:x+R,minZ:z-R,maxZ:z+R};
}

export function caltech(data,frame){
  const houses=Array.from(data.cells.values()).flatMap(cell=>cell.houses);
  for(const [name,lat,lon,area,height,levels,style] of caltechSites){
    const [x,z]=frame.position(lat,lon);
    // The tile decoder averages vertices, which biases the center of
    // irregular outlines. Match by bounds and area before decorating.
    const h=houses.find(b=>{
      if(b.part||b.lift||b.authored||b.model||b.campusArt||Math.abs(b.size/area-1)>.22||
         Math.hypot(b.x-x,b.z-z)>26)return false;
      const xs=b.rim[0].map(p=>p[0]),zs=b.rim[0].map(p=>p[1]);
      return Math.hypot((Math.min(...xs)+Math.max(...xs))/2-x,
        (Math.min(...zs)+Math.max(...zs))/2-z)<(style==='dabney'?9:5);
    });
    if(!h)continue;
    const drum=style==='drum',tower=style==='tower';
    Object.assign(h,{name,height,levels,unknown:false,tiered:true,pitched:false,
      colour:drum?ivory:tower?'#aaa69b':'#e2cea9',shape:'flat',tile:drum?ivory:'#afa697',
      campusArt:{id:'caltech-'+style,style,center:[x,z],wall:drum?auditorium:facade,roof:drum?cone:null}});
    if(style==='parsons')parsons(h,data);
    if(style==='east')baxter(h,data);
    if(style==='dabney')dabneyGarden(h,data);
    if(drum){
      beckman(h,x,z);
      // Extend the paved apron around both central piers. Keep the
      // original threshold, walk, stair, pier contacts and indoor map.
      const buildHouse=h.campusArt.interior;
      h.campusArt.interior=(b,kit)=>{
        // Match the first modeled bank grid row to the curved walk.
        // Only change the bank samples, after the house sets its datum.
        const bankGround=(u,v)=>{
          const g=kit.ground(u,v),[x,z]=b.campusArt.center;
          const dx=Math.abs(u-x),dz=v-z;
          if(dx<shoulder-1e-6||dx>9.7+1e-6||dz<south.flare-1e-6)return g;
          const end=south.toe-.53*(dx-shoulder);
          const fade=Math.max(0,1-6*(dz-south.flare)/(end-south.flare));
          if(!fade)return g;
          const floor=b.base-b.lift+b.campusArt.level;
          return g+bankBlend(dx)*fade*Math.max(0,floor-g);
        };
        buildHouse(b,{...kit,ground:bankGround});
        const art=b.campusArt,[cx,cz]=art.center;
        const {box,store,solid,offset}=kit;
        const y=b.base-b.lift+art.level;
        const inner=south.neck/2,outer=south.stairWidth/2;
        const w=outer-inner,d=south.flare-south.z,z0=south.z+d/2;
        for(const sign of [-1,1]){
          const x0=sign*(inner+w/2),paint='#d6cbb6';
          if(art.receivers)art.receivers.boxes.push({
            id:'south/apron/'+(sign<0?'west':'east'),type:1,
            x:x0,y:-.675,z:z0,w,h:1.35,d,paint
          });
          else box(cx+x0,y-.675,cz+z0,w,1.35,d,0,paint);
          if(store)store.add(solid(offset.x+cx+x0,offset.z+cz+z0,w/2,d/2,0,
            offset.y+y-1.35,offset.y+y,'smooth'));
        }
        const houseWalk=art.walkAt;
        art.walkAt=(u,v)=>{
          const dx=Math.abs(u-cx),dz=v-cz;
          return dx>inner&&dx<=outer&&dz>=south.z&&dz<south.flare
            ?y:houseWalk(u,v);
        };
        mallArcade(b,kit,y);
      };
      reserveBeckman(data,h.campusArt,x,z);
      Object.assign(h.campusArt,{fixtures:true,drawElevation:southElevation});
    }
    if(tower){
      // Clinton, chapter 6, figs 6.2–6.3. Share the datum of the main
      // rectangle and its one-storey annex. The map centroid includes both.
      const [cx,cz]=frame.position(34.136875,-118.126137);
      const anchor=h.anchor={x:cx,z:cz};
      recessWalks(h,cx,cz);
      const rim=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,c])=>[cx+hallFrame.width/2*a,cz+hallFrame.depth/2*c]);
      const cell=Array.from(data.cells.values()).find(c=>c.houses.includes(h));
      hallLanding(h,cell);
      cell.houses.push({x:cx,z:cz,anchor,rim:[rim],size:hallFrame.width*hallFrame.depth,lift:height,height:43.9,
        levels:8,shape:'flat',tiered:true,unknown:false,colour:'#464447',tile:'#ccc5b9',
        campusArt:{id:'caltech-tower-upper',wall:upperHall,drawElevation:libraryWindows}});
    }
    if(!data.names.some(([n])=>n===name))data.names.push([name,x,z,true]);
  }
}

// Side arcade panel field. Meet the angular phase of the six existing
// south receivers. Clip each diamond to its own chord and soffit.
function sidePanels(kit,x,z,angle,floor,top){
  const {tri,quad}=kit,s=Math.sin(angle),c=Math.cos(angle);
  const face=south.z+.18,half=face*Math.tan(Math.PI/32);
  const dx=half/(Math.PI/32*23/1.55),dy=1.92;
  const phase=angle*23/1.55,low=-1.6,high=top-floor;
  const at=([a,h],d=0)=>[x+(face+d)*s+a*c,floor+h,z+(face+d)*c-a*s];
  const sheet=[[-half,low],[half,low],[half,high],[-half,high]];
  quad(...sheet.map(p=>at(p,-.012)),'#b5a895');
  function trim(points,k,edge,dir){
    const out=[];
    for(let i=0;i<points.length;i++){
      const p=points[i],q=points[(i+1)%points.length];
      const a=(p[k]-edge)*dir,b=(q[k]-edge)*dir;
      if(a>=0)out.push(p);
      if(a*b<0){
        const t=a/(a-b);
        out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);
      }
    }
    return out;
  }
  for(let j=Math.floor(2*low/dy)-1;j<=Math.ceil(2*high/dy)+1;j++){
    const h=j*dy/2;
    for(let i=Math.floor(phase-half/dx)-1;i<=Math.ceil(phase+half/dx)+1;i++){
      const a=(i+((j+1)&1)*.5-phase)*dx;
      let ps=[[a,h-.492*dy],[a+.492*dx,h],[a,h+.492*dy],[a-.492*dx,h]];
      ps=trim(trim(ps,0,-half,1),0,half,-1);
      ps=trim(trim(ps,1,low,1),1,high,-1);
      const vs=ps.map(p=>at(p));
      for(let n=2;n<vs.length;n++)tri(vs[0],vs[n-1],vs[n],'#f1e7d2');
    }
  }
}

// Fifth bays are visible in the Baltimore commemoration twilight view.
// Keep the four existing front pendants and their light slots intact.
function sideFixtures(b,kit){
  const art=b.campusArt;
  if(!kit.fixtureKit||!Number.isFinite(art.level))return;
  const {parent,T,night}=kit.fixtureKit,[x,z]=art.center;
  const floor=kit.base-b.lift+art.level,hub=floor+4.04;
  const theta=5*Math.PI/16,X=24.6*Math.sin(theta),Z=24.6*Math.cos(theta);
  const lensY=hub-.304-.224;
  const geo=new T.SphereGeometry(1,12,8);
  const metal=new T.MeshStandardMaterial({color:0x887354,roughness:.44,metalness:.32});
  const balls=new T.InstancedMesh(geo,metal,12),parts=[];
  balls.name='Beckman · outer pendant housings';
  const lensGeo=new T.CylinderGeometry(.073,.073,.054,12);
  const glow=new T.MeshLambertMaterial({color:0x675848,emissive:0xffd39a});
  glow.customProgramCacheKey=()=>'beckman-side-lens-1';
  glow.onBeforeCompile=shader=>{
    shader.uniforms.arcadeNight=night;
    shader.fragmentShader='uniform float arcadeNight;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      totalEmissiveRadiance*=mix(.04,1.25,arcadeNight);`);
  };
  const lenses=new T.InstancedMesh(lensGeo,glow,2),slots=[];
  lenses.name='Beckman · outer pendant downlights';
  for(const sign of [-1,1]){
    const id='caltech-drum/pendant/'+(sign<0?27:5);
    const cx=x+sign*X,cz=z+Z,top=kit.wall-.24,lo=hub+.304;
    kit.box(cx,(lo+top)/2,cz,.044,top-lo,.044,0,bronze);
    const offsets=[[0,-1,0],[0,1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]];
    for(const [u,v,w] of offsets){
      const a=sign*theta,c=Math.cos(a),s=Math.sin(a);
      balls.setMatrixAt(parts.length,new T.Matrix4().makeScale(.224,.224,.224)
        .setPosition(cx+.304*(u*c+w*s),hub+.304*v,cz+.304*(w*c-u*s)));
      parts.push({id:id+'/orb/'+parts.length%6,lightSource:false,glass:false});
    }
    lenses.setMatrixAt(slots.length,new T.Matrix4().makeTranslation(cx,lensY,cz));
    slots.push({id:id+'/lamp',group:'pendant',kind:'pendant',scope:'outdoor',
      position:[sign*X,lensY-floor+art.level,Z],size:[.146,.054,.146],
      yaw:sign*theta,lightSource:true,glass:false,control:'dusk',color:0xffd39a});
  }
  balls.userData.components=parts;lenses.userData.components=slots;
  art.lightSlots=[...(art.lightSlots||[]).filter(f=>!slots.some(k=>k.id===f.id)),...slots];
  for(const m of [balls,lenses]){
    m.addEventListener('dispose',()=>{m.geometry.dispose();m.material.dispose()});
    parent.add(m);
  }
  // Replace emission of these triangles into the unlit masonry batch.
  // Point-to-surface distance and face incidence determine dusk response.
  const vertices=[],colors=[];
  function tri(a,b,c,tint){
    vertices.push(...a,...b,...c);
    const col=new T.Color(tint);
    for(let i=0;i<3;i++)colors.push(col.r,col.g,col.b);
  }
  function quad(a,b,c,d,tint){tri(a,b,c,tint);tri(a,c,d,tint)}
  function finish(){
    if(!vertices.length)return;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    const mat=new T.MeshLambertMaterial({vertexColors:true});
    mat.customProgramCacheKey=()=>'beckman-side-receivers-1';
    mat.onBeforeCompile=shader=>{
      shader.uniforms.arcadeNight=night;
      shader.uniforms.arcadeLamp={value:new T.Vector3(X,lensY,Z+z)};
      shader.uniforms.arcadeX={value:x};
      const vary='varying vec3 toLamp; varying vec3 panelNormal;\n';
      shader.vertexShader=vary+'uniform vec3 arcadeLamp;uniform float arcadeX;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>',`#include <begin_vertex>
        toLamp=vec3(arcadeX+sign(position.x-arcadeX)*arcadeLamp.x,arcadeLamp.yz)-position;
        panelNormal=normal;`);
      shader.fragmentShader=vary+'uniform float arcadeNight;\n'+shader.fragmentShader.replace(
        '#include <opaque_fragment>',`float dist2=dot(toLamp,toLamp);
        float fall=max(0.,1.-dist2/49.);
        float incidence=max(0.,dot(normalize(panelNormal),normalize(toLamp)));
        float pool=step(0.,toLamp.y)*incidence*fall*fall*10./(1.+dist2);
        outgoingLight+=diffuseColor.rgb*vec3(1.,.67,.34)*min(1.1,pool)*mix(.04,1.25,arcadeNight);
        #include <opaque_fragment>`);
    };
    const mesh=new T.Mesh(g,mat);
    mesh.name='Beckman · outer arcade light receivers';
    mesh.userData.components=[{id:'caltech-drum/side/receivers',glass:false,lightSource:false}];
    mesh.addEventListener('dispose',()=>{g.dispose();mat.dispose()});
    parent.add(mesh);
  }
  return {tri,quad,finish};
}

function auditorium(b,kit){
  if(kit.i)return;
  const clusters=mountLights(b,kit.fixtureKit,kit.wall);
  const outer=sideFixtures(b,kit);
  const {wall}=kit,base=kit.base-b.lift,[x,z]=b.campusArt.center;
  const radius=25.6,step=Math.PI/16;
  for(let j=0;j<32;j++){
    const angle=j*step,s=Math.sin(angle),c=Math.cos(angle);
    const {band}=surface(x+s*radius,z+c*radius,-c,s,kit);
    const half=radius*Math.tan(step/2);
    // Tapered piers, scalloped fascia and pendant clusters.
    // One continuous cast shaft to each arch spring, without horizontal
    // ledges through the faces. Leave the existing pier contacts in place.
    const front=j===0||j===1,px=x+s*radius-c*half,pz=z+c*radius+s*half;
    const foot=Math.min(base,kit.ground(px,pz))-.06;
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
    function section(y,w){
      return corners.map(([a,d])=>[px+(c*a+s*d)*w,y,pz+(c*d-s*a)*w]);
    }
    const course=(wall-base)/6;
    const rings=[section(foot,front ? .145 : .19),
      section(base+course,front ? .145 : .19),
      section(wall-3.1,.229),section(wall-2.45,.273)];
    for(let k=1;k<rings.length;k++)for(let n=0;n<4;n++){
      const m=(n+1)%4,a=rings[k-1],b=rings[k];
      kit.quad(a[n],b[n],b[m],a[m],ivory);
    }
    const cap=rings[3];
    kit.quad(cap[3],cap[2],cap[1],cap[0],ivory);
    // Stone's 32 splayed supports.
    // Each return flares toward the casing of the next pier. Sweep the
    // soffit between the outer arc and the narrower arch at the drum.
    const {quad}=kit;
    function arc(k){
      const t=Math.PI*k/20,u=-Math.cos(t),v=Math.sin(t);
      const at=(a,y,d)=>[x+s*(radius+d)-c*a,y,z+c*(radius+d)+s*a];
      return [at(u*(half-.25),wall-2.45+1.94*v,.32),
        at(u*(half-.25),wall-.26,.32),
        at(u*(half-.25)*.901,wall-.26,-2.43),
        at(u*(half-.25)*.901,wall-2.45+1.94*v,-2.43)];
    }
    // Cross vaults under the arcade. The transverse spring stops
    // before the pier head. Both adjacent halves share the radial seam.
    const stations=[0,.08,.265,.53,.71,.77,1];
    function vault(edge,t){
      const a=edge[3],b=edge[0],u=Math.min(1,t/.77);
      const lift=1.46*Math.sqrt(Math.max(0,4*u*(1-u)));
      return [a[0]+(b[0]-a[0])*t,Math.max(a[1],wall-2.45+lift),a[2]+(b[2]-a[2])*t];
    }
    // Close the haunches on either side of the narrow column shafts.
    for(const sign of [-1,1]){
      const edge=arc(sign<0?0:20),[A,B,C,D]=edge;
      const corner=(d,y)=>[x+(radius+d)*(s-sign*c*Math.tan(step/2)),y,z+(radius+d)*(c+sign*s*Math.tan(step/2))];
      const E=corner(.32,wall-2.45),F=corner(.32,wall-.26);
      const J=corner(-2.43,wall-.26),K=corner(-2.43,wall-2.45);
      const side=(a,b,c,d,t)=>sign>0?quad(a,b,c,d,t):quad(d,c,b,a,t);
      side(A,B,F,E,ivory);side(C,D,K,J,ivory);
      let p=D,q=K;
      for(let n=1;n<stations.length;n++){
        const t=stations[n],v=vault(edge,t),w=corner(-2.43+2.75*t,v[1]);
        side(p,v,w,q,'#eadac1');
        p=v;q=w;
      }
    }
    let left=arc(0);
    for(let k=1;k<=20;k++){
      const right=arc(k);
      quad(left[0],left[1],right[1],right[0],ivory);
      if(Math.min(left[3][1],right[3][1])>=wall-.99){
        quad(left[3],left[0],right[0],right[3],'#eadac1');
      }else{
        let p=left[3],q=right[3];
        for(let n=1;n<stations.length;n++){
          const t=stations[n],v=vault(left,t),w=vault(right,t);
          quad(p,v,w,q,'#eadac1');
          p=v;q=w;
        }
      }
      quad(left[2],left[3],right[3],right[2],ivory);
      left=right;
    }
    // Radial sectors meet without overlapping box ends.
    for(let k=0;k<4;k++){
      const at=(n,r,y)=>[x+r*Math.sin(angle+(n-2)*step/4),y,z+r*Math.cos(angle+(n-2)*step/4)];
      quad(at(k,22.84,wall-.26),at(k+1,22.84,wall-.26),at(k+1,26.15,wall-.26),at(k,26.15,wall-.26),ivory);
    }
    if(j===0)continue; // The south elevation owns the whole entrance bay.
    const bay=j>16?j-32:j;
    if(Math.abs(bay)>=4&&Math.abs(bay)<=7&&Number.isFinite(b.campusArt.level)){
      sidePanels(outer&&Math.abs(bay)<=6?outer:kit,x,z,bay*step,base+b.campusArt.level,wall-.27);
    }
    if(j%8===0){
      // Cardinal recesses sit just outside the existing solid drum.
      band(0,base+5.8,-2.04,4.65,11.6,.18,'#302d36');
      for(const a of [-2.23,-.75,.75,2.23])band(a,base+5.8,-1.92,.095,11.6,.13,bronze);
      for(const y of [3.1,7.5,11.6])band(0,base+y,-1.9,4.65,.12,.15,stone);
    }else{
      // Day and event views show blank intervals between the four
      // documented clusters. Do not hang extra box fixtures there.
      if(clusters?.has(j)||Math.abs(bay)===2||Math.abs(bay)===4||
         (outer&&Math.abs(bay)===5))continue;
      band(0,wall-3.5,-1,.05,6.5,.05,bronze);
      for(const a of [-.22,0,.22])band(a,wall-6.8+Math.abs(a),-1,.32,.38,.32,bronze);
    }
  }
  if(Number.isFinite(b.campusArt.level)){
    for(const facet of b.campusArt.arcadeReturns||[])(outer||kit).tri(...facet);
  }
  outer?.finish();
}

function cone(b,top,{tri,box}){
  const [x,z]=b.campusArt.center,r=26.15,rise=8.4;
  const at=i=>[x+r*Math.sin(i*Math.PI/64),top,z+r*Math.cos(i*Math.PI/64)];
  for(let i=0;i<128;i++)tri(at(i),at(i+1),[x,top+rise,z],i%4?'#faf4e6':'#e6ddca',true);
  // Dotted circles on the white cone, seen from farther down the mall.
  // Match the actual linear roof facets rather than a smooth cone.
  const mark=(u,v)=>{
    const t=Math.atan2(u,v),mid=(Math.floor(t*64/Math.PI)+.5)*Math.PI/64;
    const fraction=(u*Math.sin(mid)+v*Math.cos(mid))/(r*Math.cos(Math.PI/128));
    return [x+u,top+rise*(1-fraction)+.009,z+v];
  };
  for(const [rad,count] of [[4,4],[10.25,10],[16.5,16],[22.85,22]]){
    for(let i=0;i<count;i++){
      const a=2*Math.PI*i/count,s=Math.sin(a),c=Math.cos(a);
      for(let n=0;n<32;n++){
        const q=n*Math.PI/16;
        const u=2.84*Math.sin(q),v=rad+2.74*Math.cos(q);
        const X=s*v+c*u,Z=c*v-s*u;
        const A=mark(X-.105,Z),B=mark(X,Z+.105);
        const C=mark(X+.105,Z),D=mark(X,Z-.105);
        tri(A,B,C,'#b7ad9f');tri(A,C,D,'#b7ad9f');
      }
    }
  }
  // Openwork outer ring. The solid cone, climb profile and lobby roof
  // terminate together. No backing surface between the radial ribs.
  const lip=27.58,under=top-.26;
  for(let n=0;n<64;n++){
    const point=(t,r,y)=>{
      const a=(n+t)*Math.PI/32;
      return [x+r*Math.sin(a),y,z+r*Math.cos(a)];
    };
    const strip=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col)};
    // Follow the exact chords of the 128-sided roof edge.
    const edge=t=>r*Math.cos(Math.PI/128)/Math.cos(((t%0.5)-.25)*Math.PI/32);
    const inner=t=>lip-.21-1.11*Math.sqrt(Math.max(0,1-((t-.5)/.45)**2));
    const rim=lip-.21;
    const stops=[0,.05,.075,.13,.22,.35,.5,.65,.78,.87,.925,.95,1];
    for(let k=1;k<stops.length;k++){
      const a=stops[k-1],b=stops[k],open=a>=.05&&b<=.95;
      const span=(i,j,u,v)=>{
        strip(point(a,i,top),point(a,u,top),point(b,v,top),point(b,j,top),ivory);
        strip(point(a,i,under),point(b,j,under),point(b,v,under),point(a,u,under),'#eddcc4');
      };
      const face=(i,j,inward)=>{
        const A=point(a,i,under),B=point(b,j,under),C=point(b,j,top),D=point(a,i,top);
        if(inward)strip(D,C,B,A,stone);else strip(A,B,C,D,ivory);
      };
      span(edge(a),edge(b),inner(a),inner(b));
      span(rim,rim,lip,lip);
      if(open){face(inner(a),inner(b),false);face(rim,rim,true)}
      face(lip,lip,false);
    }
  }
  // Caltech 1964 yearbook p107: 11 ft finial, 14 inch brass balls.
  const cap=top+rise,ball=.1778;
  box(x,cap+1.6764,z,.086,3.3528,.086,0,bronze);
  function bead(dx,h,dz){
    const v=(i,j)=>{
      const a=i*Math.PI/4,t=(j-2)*Math.PI/4;
      return [x+dx+ball*Math.cos(t)*Math.sin(a),cap+h+ball*Math.sin(t),z+dz+ball*Math.cos(t)*Math.cos(a)];
    };
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){
      if(j)tri(v(i,j),v(i+1,j),v(i+1,j+1),'#ae955d');
      if(j<3)tri(v(i,j),v(i+1,j+1),v(i,j+1),'#ae955d');
    }
  }
  for(const h of [1.06,2.55]){
    for(let i=0;i<4;i++)bead(.26*Math.sin(i*Math.PI/2),h,.26*Math.cos(i*Math.PI/2));
    for(const sign of [-1,1])bead(0,h+sign*.26,0);
  }
  return {x,z,w:r,d:r,yaw:0,top:top+rise,height:(a,c)=>top+rise*Math.max(0,1-Math.hypot(a-x,c-z)/r)};
}

function facade(b,kit){
  const {x,z,u,v,l,base,wall}=kit;
  if(l<.6)return;
  const {band,arch}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const {style}=b.campusArt,tower=style==='tower',historic=style==='parsons'||style==='dabney';
  if(tower)coveredWalk(b,kit);
  const trim=historic?'#ad6041':ivory;
  band(l/2,wall-.24,.06,l,.48,.47,trim);
  band(l/2,base+.36,.05,l,.72,.19,stone);
  if(l<3)return;
  const bays=Math.max(1,Math.round(l/(tower?3:historic?4.3:4.8))),w=l/bays;
  const floor=(wall-base-.55)/b.levels;
  for(let j=0;j<bays;j++){
    const a=(j+.5)*w;
    if(tower){
      band(a,base+2.22,.08,w-.36,4.12,.2,shadow);
      band(j*w+.1,base+2.28,.16,.29,4.56,.42,ivory);
      band(a,base+3.28,.21,w,.09,.11,bronze);
      continue;
    }
    if(!historic)band(j*w+.18,(base+wall)/2,.16,.36,wall-base,.42,ivory);
    for(let k=0;k<b.levels;k++){
      const y=base+k*floor;
      if(historic&&!k){
        arch(a,y+.32,y+2.5,w*.31,.23,.1,shadow);
        continue;
      }
      const span=w*(historic?.51:style==='east'?.77:.67);
      band(a,y+floor*.54,.08,span,floor*.5,.18,shadow);
      band(a,y+floor*.54,.2,.09,floor*.5,.11,bronze);
      band(a,y+floor*.27,.17,span+.3,.16,.44,stone);
      if(!historic)band(a,y+floor*.82,.28,w-.32,.22,.73,ivory);
    }
  }
}

// https://thesis.caltech.edu/1894/8/thesis_CLINTON_Chptr6.pdf
// Structural dimensions in metres. Panel subdivisions and colours estimated.
function upperHall(b,kit){
  const {x,z,u,v,l,base,wall}=kit;
  const {band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  if(Math.abs(v-z)>Math.abs(u-x)){
    // Granite ends with projecting white spine and corner returns.
    for(const a of [.15,l-.15])band(a,(base+wall)/2,.11,.36,wall-base,.48,ivory);
    band(l/2,(base+wall)/2,.44,4.1,wall-base,.94,ivory);
    for(let k=1;k<9;k++)band(l/2,base+4.27*k,.04,l,.07,.12,'#686262');
  }else{
    const pitch=l/15;
    for(let j=0;j<=15;j++){
      band(j*pitch,base+17.08,.15,j%5?.16:.31,34.16,.51,ivory);
    }
    for(let k=0;k<(kit.lookout?7:8);k++){
      const y=base+4.27*k;
      band(l/2,y+.95,.14,l,1.9,.43,'#e3ddd0');
      band(l/2,y+1.93,.21,l,.15,.55,ivory);
    }
    band(l/2,wall-2.44,.12,l,4.88,.43,'#e3ddd0');
  }
  band(l/2,wall-.12,.15,l+.2,.24,.55,ivory);
}

// Library accessibility guide and ninth-floor sheet 67021515. Only
// this level has a verified north/south view. Retain the lower shell.
// Frame spacing, glass optics and finishes are provisional.
function libraryWindows(b,kit){
  const {x,z,u,v,l,base,top,box}=kit;
  if(Math.abs(v-z)>.01||Math.abs(l-hallFrame.width)>.05||top-base<38)return false;
  const cx=(x+u)/2,north=u>x,side=north?'north':'south';
  const level=base-b.lift+hall9.y,head=level+4.27;
  box(cx,(base+level)/2,z,l,level-base,.16,0,b.colour);
  box(cx,(head+top)/2,z,l,top-head,.16,0,b.colour);
  upperHall(b,{...kit,wall:top,lookout:true});
  lookoutWindows(kit,cx,level,side);
  // One slab pair and elevator core shared by both elevations. Leave
  // daylight paths through the reading area on either side of the core.
  if(north){
    lookoutRoom(kit,cx,b.z,level);
    for(const y of [level-.1,head+.1])box(cx,y,b.z,l,.2,hallFrame.depth,0,'#dbd3c5');
    box(cx,level+2.135,b.z,hallFrame.coreWidth,4.27,hallFrame.coreDepth,0,'#b6ac9d');
    // Closed landing leaves only. The core is not a transport trigger.
    for(const lift of hall9.lifts)for(const j of [-1,1])
      box(cx+lift.x-.025,level+1.1,b.z+lift.z+j*lift.width/4,
        .05,2.2,lift.width/2-.014,0,j<0?'#757879':'#949793');
  }
  return true;
}

// South bay, Caltech Walking Tour and Caltech Image_7 at dusk.
// Rectangular head behind the separate outer arch. Stop below the
// interior ceiling return. Pane dimensions and optical finish inferred.
function southElevation(b,kit){
  const {x,z,u,v,l,base,top,T,parent,box}=kit;
  const {door}=b.campusArt,cx=(x+u)/2,cz=(z+v)/2;
  if(Math.hypot(cx-door.x,cz-door.z)>.05||Math.abs(z-v)>.01||l<4||top-base<6)return false;
  const head=base+4.62,sill=base+.17,opening=l-.4;
  function piece(a,lo,hi,w,d,material,depth=0){
    box(cx+a,(lo+hi)/2,cz+depth,w,hi-lo,d,0,material);
  }
  for(const side of [-1,1])piece(side*(l/2-.1),base,top,.2,.42,ivory);
  piece(0,base,sill,opening,.34,bronze);
  const crown=Math.min(top-.32,base-b.lift+b.campusArt.level+10.16);
  const high=Number.isFinite(crown)&&crown>head+.22;
  const stop=high?crown:head;
  piece(0,head,head+.11,opening,.23,bronze);
  piece(0,stop+.11,top,opening,.22,ivory,-.12);
  if(high){
    piece(0,crown,crown+.11,opening,.23,bronze);
    // Caltech twilight photograph. Suspended fabric behind the upper
    // lights only. Keep a real air gap around the side and lower hems.
    const span=opening-.24,rod=crown-.034;
    piece(0,rod,rod+.032,span+.06,.055,bronze,-.48);
    const fold=(i,h)=>[cx+span*(i/96-.5),h,
      cz-.48+.072*Math.sin(i*Math.PI/2)+.016*Math.sin(i*.47)];
    const hem=head+.18;
    for(let i=0;i<96;i++){
      const a=fold(i,hem),d=fold(i,rod),c=fold(i+1,rod),e=fold(i+1,hem);
      kit.quad(a,e,c,d,'#804837');
    }
  }
  for(const a of [-(opening-.08)/2,0,(opening-.08)/2]){
    piece(a,sill,head,.08,.23,'#403132');
    if(high)piece(a,head+.11,crown,.08,.23,'#403132');
  }
  const width=opening/2-.12;
  const geo=new T.PlaneGeometry(width,head-sill);
  const mat=new T.MeshStandardMaterial({color:'#697180',side:T.DoubleSide,
    roughness:.21,metalness:0,transparent:true,opacity:.29,depthWrite:false});
  mat.forceSinglePass=true;
  const mesh=new T.InstancedMesh(geo,mat,high?4:2);
  mesh.name='Beckman Auditorium · south transom';
  mesh.userData.components=['west','east'].map((side,i)=>{
    mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(cx+(2*i-1)*(opening/4-.02),(head+sill)/2,cz-.05));
    return {id:'caltech-drum/south/transom/'+side,glass:true,lightSource:false};
  });
  if(high){
    const height=crown-head-.11;
    for(const [i,side] of ['west','east'].entries()){
      mesh.setMatrixAt(i+2,new T.Matrix4().makeScale(1,height/(head-sill),1)
        .setPosition(cx+(2*i-1)*(opening/4-.02),crown-height/2,cz-.05));
      mesh.userData.components.push({id:'caltech-drum/south/clerestory/'+side,
        glass:true,lightSource:false});
    }
  }
  mesh.addEventListener('dispose',()=>{geo.dispose();mat.dispose()});
  parent.add(mesh);
  // Four independently posed leaves, sharing their poses with the solids.
  const art=b.campusArt,floor=base-b.lift+art.level,h=base-floor;
  if(Number.isFinite(h)&&h>1.9&&art.southLeaves){
    const w=southBank.leaf;
    const paneGeo=new T.PlaneGeometry(w-.1,h-.16);
    const panels=new T.InstancedMesh(paneGeo,mat,4);
    const frameGeo=new T.BoxGeometry(),trim=new T.MeshLambertMaterial({color:0x999998});
    const frames=new T.InstancedMesh(frameGeo,trim,24);
    panels.name='Beckman · south glass pairs';
    frames.name='Beckman · south frames and pulls';
    panels.userData.components=art.southLeaves.map(l=>({id:l.id,glass:true,lightSource:false,estimated:true}));
    frames.userData.components=Array.from({length:24},(_,i)=>({
      id:art.southLeaves[Math.floor(i/6)].id+'/trim/'+i%6,glass:false,lightSource:false
    }));
    const pose=new T.Object3D();
    function update(){
      for(const [i,l] of art.southLeaves.entries()){
        const {x,z,c,s}=l.q;
        pose.rotation.y=l.angle;
        pose.position.set(cx+x,floor+h/2,cz+z-south.z);
        pose.scale.set(1,1,1);pose.updateMatrix();
        panels.setMatrixAt(i,pose.matrix);
        let n=i*6;
        function rail(u,y,v,width,height,d){
          pose.position.set(cx+x+c*u+s*v,floor+y,cz+z-south.z-s*u+c*v);
          pose.scale.set(width,height,d);pose.updateMatrix();frames.setMatrixAt(n++,pose.matrix);
        }
        for(const k of [-1,1]){
          rail(k*(w-.05)/2,h/2,0,.05,h-.16,.075);
          rail(0,h/2+k*(h-.08)/2,0,w,.08,.075);
          rail(-l.side*(w/2-.095),1.1,k*.036,.032,.39,.072);
        }
      }
      panels.instanceMatrix.needsUpdate=frames.instanceMatrix.needsUpdate=true;
    }
    art.paintSouth=update;update();
    for(const m of [panels,frames]){
      m.boundingSphere=new T.Sphere(new T.Vector3(cx,floor+h/2,cz),opening+h);
      parent.add(m);
    }
    panels.addEventListener('dispose',()=>{
      if(art.paintSouth===update)art.paintSouth=null;
      paneGeo.dispose();
    });
    frames.addEventListener('dispose',()=>{frameGeo.dispose();trim.dispose()});
  }
  return true;
}
