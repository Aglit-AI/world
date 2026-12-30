// Caltech Archives 30.4.1-12 (April 1965), Octech concert approach
// and the 2025 Garden of Associates images. The archival proportions
// are a study. No registration of today's indoor visitor boundary.
import {gardenSite,gardenSurfaces} from './caltechGarden.js';
import {gardenBoundary} from './caltechGardenBounds.js';
import {box as solid} from '../mechanics/climb/solids.js';
import {surface} from '../worlds/earth/regions/us/berkeley/campusMasonry.js';

export const gardenAxis=4061,gardenPitch=6.73;
// April 2026 accessibility sheet, west wing. Symbols locate a bay,
// not a surveyed threshold. The north door is on Library plan 67021769.
export const dabneySouth=[4021,1451],dabneyNorth=[4020.5,1371];
export const dabneyPath=[[3994.2,1448.25],[3998.64,1457.61],[4020.28,1457.32],[4052.34,1456.89]];
const landingDepth=1.8,treadDepth=.35,approach=landingDepth+2*treadDepth;
// Place directory symbols on exterior surfaces, never in a closed leaf.
// The actual portal locations remain separate from the viewing points.
export function dabneyStops(metresPerUnit){
  return {
    library:[dabneyNorth[0],dabneyNorth[1]-landingDepth/2/metresPerUnit],
    lounge:[gardenAxis,1430-1.2/metresPerUnit],
    hall:dabneyPath[2]
  };
}
export function dabneyGarden(h,data){
  const ring=h.rim[0];
  // Tile 14/2815/6537. Inner north wall (4036,1430) to (4093,1430).
  const edge=ring.findIndex(([x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length];
    return Math.abs(u-x-28.22)<.4&&Math.abs(v-z)<.05&&ring.some(p=>p[1]<z-24);
  });
  if(edge<0)return;
  const [x,z]=ring[edge],[u]=ring[(edge+1)%ring.length];
  h.anchor={x:x+(u-x)*(gardenAxis-4036)/57,z};
  const cell=Array.from(data.cells.values()).find(c=>c.houses.includes(h));
  let grade,plazaHeight;
  const library=(edge+ring.length-2)%ring.length,south=(edge+2)%ring.length;
  const matched=ring.length===6&&Math.abs(ring[library][1]-z+(u-x)*59/57)<.15&&
    Math.abs(ring[south][1]-z-(u-x)*21/57)<.15;
  if(matched){
    h.campusArt.door={x:(ring[library][0]+x)/2,z:ring[library][1]};
    // Exterior steps only. Do not activate a library floor on the terrace.
    h.campusArt.mapAt=()=>undefined;
    // A custom blockedAt replaces the street footprint query. Keep the
    // whole hall and include the private court behind the three gates.
    // Follow the two outer wings back from the east wall to the library.
    if(cell?.sites&&h.rim.length===1){
      const unit=(u-x)/57;
      const outline=[ring[library],...gardenBoundary.map(([a,b])=>
        [h.anchor.x+(a-gardenAxis)*unit,z+(b-1430)*unit]),
        ring[south],ring[(south+1)%ring.length]];
      const xs=outline.map(p=>p[0]),zs=outline.map(p=>p[1]);
      const left=Math.min(...xs)-.5,right=Math.max(...xs)+.5;
      const north=Math.min(...zs)-.5,bottom=Math.max(...zs)+.5;
      h.campusArt.blockedAt=(px,pz)=>{
        if(px<left||px>right||pz<north||pz>bottom)return false;
        let inside=false;
        for(let i=0,j=outline.length-1;i<outline.length;j=i++){
          const [a,b]=outline[j],[c,d]=outline[i],dx=c-a,dz=d-b;
          const t=Math.max(0,Math.min(1,((px-a)*dx+(pz-b)*dz)/(dx*dx+dz*dz||1)));
          // Half wall thickness plus the player radius at a closed leaf.
          if((px-a-t*dx)**2+(pz-b-t*dz)**2<.25)return true;
          if((b>pz)!==(d>pz)&&px<a+dx*(pz-b)/dz)inside=!inside;
        }
        return inside;
      };
    }
  }
  if(cell?.sites){
    gardenSite(cell,h.anchor,(u-x)/57,gardenAxis,(ground,store,offset)=>{
      grade=ground;
      if(!matched)return;
      const X=(ring[library][0]+x)/2,Z=ring[library][1];
      const terrace=northTerrace(ground,X,Z);
      h.campusArt.walkAt=(px,pz)=>{
        const garden=plazaHeight?.(px,pz);
        if(garden!=null)return garden;
        if(Math.abs(px-X)>2.05||pz>Z||pz<Z-approach)return;
        return terrace.find(([c,d])=>Z-pz<=c+d/2)?.[2];
      };
      if(!store)return;
      for(const [c,d,y] of terrace){
        store.add(solid(offset.x+X,offset.z+Z-c,2.05,d/2,0,offset.y+y-.85,offset.y+y,'smooth'));
      }
    });
    // Leave mapped trees and the planted perimeter alone. Do not scatter
    // procedural trunks on the central paving or either public path.
    for(const c of data.cells.values())if(c.trees?.length)c.trees=c.trees.filter(([u,v,type])=>{
      if(!['garden','park','street','scrub','wood','orchard'].includes(type))return true;
      const a=u-h.anchor.x,d=v-z;
      return !(Math.abs(a)<6.4&&d> -18&&d<0||Math.abs(a)<1.4&&d> -30&&d<0||
        a>0&&a<15.8&&Math.abs(d+7.43)<1.4);
    });
  }
  h.campusArt.drawElevation=(b,kit)=>{
    if(kit.i===edge){
      const surfaceHeight=gardenSurfaces(kit);
      if(surfaceHeight){
        plazaHeight=surfaceHeight;
        // https://filming.caltech.edu/photos/outdoor-spaces-at-caltech/courtyards
        // Garden of Associates 1 & 2, April 2025. High confidence pale
        // field and brick margins. Aggregate scale and tones estimated.
        // Use the existing 18 m drape and its UVs, lighting and collision.
        const plaza=kit.parent.children.find(m=>m.userData?.components?.[0]?.id==='caltech-dabney/garden/paving');
        if(plaza&&!plaza.material.map){
          const {T}=kit,n=512,pixels=new Uint8Array(n*n*4);
          let seed=44635060;
          for(let j=0;j<n;j++)for(let i=0;i<n;i++){
            const x=18*(i+.5)/n-9,z=-18*(j+.5)/n;
            seed=(Math.imul(seed,1664525)+1013904223)>>>0;
            const grit=seed/4294967296;
            const brick=Math.abs(x)>6.3;
            const tone=brick
              ? .89+.075*Math.sin(71*Math.floor(x/.29)+43*Math.floor(z/.145))
              : .95+.025*Math.cos(2*x+Math.sin(z*3))*Math.sin(z*4+x);
            const k=4*(j*n+i),v=Math.round(255*(tone+.05*(grit-.5)));
            pixels[k]=pixels[k+1]=pixels[k+2]=v;
            pixels[k+3]=255;
          }
          const finish=new T.DataTexture(pixels,n,n);
          finish.generateMipmaps=true;
          finish.magFilter=T.LinearFilter;
          finish.minFilter=T.LinearMipmapLinearFilter;
          finish.needsUpdate=true;
          plaza.material.map=finish;
          plaza.material.needsUpdate=true;
          plaza.geometry.addEventListener('dispose',()=>finish.dispose());
        }
      }
      return gardenFront(b,kit);
    }
    if(!matched||!grade||kit.i!==library&&kit.i!==south)return false;
    return endEntry(b,kit,grade,kit.i===library);
  };
}

function arch(T,r,h){
  const p=new T.Shape();
  p.moveTo(-r,0);p.lineTo(r,0);p.lineTo(r,h);
  p.absarc(0,h,r,0,Math.PI,false);p.closePath();
  return p;
}
const frame='#593032',oak='#875839';
function gardenFront(b,kit){
  const {T,parent,base,top,box,x,z,u,l}=kit;

  const floor=base+.17,spring=2.79,r=1.68,pitch=gardenPitch,center=b.anchor.x;
  const wall=new T.Shape();
  wall.moveTo(0,-1.5);wall.lineTo(l,-1.5);wall.lineTo(l,top-base);wall.lineTo(0,top-base);wall.closePath();
  const offsets=[-pitch,0,pitch];
  for(const offset of offsets){
    const a=center-x+offset,h=floor-base,p=new T.Path();
    p.moveTo(a-r,h);p.lineTo(a+r,h);p.lineTo(a+r,h+spring);
    p.absarc(a,h+spring,r,0,Math.PI,false);p.closePath();wall.holes.push(p);
  }
  const geo=new T.ExtrudeGeometry(wall,{depth:.34,bevelEnabled:false,curveSegments:12});
  const plaster=new T.MeshLambertMaterial({color:'#decbac'});
  plaster.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 plasterAt;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n plasterAt=position;');
    shader.fragmentShader='varying vec3 plasterAt;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
        float dabDetail=sin(151.*plasterAt.x+sin(29.*plasterAt.y))*sin(117.*plasterAt.y+plasterAt.x);
        diffuseColor.rgb*=1.+.043*dabDetail*(1.-smoothstep(.004,.03,length(fwidth(plasterAt))));`);
  };
  const facade=new T.Mesh(geo,plaster);
  facade.name='Dabney Lounge · garden elevation';
  facade.position.set(x,base,z);
  facade.userData.components=[{id:'caltech-dabney/garden/stucco',glass:false,lightSource:false}];
  geo.addEventListener('dispose',()=>plaster.dispose());parent.add(facade);
  const glass=new T.MeshBasicMaterial({color:'#496261',side:T.DoubleSide,transparent:true,opacity:.43,depthWrite:false});
  glass.forceSinglePass=true;
  const panes=new T.ShapeGeometry(arch(T,r,spring),12);
  const windows=new T.InstancedMesh(panes,glass,3);
  windows.name='Dabney Lounge · paired doors and fanlights';
  windows.userData.components=offsets.map((offset,i)=>{
    const a=center+offset;
    windows.setMatrixAt(i,new T.Matrix4().makeTranslation(a,floor,z+.18));
    // Closed leaves, narrow sidelights, arched grille. All bar positions
    // follow the same radius as the opening and the pane.
    const bar=(dx,y,w,h,d=.13)=>box(a+dx,floor+y,z+.12,w,h,d,0,frame);
    for(const dx of [-r+.045,-1.13,0,1.13,r-.045]){
      const h=spring+Math.sqrt(Math.max(0,(r-.045)**2-dx*dx));
      bar(dx,h/2,.09,h);
    }
    for(const y of [.08,2.56,spring,spring+.64]){
      const w=2*Math.sqrt(r*r-Math.max(0,y-spring)**2);
      bar(0,y,w,y===.08?.16:.09);
    }
    for(const sign of [-1,1]){
      bar(sign*.565,.46,1.05,.69);
      for(const y of [.84,1.48,2.1])bar(sign*1.39,y,.46,.046);
      box(a+sign*.13,floor+1.15,z+.023,.035,.39,.06,0,'#b78b57');
    }
    // Divided wood lights and repeated diagonal tracery in the
    // library gallery and Pasadena's 2006 restoration photograph.
    for(const side of [-1,1]){
      bar(side*.565,1.68,.042,1.75);
      for(const y of [1.22,1.69,2.15])bar(side*.565,y,1.05,.038);
    }
    for(let j=-4;j<4;j++){
      const x0=j*.32,x1=x0+.32,y0=spring+.07,y1=spring+.58;
      const a0=j%2?y1:y0,a1=j%2?y0:y1;
      kit.quad([a+x0,floor+a0-.03,z+.055],[a+x0,floor+a0+.03,z+.055],
        [a+x1,floor+a1+.03,z+.055],[a+x1,floor+a1-.03,z+.055],frame);
    }
    return {id:'caltech-dabney/garden/bay/'+i,glass:true,lightSource:false};
  });
  windows.addEventListener('dispose',()=>{panes.dispose();glass.dispose()});parent.add(windows);
  const rim=new T.Shape();
  rim.absarc(0,0,r,0,Math.PI,false);rim.absarc(0,0,r-.085,Math.PI,0,true);rim.closePath();
  const edgeGeo=new T.ExtrudeGeometry(rim,{depth:.19,bevelEnabled:false,curveSegments:12});
  const edgeMat=new T.MeshLambertMaterial({color:frame});
  const arches=new T.InstancedMesh(edgeGeo,edgeMat,3);
  arches.userData.components=offsets.map((offset,i)=>{
    arches.setMatrixAt(i,new T.Matrix4().makeTranslation(center+offset,floor+spring,z+.05));
    return {id:'caltech-dabney/garden/frame/'+i,glass:false,lightSource:false};
  });
  arches.addEventListener('dispose',()=>{edgeGeo.dispose();edgeMat.dispose()});parent.add(arches);
  // Visible depth only. Refinished wood flooring and wainscot are
  // documented in the Institute's renovation notice. No public routing.
  const depth=Math.max(...b.rim[0].map(p=>p[1]))-z;
  box((x+u)/2,floor-.095,z+depth/2,l,.19,depth,0,oak);
  box((x+u)/2,floor+5.52,z+depth/2,l,.16,depth,0,'#e5d7bc');
  box(x+.09,floor+2.72,z+depth/2,.18,5.44,depth,0,'#dac39c');
  box((x+u)/2,floor+.57,z+depth-.15,l,1.14,.15,0,oak);
  const {band}=surface(x,z,1,0,kit);
  band(l/2,floor+6.12,.18,l,.16,.46,'#b89a73');
  band(l/2,floor+6.33,.27,l,.26,.67,'#755441');
  return true;
}

// First-floor north library door. The photograph shows a tiled terrace
// and three rises. Lengths are estimates, sampled from the outside grade.
function northTerrace(ground,x,z){
  const y=ground(x,z-approach);
  return [[landingDepth/2,landingDepth,y+.45],
    [landingDepth+treadDepth/2,treadDepth,y+.30],
    [approach-treadDepth/2,treadDepth,y+.15]];
}

function endEntry(b,kit,ground,north){
  const {T,parent,x,z,l,base,top}=kit;
  const dir=north?1:-1,{band,p,yaw}=surface(x,z,dir,0,kit);
  const a=north?l/2:l*(4093-dabneySouth[0])/88,X=x+dir*a;
  const steps=north?northTerrace(ground,X,z):[];
  const floor=north?steps[0][2]:ground(X,z)+.035;
  const radius=north?1.02:1.21,height=north?3.08:3.28;
  const id='caltech-dabney/'+(north?'library-north':'hall-south');
  const stone='#c2ac8c',stucco='#e5d4b6',bronze='#47352b';
  // Build to the jambs. No shell or painted window behind either door.
  const wall=(lo,hi,bottom,cap)=>band((lo+hi)/2,(bottom+cap)/2,-.22,
    hi-lo,cap-bottom,.44,stucco);
  wall(0,a-radius,base-2,top);wall(a+radius,l,base-2,top);
  wall(a-radius,a+radius,base-2,floor);wall(a-radius,a+radius,floor+height,top);
  for(const s of [-1,1]){
    band(a+s*(radius+.13),floor+height/2,.03,.26,height,.5,stone);
    band(a+s*(radius-.048),floor+height/2,-.23,.096,height,.34,bronze);
  }
  band(a,floor+height+.16,.03,radius*2+.52,.32,.49,stone);
  band(a,floor-.05,-.15,2*radius,.1,.48,stone);
  band(l/2,top-.22,.06,l,.32,.47,'#965640');
  function panel(key,w,h,d,y,c,material,glass){
    const geo=glass?new T.PlaneGeometry(w,h):new T.BoxGeometry(w,h,d),mesh=new T.Mesh(geo,material);
    mesh.name='Dabney · '+key;
    mesh.position.set(...p(a,y,c));mesh.rotation.y=yaw;
    mesh.userData.components=[{id:id+'/'+key,glass,lightSource:false}];
    geo.addEventListener('dispose',()=>material.dispose());parent.add(mesh);
  }
  if(!north){
    // Campus sheet confirms a powered entry. No registered photograph
    // resolves its leaf material, swing, operator or transom.
    panel('closed',radius*2-.16,height,.09,floor+height/2,-.31,
      new T.MeshLambertMaterial({color:'#705243'}),null);
    // Preserve the existing provisional exterior outside the entry bay.
    for(const [lo,hi] of [[0,a-2.1],[a+2.1,l]]){
      b.campusArt.wall(b,{...kit,x:x-lo,u:x-hi,v:z,l:hi-lo,wall:top});
    }
    return true;
  }
  // https://library.caltech.edu/locations/dabney (undated, viewed 2026)
  // https://library.caltech.edu/ld.php?content_id=67021769 (2022 p1)
  // High confidence north axis and steps, medium tile finish (2006
  // restoration), low dimensions. Nine columns retained, four rows
  // estimated from landing depth. Keep the closed library boundary.
  const size=128,texels=new Uint8Array(size*size*4);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const edge=Math.min(i,j,size-1-i,size-1-j);
    const grain=4*Math.sin(i*23+j*37+i*j*.31)+2*Math.cos(i*.16+j*.09);
    const color=edge<2?[151,110,87]:[198,137,104];
    const k=4*(j*size+i);
    for(let n=0;n<3;n++)texels[k+n]=color[n]+grain;
    texels[k+3]=255;
  }
  const tile=new T.DataTexture(texels,size,size);
  tile.colorSpace=T.SRGBColorSpace;
  tile.wrapS=tile.wrapT=T.RepeatWrapping;
  tile.generateMipmaps=true;
  tile.magFilter=T.LinearFilter;
  tile.minFilter=T.LinearMipmapLinearFilter;
  tile.needsUpdate=true;
  const clay=new T.MeshLambertMaterial({map:tile});
  let remaining=steps.length;
  for(const [c,d,h] of steps){
    // One bearing block per walking solid. Match the top to walkAt
    // and carry the same joints around each exposed nosing.
    const geo=new T.BoxGeometry(4.1,.85,d);
    const {uv,position,normal}=geo.attributes;
    for(let i=0;i<uv.count;i++){
      const across=position.getX(i)/4.1+.5,along=position.getZ(i)/d+.5;
      uv.setXY(i,normal.getX(i)?along*(d===landingDepth?4:1):9*across,
        normal.getY(i)?along*(d===landingDepth?4:1):(position.getY(i)-.425)/.15);
    }
    const block=new T.Mesh(geo,clay);
    block.position.set(...p(a,h-.425,c));block.rotation.y=yaw;
    block.name='Dabney · library terrace';
    block.userData.components=[{id:id+'/terrace/'+c,glass:false,lightSource:false}];
    geo.addEventListener('dispose',()=>{if(!--remaining){clay.dispose();tile.dispose()}});
    parent.add(block);
  }
  const pane=new T.MeshBasicMaterial({color:'#627267',transparent:true,opacity:.39,
    depthWrite:false,side:T.DoubleSide});
  pane.forceSinglePass=true;
  panel('glazing',2*radius-.19,height,.012,floor+height/2,-.28,pane,true);
  band(a,floor+height/2,-.214,.075,height,.106,bronze);
  for(const h of [.13,2.43,3.01])band(a,floor+h,-.217,radius*2,.12,.116,bronze);
  for(const s of [-1,1]){
    band(a+s*.12,floor+1.13,-.14,.033,.41,.052,'#b59a64');
    band(a+s*1.36,floor+1.89,.14,.17,.37,.22,bronze);
    // Enclosures are visible. The images do not resolve a working bulb.
    for(const h of [1.70,2.08])band(a+s*1.36,floor+h,.15,.22,.045,.25,bronze);
  }
  const covers=new T.BoxGeometry(.12,.265,.026);
  const coverMat=new T.MeshLambertMaterial({color:'#867d69'});
  const fixtures=new T.InstancedMesh(covers,coverMat,2);
  fixtures.name='Dabney · north fixture covers';
  fixtures.userData.components=[-1,1].map((side,i)=>{
    fixtures.setMatrixAt(i,new T.Matrix4().makeTranslation(...p(a+side*1.36,floor+1.89,.257)));
    return {id:id+'/cover/'+i,glass:null,lightSource:null};
  });
  fixtures.addEventListener('dispose',()=>{covers.dispose();coverMat.dispose()});parent.add(fixtures);
  // Teal diamond pattern around the north portal, documented by the
  // 2006 restoration and the library gallery. No assumed upper doorway.
  for(let j=-5;j<=5;j++)for(let k=0;k<13;k++){
    const dx=j*.48,y=.33+k*.48;
    if(Math.abs(dx)<1.4&&y<3.6)continue;
    const c=(u,v)=>p(a+dx+u,floor+y+v,.008);
    kit.quad(c(-.063,0),c(0,-.075),c(.063,0),c(0,.075),k%3?'#467c7a':'#90694c');
  }
  band(a,floor+3.04,.22,2.16,.085,.74,'#316465');
  band(a,floor-.085,-2.07,6.8,.17,4.15,oak);
  band(a,floor+3.57,-2.07,6.8,.15,4.15,stucco);
  return true;
}
