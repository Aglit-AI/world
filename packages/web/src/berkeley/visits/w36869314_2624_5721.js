// Westlake Center · 400 Pine St. © OpenStreetMap contributors.
// https://www.openstreetmap.org/copyright · 36869314 / 3383659540 and A2 10834210992.
// Office tower 331307149 and the separate guideway are not mall interiors.
// VIA June 2018 p10 fig 6a, not the proposed pair of Phase 2 lifts.
// https://www.seattlemonorail.com/faq/ · https://www.westlakecenter.com/en/visit/
// map-ref: pine-street-public-bay, fifth-avenue-monorail-landing. Partial, fitted.
import * as T from 'three';
import {G} from '../../core.js';
import {addBench} from '../../worlds/earth/benches.js';
import {box as solid,covers,doorLeaf} from '../../mechanics/climb/solids.js';
import {handmade,preserved} from '../handmade.js';
import {bindVisitSlab} from '../terrain.js';
import {installLifts} from '../libraryLifts.js';

const id='w36869314',title='Westlake Center',pine=id+'-pine',fifth=id+'-a2',bank=id+'-monorail';
const source='https://www.westlakecenter.com/en/visit/',via='https://seattlecenter.com/Documents/About/PlansAndProjects/SeattleCenterMonorailStationReconfigurationE_Seattle%20Center.pdf#page=10';
const pairs=[-1.26,1.26],ids=[pine,pine+'-east'];
const H=9.6,cap=14.8,carFront=-3.05,carRear=carFront+2.49;
const bench=[-4.6,-4.6,2.3,.52],lampPoints=[[-3,3.96,-2],[3,3.96,-2],[-3,3.96,-6],[3,3.96,-6]];
const room=(name,x,z,w,d,kind='hall')=>({name,kind,x,z,w,d});
const exit=(entryId,name,z)=>({id:entryId,entryId,kind:'exit',name,x:0,z,publicEntry:true,outdoors:true,to:[],estimated:true});
const plan=(building,id,y,source)=>({building,id,revision:2,y,source,partial:true,estimated:true,trainingEligible:false,
  floorLabel:id,links:[],footprints:[],furniture:[],windows:[]});
// Two different street approaches. Do not join the Pine lobby to a lift through shops.
const lobby=[{...plan(id,'1',0,source),rooms:[room('Pine Street',-6,-8,12,8)],
  doors:pairs.map(x=>[x,0,2.28,0]),doorIds:ids,
  features:pairs.map((x,i)=>({...exit(ids[i],i?'Pine Street · East':'Pine Street · West',0),x})),furniture:[bench],
  glazingLines:[[-6,0,-2.4,0],[2.4,0,6,0],[-6,-8,-6,0],[6,-8,6,0]]}];
const stops=['1','3'].map((floor,n)=>{
  const z=n?carFront:carRear;
  const lift={id:bank,connectionId:bank,kind:'lift',name:'Monorail elevator',x:0,z,to:[n?'1':'3'],estimated:true};
  return {...plan(fifth,floor,n?H:0,via),rooms:[room('Elevator',-1.5,carFront,3,2.49,'lift'),
    n?room('Monorail landing',-1.5,-6.2,6.6,3.15):room('5th Avenue',-1.5,carRear,3,-carRear)],
    doors:[[0,z,1.56,0]],doorIds:[n?bank:fifth],glazingLines:n?[[1.5,carFront,5.1,carFront]]:[],features:n?[lift]:[lift,exit(fifth,'5th Avenue',carRear)]};
});
function inside(r,x,z){
  let hit=false;
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[d,e]=r[j];
    if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)hit=!hit;
  }
  return hit;
}
function axes([x,z],yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  return {x,z,c,s,yaw,world:(u,v)=>[x+c*u+s*v,z-s*u+c*v],
    local:(a,b)=>[c*(a-x)-s*(b-z),s*(a-x)+c*(b-z)]};
}
export function apply(data,frame,key,i,j){
  if(i!==2624||j!==5721)return;
  const [X,Z]=frame.position(47.612,-122.337),scale=frame.span/1648.955;
  const at=([x,z])=>[X+x*scale,Z+z*scale];
  const all=[];
  for(const p of data.cells.values())for(const h of p.houses)
    if(Math.abs(h.x-X)<115&&Math.abs(h.z-Z)<115&&h.rim?.length)all.push([p,h]);
  const match=pins=>all.filter(([,h])=>pins.every(p=>{
    const [a,b]=at(p);return h.rim[0].some(([x,z])=>Math.hypot(a-x,b-z)<.74);
  }));
  const towers=match([[-13.4,-28.21],[-11.79,-9.69],[-25.08,.78],[-53.26,-24.59]]);
  const guide=match([[-9.78,-22.17],[-6.56,-24.18],[13.57,8.43],[10.35,10.44]]);
  const old=match([[-77.41,9.63],[21.22,27.35],[13.97,32.18],[-54.87,38.62]]);
  if(towers.length!==1||guide.length!==1||old.length>1)return;
  // The tile hides the 15 m podium but leaves both mapped neighbours.
  // Follow its outer boundary up to the tower, then return along the
  // tower's actual southern faces. No second structure inside that tower.
  const ring=[[-77.41,9.63],[-49.23,-7.68],[-65.74,-35.05],[-54.06,-42.3],
    [-53.26,-24.59],[-36.35,1.58],[-25.08,.78],[-11.79,-9.69],[-13.4,-28.21],
    [21.22,27.35],[13.97,32.18],[-54.87,38.62],[-58.89,40.63],[-67.35,24.93],[-68.15,25.33]].map(at);
  const P=axes(at([-15.8,34.96]),Math.atan2(6.44,68.84));
  const A=axes(at([12.30,13.04]),Math.atan2(55.56,-34.62));
  const owned=h=>preserved(h)||h.campusArt||h.authored||h.model||h.profile||h.edited||h.part||
    h.lift||h.residence||h.entryId||h.reviewedShell||h.tiered||h.detailTier<=2;
  if(old.some(([,h])=>owned(h)))return;
  const canopy=guide[0][1];
  if(owned(canopy)||canopy.rim[0].length!==4)return;
  const stripSurvey=canopy.rim[0].map(pt=>A.local(...pt));
  if(stripSurvey.filter(([,v])=>v>1).length!==2||stripSurvey.some(([u])=>u<3))return;
  const removals=old.slice();
  for(const q of all){
    const [,h]=q;
    if(q===towers[0]||q===guide[0]||old.includes(q))continue;
    if(!inside(ring,h.x,h.z)&&!inside(h.rim[0],P.x,P.z)&&!inside(h.rim[0],A.x,A.z))continue;
    if(!h.inferred||owned(h))return;
    removals.push(q);
  }
  const [x,z]=at([-23,12]),k=key(x,z);
  const target=data.cells.get(k)??{houses:[],roads:[],rails:[],sites:[],trees:[]};
  const [px,pz]=P.world(pairs[0],0),door={x:px,z:pz},art={id,door,entryId:pine,approach:6,plans:lobby,
    components:[{id:'pine-glazing',glass:true,lightSource:false},{id:'fifth-glazing',glass:true,lightSource:false},
      ...lampPoints.map((position,n)=>({id:'lobby-'+n,lightSource:true,glass:false,
        light:{kind:'lamp',groupId:id,color:'#fff1d7',floorId:'1',position}}))],
    splitContact:n=>n===8||n===10,
    // Only replace the two street elevations and chamfer, plus the party
    // edges already closed by the retained tower. Preserve the rear shell.
    streetEdges:new Set([3,4,5,6,7,8,9,10]),wall(){},
    interior(b,kit){mount(b,kit,art,P,A,ring)},
    tickEntry(x,z){art.live?.tick(x,z)},
    mapAt(x,z,y){return art.live?.map(x,z,y)},
    blockedAt(x,z){return art.live?.blocked(x,z)??inside(ring,x,z)},
    walkAt(x,z){return art.live?.floor(x,z)}};
  const area=Math.abs(ring.reduce((sum,[a,b],n)=>{
    const [u,v]=ring[(n+1)%ring.length];return sum+(a-X)*(v-Z)-(u-X)*(b-Z);
  },0))/2;
  for(const [part,h] of removals)part.houses.splice(part.houses.indexOf(h),1);
  // The surveyed strip overlaps the Fifth wall by up to .28 m. Trim
  // only the shared seam, allowing .245 parapet + .11 station fascia.
  const outer=stripSurvey.filter(([,v])=>v>1).sort(([a],[b])=>a-b);
  const left=outer[0][0],right=outer[1][0],near=.40;
  const far=Math.max(outer[0][1],outer[1][1]);
  const outsideAt=t=>outer[0][1]*(1-t)+outer[1][1]*t;
  const edgeRing=stripSurvey.map(([u,v])=>A.world(u,Math.max(near,v)));
  // OSM 333355312 layer=1 has no min_height in this tile. The 5 m
  // extrusion would seal the Fifth sidewalk. Keep the outer edge above
  // the approach as the elevated station edge (C3M photograph and VIA p10).
  Object.assign(canopy,handmade,{rim:[edgeRing],lift:H+.055-.84,height:cap,levels:1,unknown:false,shape:'flat',
    pitched:false,anchor:{x:A.x,z:A.z},campusArt:{id:id+'-overhang',wall(){},
      drawElevation(b,{x,z,u,v,l,base,box}){
        const yaw=-Math.atan2(v-z,u-x),top=b.eave;
        box((x+u)/2,base+.42,(z+v)/2,l,.84,.22,yaw,'#928f85');
        box((x+u)/2,top-.19,(z+v)/2,l,.38,.24,yaw,'#b1aea7');
        const n=Math.ceil(l/3.3),step=l/n;
        for(let j=0;j<n;j++){
          const t=(j+.5)/n;
          box(x+(u-x)*t,(base+top)/2,z+(v-z)*t,.15,top-base,.18,yaw,'#727a79');
        }
        return true;
      },
      interior(b,{tri,offset,store,ground,parent}){
        const [x,z]=A.world((left+right)/2,(near+far)/2);
        // Match the sloping plan edge. Both faces end inside the fascia.
        for(const up of [false,true]){
          const y=b.base+(up ? .83 : .01);
          const corners=[[left,near],outer[0],outer[1],[right,near]].map(([u,v])=>{
            const [a,c]=A.world(u,v);return [a,y,c];
          });
          if(!up)corners.reverse();
          const [a,c,d,e]=corners;
          tri(a,c,d,'#9a978d');tri(a,d,e,'#9a978d');
        }
        if(store)store.add(solid(offset.x+x,offset.z+z,(right-left)/2,(far-near)/2,A.yaw,
          offset.y+b.base,offset.y+b.base+.84,'roof',{
            footprint:(u,v)=>inside(edgeRing,u-offset.x,v-offset.z)
          }));
        let minimum=Infinity,at;
        for(let i=0;i<=80;i++)for(let j=0;j<=8;j++){
          const [u,v]=A.world(left+(right-left)*i/80,near+(outsideAt(i/80)-near)*j/8);
          const clearance=b.base-ground(u,v);
          if(clearance<minimum){minimum=clearance;at=[u,v]}
        }
        parent.userData.westlakeOverhang={minimum,at};
      }
    }});
  target.houses.push({...handmade,x,z,rim:[ring],size:area,name:title,anchor:{x:A.x,z:A.z},lift:0,height:cap,
    levels:3,shape:'flat',pitched:false,unknown:false,colour:'#b9b4a7',tile:'#84817a',campusArt:art});
  data.cells.set(k,target);
  (data.artFootprints??=[]).push((a,b)=>Math.abs(a-X)<80&&Math.abs(b-Z)<48&&inside(ring,a,b));
}

function mount(b,{parent,offset,ground,store,box},art,P,A,ring){
  const ox=offset?.x||0,oz=offset?.z||0,oy=offset?.y||0;
  // The station edge, shaft and main roof share the Fifth datum.
  // The Pine entrance is independently grounded at its west pair.
  const base=ground(art.door.x,art.door.z)+.055,grade=b.base+.055;
  const steel='#273139',stone='#d4cebd',edge='#9a9c94',cream='#ece7da',oak='#936141';
  const root=new T.Group();root.name=title;parent.add(root);
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),panes=[],fixed=[],mats=[];
  function material(options){const m=new T.MeshStandardMaterial(options);mats.push(m);return m}
  const glass=material({color:0x93bec7,roughness:.16,transparent:true,opacity:.24,
    depthWrite:false,side:T.DoubleSide});glass.forceSinglePass=true;
  const bronze=material({color:0x313636,metalness:.42,roughness:.36});
  const lit=material({color:0xfff5df,emissive:0xffeacc,emissiveIntensity:.7});
  function group(f,y){
    const g=new T.Group();g.rotation.y=f.yaw;g.position.set(f.x,y,f.z);root.add(g);return g;
  }
  const pg=group(P,base),ag=group(A,grade);
  function block(f,y,x,h,z,w,t,d,col){
    const [u,v]=f.world(x,z);box(u,y+h,v,w,t,d,f.yaw,col);
  }
  const p=(...a)=>block(P,base,...a),a=(...args)=>block(A,grade,...args);
  // Access rectangles are local to the plan, in [x,bottom,z,w,height,d].
  // The two entrances use different origins, datums and orientations.
  const pineRows=[],fifthRows=[],gates=[];
  function hit(f,y,x,z,w,d,lo,hi,kind='wall'){
    const [u,v]=f.world(x,z);
    const q=solid(ox+u,oz+v,w/2,d/2,f.yaw,oy+y+lo,oy+y+hi,kind,{noGrip:true});
    if(kind==='wall'){
      fixed.push(q);
      if(f===P||f===A)(f===P?pineRows:fifthRows).push([x,lo,z,w,hi-lo,d]);
    }
    return store?.add(q)??q;
  }
  const ph=(...args)=>hit(P,base,...args),ah=(...args)=>hit(A,grade,...args);
  function pane(f,y,x,h,z,w,t){
    const [u,v]=f.world(x,z);
    panes.push(new T.Matrix4().makeRotationY(f.yaw).scale(new T.Vector3(w,t,1)).setPosition(u,y+h,v));
  }
  function mesh(owner,geometry,mat,x,y,z,w,h,d=1){
    const m=new T.Mesh(geometry,mat);m.position.set(x,y,z);m.scale.set(w,h,d);owner.add(m);
    if(mat===glass)m.userData.glass=true;
    return m;
  }
  function sign(owner,text,x,y,z,w,h){
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=192;
    const g=canvas.getContext('2d');g.fillStyle='#1c2429';g.fillRect(0,0,768,192);
    g.fillStyle='#fff0cb';g.textAlign='center';g.textBaseline='middle';
    const lines=text.split('|');g.font=(lines.length===2?'76':'98')+'px sans-serif';
    lines.forEach((line,i)=>g.fillText(line,384,(i+.5)*192/lines.length,700));
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    mesh(owner,plane,material({map,emissiveMap:map,emissive:0x564930}),x,y,z,w,h);
  }
  // Glass between structural bands, no solid behind the windows.
  function curtain(f,y,l,r,lo,hi,z=0){
    const n=Math.ceil((r-l)/1.78),step=(r-l)/n;
    for(let i=0;i<n;i++){
      pane(f,y,l+(i+.5)*step,(lo+hi)/2,z,step-.055,hi-lo);
      block(f,y,l+i*step,(lo+hi)/2,z,.064,hi-lo,.14,steel);
    }
    block(f,y,r,(lo+hi)/2,z,.064,hi-lo,.14,steel);
    block(f,y,(l+r)/2,hi-.04,z,r-l,.08,.14,steel);
  }
  const L=P.local(...ring[11])[0],R=P.local(...ring[10])[0];
  const C=axes(ring[10],Math.atan2(ring[10][1]-ring[9][1],ring[9][0]-ring[10][0]));
  const cw=Math.hypot(ring[10][0]-ring[9][0],ring[10][1]-ring[9][1]);
  const F=A.local(...ring[9])[0],N=A.local(...ring[8])[0];
  // The east front follows the station datum below a common parapet.
  for(const [f,y,l,r,isPine] of [[P,base,L,R,true],[C,base,0,cw,false],[A,grade,F,N,false]]){
    const width=r-l,m=(r+l)/2,top=b.eave-y;
    // Keep the base course out of both thresholds and the shaft.
    const hole=f===A?1.5:isPine?2.46:0;
    for(const [u,v] of hole?[[l,-hole],[hole,r]]:[[l,r]])
      block(f,y,(u+v)/2,-1.43,0,v-u,3,.28,stone);
    if(hole){
      for(const [u,v] of [[l,-hole],[hole,r]]){
        curtain(f,y,u,v,.07,4.24);
        hit(f,y,(u+v)/2,0,v-u,.15,-2,4.3);
      }
    }else curtain(f,y,l,r,.07,4.24);
    block(f,y,m,4.52,0,width,.56,.4,steel);
    curtain(f,y,l,r,4.8,9.05);
    block(f,y,m,9.32,0,width,.54,.43,steel);
    curtain(f,y,l,r,9.59,top-.3,isPine?-2.55:0);
    block(f,y,m,top-.15,0,width,.3,.49,edge);
    for(const level of [4.62,9.48]){
      // Keep the lift shaft clear on both levels.
      for(const [u,v] of (f===A?[[l,-1.51],[1.51,r]]:[[l,r]]))
        block(f,y,(u+v)/2,level,f===A?-1.46:-1.58,v-u,.20,f===A?2.92:3.16,stone);
    }
    if(isPine){
      for(let x=l+1;x<r;x+=.76)p(x,top-.24,-1.26,.085,.24,3.2,edge);
      for(const z of [-2.53,-1.84,-1.14,-.44,.25])p(m,top-.24,z,width,.26,.087,edge);
      curtain(P,base,L,R,9.6,10.78,-.15);
      for(let x=-32;x<R;x+=8)p(x,12.04,-.3,.39,4.93,.42,stone);
      for(const x of [L,R])curtain(axes(P.world(x,0),P.yaw+Math.PI/2),base,0,2.55,9.59,top-.3);
    }
  }
  // Projecting pale portal and black lettering field, observable from Westlake Park.
  for(const side of [-1,1]){
    p(side*3.58,4.61,.54,1.03,9.22,1.32,stone);
    p(side*3.58,.24,.54,1.07,.48,1.36,steel);
    ph(side*3.58,.54,1.07,1.36,-.3,9.22);
    p(side*2.52,1.4,.02,.12,2.8,.22,steel);
    ph(side*2.52,.02,.12,.22,0,2.8);
  }
  for(const side of [-1,1]){
    for(let n=1;n<12;n++)p(side*3.58,.77*n,1.205,1.02,.015,.015,'#a6a397');
    for(const z of [.22,.88])p(side*3.58,.52,z,1.04,.05,.05,edge);
  }
  p(0,8.84,.56,7.17,.78,1.33,stone);p(0,5.69,.53,6.12,5.55,1.29,steel);
  sign(pg,'WESTLAKE|CENTER',0,5.79,1.184,5.85,4.33);
  p(0,2.85,.64,6.18,.18,1.92,steel);
  // Pine street lobby. Finish the bounded bay, retaining views to the store windows.
  // Use the spare band of each floor cut. The outward coordinate is
  // positive in the room frame and negative in the terrain mask.
  const apronMeshes=[],paving=material({color:0xbdb7aa,roughness:.9,side:T.DoubleSide});
  function approach(f,g,y,w,len,flat,interior){
    bindVisitSlab(ground,parent,[f.x,f.z,f.c,f.s],[interior,[-w,w,-len,0]]);
    const n=16,k=8,stride=n+1,vertices=[],indices=[],heights=[];
    let high=-Infinity,low=Infinity,worst;
    for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
      const u=w*(2*i/n-1),v=len*j/k,[x,z]=f.world(u,v);
      const raw=ground(x,z),diff=raw-y;
      if(diff>high){high=diff;worst={x,z,raw}}
      low=Math.min(low,diff);
      const h=diff*Math.max(0,(v-flat)/(len-flat));
      vertices.push(u,h,v);heights.push(h);
      const a=j*stride+i;
      if(i<n&&j<k)indices.push(a,a+stride,a+1,a+1,a+stride,a+stride+1);
    }
    // Close the short side returns down to the adjacent sidewalk.
    for(const i of [0,n])for(let j=0;j<k;j++){
      const a=j*stride+i,b=a+stride,c=vertices.length/3;
      for(const l of [a,b]){
        const u=vertices[3*l],v=vertices[3*l+2];
        vertices.push(u,ground(...f.world(u,v))-y,v);
      }
      indices.push(a,b,c,c,b,c+1);
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.setIndex(indices);geometry.computeVertexNormals();
    g.add(new T.Mesh(geometry,paving));apronMeshes.push(geometry);
    g.userData.approachGrade={sill:y,low,high,worst,roofUnderside:b.eave-.22};
    return (u,v,feet)=>{
      if(Math.abs(u)>w||v<=0||v>=len)return;
      const x=(u/w+1)*n/2,z=v*k/len,i=Math.min(n-1,Math.floor(x)),j=Math.min(k-1,Math.floor(z));
      const a=j*stride+i,r=x-i,t=z-j,B=heights[a+1],C=heights[a+stride];
      const h=y+(r+t<=1?heights[a]*(1-r-t)+B*r+C*t:
        heights[a+stride+1]*(r+t-1)+B*(1-t)+C*(1-r));
      if(Math.abs(feet-h)<1.1)return h;
    };
  }
  const pineWalk=approach(P,pg,base,2.46,2.4,1.2,[-6,6,0,8]);
  p(0,-.12,-4,12,.24,8,cream);ph(0,-4,12,8,-.24,0,'smooth');
  p(0,4.21,-4,12,.22,8,cream);ph(0,-4,12,8,4.1,4.32,'roof');
  for(let i=0;i<12;i++)for(let j=0;j<8;j++)
    p(i-5.5,.003,-j-.5,.989,.006,.989,['#d6cabb','#d1c7b9','#d9cfbf'][(i+2*j)%3]);
  for(const side of [-1,1]){
    const f=axes(P.world(side*6,0),P.yaw+Math.PI/2);
    curtain(f,base,0,8,.08,4.1);ph(side*6,-4,.16,8,0,4.1);
    // Dark shopfront transom and illuminated reveal. No assumed shop inventory.
    p(side*6,3.3,-4,.14,.15,8,steel);
    p(side*6,.095,-4,.14,.19,8,steel);
    for(const z of [-1,-3,-5,-7]){
      p(side*6.16,3.87,z,.22,.25,.095,steel);
      mesh(pg,cube,lit,side*6.16,3.73,z,.17,.032,.07).userData.lightSource=true;
    }
  }
  p(0,2.05,-8,12,4.1,.18,stone);ph(0,-8,12,.18,0,4.1);
  for(let j=0;j<36;j++)p(j/3-5.84,2.03,-7.88,.023,4,.055,edge);
  for(const [x,y,z] of lampPoints){
    p(x,y+.09,z,.66,.099,.66,edge);
    const m=mesh(pg,cube,lit,x,y,z,.57,.09,.57);m.userData.lightSource=true;
    if(x*z===6||x*z===-18){
      const light=new T.PointLight(0xffe6bd,23,8,2);light.position.set(x,y-.1,z);pg.add(light);
    }
  }
  const [bx,bz,bw,bd]=bench;
  for(let n=0;n<5;n++)p(bx,.475,bz+(n-2)*.105,bw,.09,.10,n%2?oak:'#a17550');
  for(let i=0;i<5;i++)for(let j=-1;j<=1;j++){
    const len=.7+.17*((i+j+5)%5);
    p(bx+.23*j,.5208,bz+(i-2)*.105+j*.026,len,.0016,.003,'#70462e');
  }
  for(const d of [-.85,.85])p(bx+d,.215,bz,.11,.43,bd,steel);
  ph(bx,bz,bw,bd,0,.52);
  const [sx,sz]=P.world(bx,bz);
  addBench(parent,new T.Matrix4().makeRotationY(P.yaw).scale(new T.Vector3(bw/2.78,1,1)).setPosition(sx,base,sz),offset,
    {get inside(){const q=G.player?.pos;if(!q)return false;const [u,v]=P.local(q.x-ox,q.z-oz);
      return Math.abs(q.y-oy-base)<1&&u> -5.95&&u< -2.6&&v> -7.7&&v< -2.8}});
  // The four glazed leaves share a single street threshold. Narrow-phase
  // rectangles and brass pull rails travel with the same hinges.
  const moving=[],pineObstacles=[],fifthObstacles=[];
  function pinePose(open=false){
    const rows=pineRows.slice();
    for(const {q,hinge} of moving){
      const c=Math.abs(q.c),s=Math.abs(q.s);
      rows.push(open?[hinge,0,.6,.12,2.76,1.2]:
        [q.x,0,q.z,1.2*c+.12*s,2.76,.12*c+1.2*s]);
    }
    return rows;
  }
  p(0,1.38,0,.12,2.76,.145,steel);ph(0,0,.12,.145,0,2.76);
  for(const centre of pairs)for(const side of [-1,1]){
    const hinge=centre+side*1.2,g=new T.Group();
    g.position.x=hinge;pg.add(g);
    mesh(g,plane,glass,-side*.6,1.38,0,1.09,2.57);
    for(const x of [.03,1.17])mesh(g,cube,bronze,-side*x,1.38,0,.06,2.76,.084);
    for(const y of [.05,2.71])mesh(g,cube,bronze,-side*.6,y,0,1.08,.1,.084);
    mesh(g,cube,bronze,-side*1.07,1.23,0,.045,.57,.22);
    const follow=store&&doorLeaf(store,ox+P.x,oy+base,oz+P.z,P.yaw+Math.PI/2,-side*.6);
    const q=solid(0,0,.6,.06);
    moving.push({q,hinge,set(t){
      const r=side*t*Math.PI/2;g.rotation.y=r;follow?.(0,hinge,r);
      q.c=Math.cos(r);q.s=Math.sin(r);q.x=hinge-side*.6*q.c;q.z=side*.6*q.s;
    }});
  }
  for(const v of moving)v.set(0);
  pineObstacles.push(...pinePose());
  // A2 is a street elevator beneath the Monorail, not a second mall lobby.
  // Opposite door at the upper landing follows the OSM level-2 footways.
  const fifthWalk=approach(A,ag,grade,1.5,1.6,0,[-1.5,1.5,0,3.05]);
  a(0,-.12,carRear/2,3,.24,-carRear,stone);ah(0,carRear/2,3,-carRear,-.24,0,'smooth');
  for(const d of [-1,1]){
    a(d*1.44,1.45,carRear/2,.12,2.9,-carRear,edge);
    ah(d*1.44,carRear/2,.12,-carRear,0,3);
  }
  a(0,3.46,carRear/2,3,1.56,-carRear,stone);
  sign(ag,'MONORAIL',0,3.21,.028,2.92,.52);
  a(0,1.5,carFront-.24,3,3,.15,stone);ah(0,carFront-.24,3,.15,0,3);
  a(1.8,H-.12,-4.625,6.6,.24,3.15,'#c6bdac');
  ah(1.8,-4.625,6.6,3.15,H-.24,H,'smooth');
  a(1.8,H+3.38,-4.625,6.6,.16,3.15,cream);
  for(const x of [-1.5,5.1]){
    a(x,H+1.65,-4.625,.14,3.3,3.15,edge);ah(x,-4.625,.14,3.15,H,H+3.3);
  }
  a(1.8,H+1.65,-6.2,6.6,3.3,.14,stone);ah(1.8,-6.2,6.6,.14,H,H+3.3);
  // The public stop ends before the platform controls. No boarding simulation.
  curtain(A,grade,1.5,5.1,H,H+3.29,carFront);
  ah(3.3,carFront,3.6,.16,H,H+3.3);
  for(const x of [0,3.4])mesh(ag,cube,lit,x,H+3.23,-4.65,1.24,.06,.38).userData.lightSource=true;
  const lamp=new T.PointLight(0xffedd5,27,6,2);lamp.position.set(1.8,H+3,-4.7);ag.add(lamp);
  const rearGround={z:carRear,leaf(parts,car,f,s){
    parts.push({car,f,s,x:0,y:1.28,z:carRear,w:.78,h:2.56,l:.06,color:0x838a89});
  }};
  const lift=installLifts({fittedJambs:true,T,root:ag,base:oy+grade,plans:stops,zone(){},
    box(x,y,z,w,h,d,color){a(x,y,z,w,h,d,'#'+color.toString(16).padStart(6,'0'))},
    wall(x,y,z,w,h,d,color){a(x,y+h/2,z,w,h,d,'#'+color.toString(16).padStart(6,'0'));ah(x,z,w,d,y,y+h)},
    brass:0x929996,stone:0xbcb3a4,oak:0xc8bda8,
    liftBanks:[{id:bank,name:'Westlake Center Monorail',z:carFront,xs:[0],dir:-1,rearGround,levels:['1','3'],
      labels:{1:'1 · 5th Avenue',3:'3 · Monorail'}}]});
  // libraryLifts moves the vertical extents of both front gate sections
  // and the two rear gates in place. Keep those actual references.
  lift.bind((x,z,depth=.08)=>{
    const [u,v]=A.world(x,z);
    const q=solid(ox+u,oz+v,.78,depth/2,A.yaw,
      oy+grade-.2,oy+grade+H+3.5,'wall',{noGrip:true});
    fixed.push(q);gates.push({q,x,z});
    return store?.add(q)??q;
  });
  function refreshGates(){
    fifthObstacles.length=fifthRows.length;
    for(const {q,x,z} of gates)if(q.top>q.lo)
      fifthObstacles.push([x,q.lo-oy-grade,z,q.hx*2,q.top-q.lo,q.hz*2]);
  }
  fifthObstacles.push(...fifthRows);refreshGates();
  function reviewFifth(){
    // Only the pause-map review uses a simultaneous open-stop pose.
    // Do not open the reverse face at 3 or an internal exit at 1.
    const hardware=lift.stops();
    if(!store||gates.length!==4||hardware.length!==2||hardware.some(s=>!s.gate||!s.mounted))
      return fifthObstacles;
    return [...fifthRows,[0,0,carFront,1.56,H,.08],[0,2.56,carRear,1.56,H,.08]];
  }
  const glazing=new T.InstancedMesh(plane,glass,panes.length);
  panes.forEach((m,n)=>glazing.setMatrixAt(n,m));
  glazing.userData={glass:true,lightSource:false,estimated:true};root.add(glazing);
  const [ax,az]=A.world(0,carRear);
  pairs.forEach((u,i)=>{
    const [x,z]=P.world(u,0);
    b.doors.push({id:ids[i],x,z,normal:P.yaw,length:2.28,y:base,primary:i===0,estimated:true});
  });
  b.doors.push({id:fifth,x:ax,z:az,normal:A.yaw,length:1.56,y:grade,estimated:true});
  const feet=()=>G.player?.pos?G.player.pos.y-oy:base;
  const onDeck=(x,z)=>x>=-1.5&&x<=5.1&&z>=-6.2&&z<=carFront;
  const isLobby=(x,z)=>Math.abs(x)<=6&&z<=0&&z>=-8;
  let progress=0,held=false,previous=performance.now();
  function transit(u,v,y){
    if(Math.abs(u)<1.43&&v>carFront&&v<carRear){
      // Hold a rider while the doors finish opening, but never snap
      // a walker to the cabin on the other storey.
      const h=lift.surface(u,v,undefined,y-grade);
      if(h!=null&&Math.abs(grade+h-y)<1.1)return grade+h;
    }
    if(onDeck(u,v)&&Math.abs(y-grade-H)<1.6)return grade+H;
    if(Math.abs(u)<1.5&&v>=carRear&&v<=0&&Math.abs(y-grade)<1.6)return grade;
  }
  const live=art.live={
    tick(x,z){
      const [u,v]=P.local(x,z),now=performance.now(),dt=Math.min(60,now-previous);previous=now;
      held=Math.abs(u)<(held?3.45:3.05)&&Math.abs(v-.45)<(held?4.35:3.95)&&Math.abs(feet()-base)<3;
      const t=T.MathUtils.clamp(progress+(held?dt:-dt)/465,0,1);
      if(t!==progress){
        progress=t;for(const m of moving)m.set(t*t*(3-2*t));
        pineObstacles.splice(0,pineObstacles.length,...pinePose());
      }
      const [r,d]=A.local(x,z);lift.tick(r,d,feet()-grade,true);
      if(gates.some(g=>g.q.lo!==g.lastLo||g.q.top!==g.lastTop)){
        refreshGates();
        for(const g of gates){g.lastLo=g.q.lo;g.lastTop=g.q.top}
      }
    },
    blocked(x,z){
      if(Math.abs(x-P.x)>75||Math.abs(z-P.z)>96)return false;
      const y=feet(),[u,v]=P.local(x,z);
      if(Math.abs(y-base)<2.75&&Math.abs(u)<3&&Math.abs(v)<2&&moving.some(m=>covers(m.q,u,v,.28)))return true;
      if(fixed.some(q=>q.lo<oy+y+1.82&&q.top>oy+y+.15&&covers(q,x+ox,z+oz,.28)))return true;
      if(isLobby(u,v)&&Math.abs(y-base)<3.9)return false;
      // The mapped Pine edge extends about 4 mm past the fitted sill.
      if(pineWalk(u,v,y)!=null)return false;
      const [r,d]=A.local(x,z);
      if(transit(r,d,y)!=null)return false;
      return inside(ring,x,z);
    },
    floor(x,z){
      const [u,v]=P.local(x,z);
      if(isLobby(u,v)&&Math.abs(feet()-base)<2)return base;
      const h=pineWalk(u,v,feet());if(h!=null)return h;
      const [r,d]=A.local(x,z);
      const stop=fifthWalk(r,d,feet());if(stop!=null)return stop;
      return transit(r,d,feet());
    },
    map(x,z,relative){
      const y=relative+ground(art.door.x,art.door.z),[u,v]=P.local(x,z);
      if(isLobby(u,v)&&Math.abs(y-base)<3.7)
        return {building:id,id:'1',name:title,room:'Pine Street',x:u,z:v,plans:lobby,outline:true,
          planAngle:-P.yaw,obstacles:pineObstacles,
          reviewObstacles:()=>store&&moving.length===4?pinePose(true):pineObstacles,partial:true,estimated:true,trainingEligible:false};
      const [r,d]=A.local(x,z),h=transit(r,d,y);
      if(h==null||d>carRear||Math.abs(y-h)>1.3)return;
      const level=lift.ridingFrom(r,d)??stops[h-grade>H/2?1:0];
      return {building:fifth,id:level.id,name:'Westlake Center · Monorail',room:d>carFront?'Elevator':'Monorail landing',
        x:r,z:d,plans:stops,planAngle:-A.yaw,obstacles:fifthObstacles,
        reviewObstacles:reviewFifth,liftStops:()=>lift.stops().map(q=>
          q.floor==='1'?{...q,z:carRear,dir:1}:q),outline:true,
        partial:true,estimated:true,trainingEligible:false};
    }};
  parent.addEventListener('removed',()=>{
    if(art.live===live)art.live=null;
    lift.dispose();for(const geometry of apronMeshes)geometry.dispose();
    for(const m of mats){m.map?.dispose();m.dispose()}
  });
}
