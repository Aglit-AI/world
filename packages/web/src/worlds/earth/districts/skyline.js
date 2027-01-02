import {authoredParts} from './outline.js';
import {savedPaint} from './roofArchive.js';
import {skylineAxis,towerWalls} from '../../../buildings/architecture/towerOutline.js';
import * as T from 'three';
import {compactGraphics} from '../../../rendering/quality/index.js';
import {windowRows} from '../../../buildings/architecture/facades.js';
import {streetRoof,drawStreetRoof} from './heritage.js';
import {palette,roofPlant,fittedTile} from '../../../buildings/architecture/architecture.js';
import {VILLAGE} from '../../../characters/look/palette.js';

// Bake four neighbouring blocks into one draw. Each block owns a range of
// indices so the full street can replace it atomically, even during a turn.
export const horizon=compactGraphics?760:1100;
const paint=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
// Keep floor and window spacing on the skyline walls in the existing
// district draw. Filter the pattern as bays approach a pixel in width.
paint.onBeforeCompile=shader=>{
  const varying='varying vec3 skylineBay;\n';
  shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    // The low five bits of U are constant on each triangle, including
    // at corners with negative bay indices. Decode before interpolation.
    float family=mod(uv.x,32.);
    skylineBay=vec3((uv.x-family)/32.,uv.y/32.,family);
    if(family==8.||family==9.)skylineBay.x*=.25;
    if(family==15.||family==16.)skylineBay.x*=.125;
  `);
  shader.fragmentShader=varying+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 footprint=max(fwidth(skylineBay.xy),vec2(.001));
    float kind=floor(skylineBay.z+.5);
    if(kind==15.||kind==16.){
      // Staggered courses or standing seams. Fade the two axes
      // independently as the roof turns edge-on or becomes distant.
      vec2 pitch=kind==15.?vec2(.39,.34):vec2(.58,3.6);
      vec2 st=skylineBay.xy/pitch;
      vec2 px=footprint/pitch;
      if(kind==15.)st.x+=.5*mod(floor(st.y),2.);
      vec2 edge=abs(fract(st+.5)-.5);
      vec2 line=(1.-smoothstep(vec2(.012),px*.65+.06,edge))*
        (1.-smoothstep(vec2(.12),vec2(.84),px));
      if(kind==15.)line.x*=1.-smoothstep(.14,.75,px.y);
      float seam=max(line.x,line.y);
      float rib=(1.-smoothstep(.1,.85,px.x))*cos(6.2831853*(skylineBay.x/pitch.x-.24));
      diffuseColor.rgb*=1.-.34*seam+(kind==16.?.095:.042)*rib;
    }else if(kind>=10.){
      // Tall curtain walls use continuous glass, reflective spandrels and
      // fine metal fins. The grid follows the existing wall and floor count.
      vec2 edge=abs(fract(skylineBay.xy+.5)-.5);
      vec2 aa=footprint*.55;
      bool upright=kind==11.||kind==12.||kind==14.;
      vec2 width=upright?vec2(.065,.038):vec2(.028,.086);
      vec2 grid=1.-smoothstep(width-aa,width+aa,edge);
      grid=mix(grid,width*2.,smoothstep(vec2(.18),vec2(.82),footprint));
      vec3 tint=diffuseColor.rgb;
      float level=abs(skylineBay.y);
      float upper=1.-smoothstep(0.,48.,level);
      vec3 glass=mix(tint*.48,vec3(.21,.36,.48),.42)+upper*vec3(.045,.062,.08);
      vec3 trim=mix(tint,vec3(.85,.9,.93),kind<=11.?.55:.20);
      float seam=max(grid.x,grid.y);
      if(kind==10.){
        // The upper screen reads lighter than the occupied office floors.
        float screen=1.-smoothstep(10.5,11.5,level);
        glass=mix(glass,vec3(.54,.64,.69),screen);
      }
      if(kind==11.||kind==14.){
        // White vertical ribs remain legible even when individual
        // window bays are below pixel size.
        float rib=abs(fract(skylineBay.x*.25+.5)-.5);
        float fade=1.-smoothstep(.42,1.8,footprint.x);
        float fin=1.-smoothstep(.012,.028+.15*footprint.x,rib);
        seam=max(seam,fin*fade*.95);
        if(kind==14.)glass=tint;
        else glass+=.08*upper;
      }
      diffuseColor.rgb=mix(glass,trim,seam);
    }else if(kind>=8.){
      // Long runs of sheet metal or staggered membrane strips. Fade
      // subpixel seams instead of shimmering during a fast flyover.
      vec2 pitch=kind==8.?vec2(1.4,7.):vec2(3.2,5.6);
      vec2 st=skylineBay.xy/pitch;
      if(kind==9.)st.y+=.5*mod(floor(st.x),2.);
      vec2 line=abs(fract(st+.5)-.5);
      vec2 px=footprint/pitch;
      vec2 seams=(1.-smoothstep(vec2(.0),px+.025,line))*
        (1.-smoothstep(vec2(.08),vec2(.45),px));
      diffuseColor.rgb*=1.-.19*max(seams.x,seams.y);
    }else if(skylineBay.y!=0.){
      vec2 edge=abs(fract(skylineBay.xy)-.5);
      bool wide=skylineBay.y<0.;
      vec2 halfPane=vec2(wide?.39:.25,.30);
      if(kind==1.&&!wide)halfPane=vec2(.215,.325);
      if(kind==2.&&!wide)halfPane=vec2(.235,.355);
      if(kind==3.)halfPane=vec2(.36,.35);
      if(kind==4.&&wide)halfPane=vec2(.465,.315);
      if(kind==5.)halfPane=vec2(.305,.425);
      if(kind==6.)halfPane=vec2(.285,.255);
      if(kind==7.)halfPane=vec2(.215,.335);
      vec2 aa=footprint*.55;
      vec2 panes=1.-smoothstep(halfPane-aa,halfPane+aa,edge);
      float coverage=mix(panes.x*panes.y,4.*halfPane.x*halfPane.y,
        smoothstep(.28,.90,max(footprint.x,footprint.y)));
      vec3 glass=vec3(.105,.165,.225)+.10*diffuseColor.rgb;
      if(kind>0.){
        float detail=1.-smoothstep(.10,.46,max(footprint.x,footprint.y));
        float band=1.-smoothstep(.035,.035+aa.y,edge.y-.40);
        float sill=smoothstep(.37-aa.y,.37+aa.y,edge.y);
        if(kind==3.||kind==4.||kind==2.){
          float ledge=sill*band*detail;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.84,.76),ledge*.37);
          if(kind==3.)glass*=mix(1.,.53,detail*smoothstep(.56,.66,fract(abs(skylineBay.y))));
        }
        if(kind==7.){
          float shutter=(1.-smoothstep(.385-aa.x,.385+aa.x,edge.x))*panes.y;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.065,.143,.132),shutter*detail*.84);
        }
        if(kind==5.||kind==6.){
          float fin=smoothstep(.36-aa.x,.36+aa.x,edge.x);
          diffuseColor.rgb*=1.-.23*fin*detail;
        }
        if(kind==1.||kind==2.||kind==6.){
          float bar=1.-smoothstep(.015,.015+aa.x,edge.x);
          coverage*=1.-detail*bar*.63;
        }
      }
      diffuseColor.rgb=mix(diffuseColor.rgb,glass,coverage);
    }
  `);
};
const wallCodes={brick:1,stone:2,balcony:3,ribbon:4,vertical:5,screen:6,shutter:7};
const coats=['#e6ddc9','#c6d3cf','#dad3c7','#ebd4b7'];
const roofs=['#58616b','#785c54','#6a6762','#a75a43'];
const plaster=[VILLAGE.plaster[0],'#ffd1a4','#f3e5cf','#eaa881'];
const frames=[VILLAGE.roof[0],VILLAGE.roof2[0],VILLAGE.roof3[0],'#bf6456'];
const leaf=['#529358','#387864','#669b60','#609050'];
const tint=new T.Color();
const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
function* bake(cells,ground,seedFor,coords,photo){
  const xyz=[],rgb=[],bays=[],faces=[];
  function point(x,y,z,shade=1,u=0,v=0){
    bays.push(u,v);
    xyz.push(x,y,z);
    rgb.push(tint.r*shade*255,tint.g*shade*255,tint.b*shade*255);
    return xyz.length/3-1;
  }
  function triangle(a,b,c,colour){
    tint.set(colour);
    faces.push(point(...a),point(...b),point(...c));
  }
  function house(h){
    if(h.size<10&&h.height<9)return;
    // Use the street shell's geographic seed once per proxy bake. Named
    // schemes use its low bits. Fallbacks use district's first random draw.
    // A photograph sets pigment only. Recover the same regional seam
    // layout whether paint came from a resident patch or the street pass.
    const stock=h.roofPhoto?.roofEvidence?.scope==='roof colour'?{...h,roofPhoto:undefined}:h;
    const seed=seedFor(h),look=palette(stock,seed%4,seed,coords);
    const style=(Math.imul(1664525,103+seed*7919)+1013904223)>>>30;
    const home=!h.lift&&!h.kind&&(!h.design||h.design==='compact')&&h.height<=13&&h.size<450&&!h.outlets?.length;
    const shrine=h.kind==='place_of_worship';
    const temple=shrine&&(h.style==='buddhist'||h.style==='shinto'||h.style==='taoist');
    const civic=h.kind==='library'||h.kind==='museum'||h.kind==='school';
    const coat=h.colour||look.coat||(home?coats[style]:temple?'#f3d195':civic?'#d7c9ae':
      shrine?'#f8e9cf':h.height>30?'#b5c4d5':h.height>14&&h.pitched?'#ffdfa5':plaster[style]);
    const form=look.roofHint&&streetRoof(h,look.mode||'simple',look.roofHint);
    const pitchForm=form&&(form.kind==='gable'||form.kind==='hip')?form:null;
    const axis=skylineAxis(h);
    const datum=axis||h.anchor||h,y=ground(datum.x,datum.z),top=y+h.height-(pitchForm?.rise||0);
    const start=xyz.length/3;
    const sampled=h.roofPhoto||photo?.colour(h)||savedPaint(h);
    const tile=h.tile||sampled?.tile||(h.part?coat:null)||fittedTile(look,seed,!pitchForm)||(home?roofs[style]:temple?'#326569':
      shrine?'#535577':h.height>30?'#515785':frames[style]);
    tint.set(tile);
    // The common four-corner footprint has a valid diagonal when both
    // triangles face up. Avoid allocating polygon objects just to recover it.
    const r=h.rim[0];
    if(pitchForm){
      const pattern=look.lowSlope&&look.roofTier===3&&!h.tile&&!h.roofEvidence&&look.roofPattern;
      const code=pattern&&(pattern.roof==='metal'?16:pattern.roof==='clay'||pattern.roof==='slate'?15:0);
      if(!code)drawStreetRoof(pitchForm,top,tile,coat,null,triangle);
      else{
        const {x,z,dx,dz}=pitchForm;
        function roofPoint(p){
          const u=(p[0]-x)*dx+(p[2]-z)*dz,v=(p[2]-z)*dx-(p[0]-x)*dz;
          return point(p[0],p[1],p[2],1,Math.round(u*8)*32+code,Math.round(v*32));
        }
        drawStreetRoof(pitchForm,top,tile,coat,null,(a,b,c,colour,roof)=>{
          if(!roof)return triangle(a,b,c,colour);
          tint.set(colour);
          faces.push(roofPoint(a),roofPoint(b),roofPoint(c));
        });
      }
    }else if(h.rim.length===1&&r.length===4&&turn(r[0],r[1],r[2])>0&&turn(r[0],r[2],r[3])>0){
      for(const [x,z] of r)point(x,top,z);
      faces.push(start,start+2,start+1,start,start+3,start+2);
    }else{
      const rings=h.rim.map(r=>r.map(([x,z])=>new T.Vector2(x,z)));
      const triangles=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1));
      for(const ring of rings)for(const p of ring)point(p.x,top,p.y);
      for(const [a,b,c] of triangles)faces.push(start+a,start+c,start+b);
    }
    // Infer seams only for stock decks without mapped material. Work in local metres
    // along the longest side so the pattern survives a frame rebase.
    if(!pitchForm&&look.roofPattern&&look.roofTier===3&&!h.tile&&!h.roofEvidence&&
       !h.shape&&!h.metadata?.roofMaterial&&!h.metadata?.roofShape&&h.rim.length===1&&h.size>=65&&h.size<25000){
      let dx=0,dz=0,longest=0,reach=0;
      for(let i=0;i<r.length;i++){
        const [x,z]=r[i],[u,v]=r[(i+1)%r.length],len=(u-x)**2+(v-z)**2;
        reach=Math.max(reach,(x-h.x)**2+(z-h.z)**2);
        if(len>longest){dx=u-x;dz=v-z;longest=len}
      }
      if(longest>1&&reach<255**2){
        const length=Math.sqrt(longest),code=look.roofPattern.roof==='metal'?8:9;
        dx/=length;dz/=length;
        for(let i=start;i<xyz.length/3;i++){
          const x=xyz[3*i]-h.x,z=xyz[3*i+2]-h.z;
          bays[2*i]=Math.round((x*dx+z*dz)*4)*32+code;
          bays[2*i+1]=Math.round((z*dx-x*dz)*32);
        }
      }
    }
    if(axis){
      const scale=axis.widths.find(([d])=>d===h.height)[1];
      for(let i=start*3;i<xyz.length;i+=3){
        xyz[i]=axis.x+(xyz[i]-axis.x)*scale;
        xyz[i+2]=axis.z+(xyz[i+2]-axis.z)*scale;
      }
    }
    const plant=!axis&&(h.shape==='flat'||!h.pitched&&(!look.mode||look.mode==='flat'))&&roofPlant(h,seed);
    if(plant){
      const {x,z,w,d,h:rise,yaw,lid,side}=plant,c=Math.cos(yaw),s=Math.sin(yaw);
      const a=xyz.length/3;
      for(const [u,v] of [[-w,-d],[w,-d],[w,d],[-w,d]]){
        const px=x+(c*u+s*v)/2,pz=z+(c*v-s*u)/2;
        tint.set(side);point(px,top,pz,.72);point(px,top+rise,pz);
        tint.set(lid);point(px,top+rise,pz);
      }
      for(let i=0;i<4;i++){
        const p=a+i*3,q=a+(i+1)%4*3;
        faces.push(p,p+1,q+1,p,q+1,q);
      }
      faces.push(a+2,a+8,a+5,a+2,a+11,a+8);
    }
    tint.set(coat);
    // Match the street facade's storey rule and bay pitch. Leave solid
    // structures, raised parts and custom landmark skins to their owners.
    const rise=top-y-(h.lift||0);
    const glazed=rise>=3&&(h.size>=25||look.towerSkin)&&!shrine&&!h.part&&!h.campusArt&&
      !['garage','garages','industrial','warehouse','shed','roof','tank'].includes(h.kind);
    const levels=glazed?windowRows(rise,h.levels||h.estimate||Math.round((pitchForm?.mid?h.height:rise)/3.85)):0;
    const zone=look.skylineFamily;
    const treatment=zone===3?'balcony':zone===2?'ribbon':zone===0||zone===1?
      ((seed>>>24&3)===0?'ribbon':'vertical'):look.districtStyle?.facade;
    const family=levels&&(look.wallTier===3||look.windowTier===3)?look.towerSkin||wallCodes[treatment]||0:0;
    const ribbon=treatment==='ribbon'&&levels>3||treatment!=='vertical'&&(h.design==='glass'||levels>=8);
    const pitch=look.towerSkin?1.75:treatment==='vertical'?2.65:ribbon?3.6:h.design==='brick'||treatment==='brick'?2.85:3.45;
    if(axis){
      towerWalls(h,axis,y,ground,levels,ribbon,pitch,family,point,faces);
      return;
    }
    for(const ring of h.rim){
      const first=xyz.length/3;
      let u=family;
      for(let i=0;i<ring.length;i++){
        const [x,z]=ring[i],next=ring[(i+1)%ring.length];
        const bottom=h.lift?y+h.lift:Math.min(y,ground(x,z))-.4;
        const v=levels?Math.round(32*levels*(top-bottom)/rise)*(ribbon?-1:1):0;
        const a=point(x,bottom,z,.53,u,v);
        point(x,top,z,.92,u);
        // Alternate UV direction at each corner. The symmetric pattern
        // only one extra pair when the closing bay differs.
        const cols=levels?Math.max(look.towerSkin?1:0,Math.round(Math.hypot(next[0]-x,next[1]-z)/pitch)):0;
        u+=(u>family?-1:1)*cols*32;
        let b=a+2;
        if(i===ring.length-1){
          b=first;
          if(levels&&u!==family){
            b=point(next[0],xyz[first*3+1],next[1],.53,u,bays[first*2+1]);
            point(next[0],top,next[1],.92,u);
          }
        }
        faces.push(a,a+1,b+1,a,b+1,b);
      }
    }
    // A landmark can supply its own distant roof in the same block draw.
    h.campusArt?.skyline?.(h,top,triangle);
  }
  function ribbon(s,rail){
    const [x,z,dx,dz,w]=s,l=Math.hypot(dx,dz);
    if(!l||!rail&&w<3)return;
    const u=dx/l,v=dz/l;
    tint.set(rail?'#766758':w>=9?'#555b68':w>=5?'#676d77':'#bdbcb7');
    // Slightly overlap road ends around bends. Use the fitted height where
    // the street graph has already solved a bridge or its approach.
    const start=xyz.length/3;
    for(const sign of [-1,1]){
      const section=sign<0?s.deck?.start:s.deck?.end;
      const along=sign*(l*.5+.15);
      for(const side of [-1,1]){
        const d=side*w*.5*(section?.[2]??1),t=along+d*(section?.[1]||0);
        const a=x+u*t+v*d,b=z+v*t-u*d;
        const h=section?section[0]+section[3]*(ground(a,b)-ground(x+u*t,z+v*t)):ground(a,b);
        point(a,h+.14,b);
      }
    }
    faces.push(start,start+2,start+3,start,start+3,start+1);
  }
  function tree([x,z,kind]){
    const seed=(Math.floor(x*17)^Math.floor(z*13))&31;
    if(compactGraphics&&seed<9)return;
    const r=(kind==='wood'?3.8:2.3)+seed*.065,y=ground(x,z);
    tint.set(leaf[seed&3]);
    const a=point(x,y+r*2.45,z),b=point(x,y-.3,z,.48);
    point(x+r,y+r,z,.75);point(x,y+r,z+r,.8);
    point(x-r,y+r,z,.72);point(x,y+r,z-r,.84);
    for(let i=0;i<4;i++){
      const p=a+2+i,q=a+2+((i+1)&3);
      faces.push(a,q,p,b,p,q);
    }
  }
  // Even one downtown batch can contain hundreds of buildings. Return to
  // the frame budget between small groups of features, never mid-polygon.
  let work=0;
  for(const c of cells){
    c.start=faces.length;
    const spans=c.spans=[];
    for(const p of c.parts){
      for(const h of p.houses){
        const start=faces.length;
        house(h);work+=(photo?24:6)+h.rim[0].length*(h.towerSection?.axis?.widths.length||1);
        if(faces.length>start)spans.push(start,faces.length,h);
        if(work>=96){work=0;yield}
      }
      for(const r of p.roads){ribbon(r,false);if((work+=3)>=96){work=0;yield}}
      for(const r of p.rails){ribbon(r,true);if((work+=3)>=96){work=0;yield}}
      for(const t of p.trees){tree(t);if((work+=2)>=96){work=0;yield}}
    }
    c.end=faces.length;
  }
  if(!faces.length)return;
  if(work)yield;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('uv',new T.Int16BufferAttribute(bays,2));
  g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true));
  g.setIndex(faces);
  g.computeBoundingSphere();
  // Retain the actual rendered house ranges while a replacement bakes.
  // Pending cells may already belong to a different tile revision.
  return {mesh:new T.Mesh(g,paint),cells:cells.map(({k,start,end,spans})=>({k,start,end,spans}))};
}

// One car-window view of a 128 m block. Use the same mapped roof and
// window renderer as the skyline while the player is passing at speed.
export function railView(group,houses,ground,seedFor,coords){
  if(!houses.length)return;
  const work=bake([{parts:[{houses,roads:[],rails:[],trees:[]}]}],ground,seedFor,coords);
  let step;
  do{step=work.next()}while(!step.done);
  if(step.value)group.add(step.value.mesh);
}

export function skyline(scene,ground,cell,blocks,seedFor,frame,photo,inside){
  const slots=new Map(),byCell=new Map(),covered=new Set(),dirty=new Set();
  let queue=[],stamp='',version=-1,sources=[],filtered=new Map();
  function dispose(batch){
    if(!batch)return;
    for(const c of batch.cells)byCell.delete(c.k);
    batch.mesh.removeFromParent();batch.mesh.geometry.dispose();
  }
  function reset(){
    for(const s of slots.values())dispose(s.live);
    slots.clear();byCell.clear();covered.clear();dirty.clear();queue=[];sources=[];filtered.clear();stamp='';version=-1;
  }
  function changed(c){
    return c.parts.some((p,i)=>p.deckVersion!==c.decks[i]);
  }
  function collect(i,j){
    const cells=[];
    for(let x=2*i;x<2*i+2;x++)for(let z=2*j;z<2*j+2;z++){
      const k=x+','+z,parts=[];
      for(const map of sources){
        const p=map.get(k);
        if(p)parts.push(filtered.get(p)??p);
      }
      if(parts.length)cells.push({k,parts,decks:parts.map(p=>p.deckVersion)});
    }
    return cells;
  }
  function matches(old,cells){
    return old.length===cells.length&&cells.every(({k,parts},n)=>{
      const c=old[n];
      return k===c.k&&parts.length===c.parts.length&&parts.every((p,m)=>p===c.parts[m]);
    });
  }
  function plan(a,b,rev,tiles,maskVersion,reach=horizon){
    const next=[a,b,rev,maskVersion,photo?.epoch,reach].join(',');
    if(stamp===next)return;
    stamp=next;
    // Photo completions also bump maskVersion. Keep tile membership and
    // partial bakes when their actual source cells have not changed.
    const maps=[];
    for(const t of tiles.values()){
      const cells=(t.data||t.preview)?.cells;
      if(cells)maps.push(cells);
    }
    const remap=maps.length!==sources.length||maps.some((m,i)=>m!==sources[i]);
    if(remap)filtered=authoredParts(maps.flatMap(m=>[...m.values()]),inside,filtered);
    sources=maps;
    const r=reach/cell+1;
    queue=[];
    for(let i=Math.floor((a-r)/2);i<=(a+r)/2;i++)
    for(let j=Math.floor((b-r)/2);j<=(b+r)/2;j++){
      const distance=(2*i+.5-a)**2+(2*j+.5-b)**2;
      if(distance>r*r)continue;
      const key=i+','+j;
      let s=slots.get(key);
      if(!s){s={cells:[]};slots.set(key,s)}
      s.stamp=stamp;
      // Refresh only the batches under newly completed imagery. A survey
      // revision or a mask change alone must not discard a partial bake.
      const coveredPhoto=photo?.intersects(2*i*cell,2*j*cell,2*cell);
      const repaint=coveredPhoto&&s.photoEpoch!==photo.epoch;
      if(coveredPhoto)s.photoEpoch=photo.epoch;
      const regrade=repaint||s.rev!==rev||s.cells.some(changed);
      if(remap||regrade){
        const cells=collect(i,j);
        if(regrade||!matches(s.cells,cells)){
          s.cells=cells;s.rev=rev;
          s.job=cells.length?bake(cells,ground,seedFor,frame.coords,coveredPhoto?photo:undefined):null;
          if(!s.job){dispose(s.live);s.live=null}
        }
      }
      if(s.job){s.distance=distance;queue.push(s)}
    }
    for(const [k,s] of slots)if(s.stamp!==stamp){dispose(s.live);slots.delete(k)}
    queue.sort((p,q)=>q.distance-p.distance);
  }
  let lastReview=-1;
  function reveal(batch){
    const {mesh,cells}=batch;
    let mask=0;
    for(let i=0;i<cells.length;i++)if(!blocks.has(cells[i].k))mask|=1<<i;
    const review=frame?.reviewRevision||0;
    if(batch.mask===mask&&batch.review===review)return;
    batch.mask=mask;batch.review=review;
    const g=mesh.geometry;
    if(!mask){mesh.visible=false;return}
    mesh.visible=true;
    // Most batches never overlap the full-detail neighbourhood. Only
    // duplicate indices for a genuinely disjoint selection of cells.
    const left=31-Math.clz32(mask&-mask),right=31-Math.clz32(mask);
    // Beijing alone registers reviewCourse. Its replacement predicate
    // matches raw tile rings, including the raised roof. Never edit the
    // source houses or mask neighbouring paving, roads and trees.
    const covers=frame?.reviewCourse?frame.surveyCovers:null;
    let cuts;
    if(covers)for(let i=left;i<=right;i++)if(mask&(1<<i)){
      const spans=cells[i].spans;
      for(let j=0;j<spans.length;j+=3)if(covers(spans[j+2])){
        (cuts??=[]).push(spans[j],spans[j+1]);
      }
    }
    if(!cuts&&mask===((2<<right)-(1<<left))){
      // When the full-detail boundary passes, keep only one index buffer.
      if(batch.indices){
        g.index.array.set(batch.indices);g.index.needsUpdate=true;batch.indices=null;
      }
      g.setDrawRange(cells[left].start,cells[right].end-cells[left].start);return;
    }
    batch.indices??=g.index.array.slice();
    let n=0,cut=0;
    for(let i=0;i<cells.length;i++)if(mask&(1<<i)){
      const {start,end}=cells[i];
      let cursor=start;
      while(cuts&&cut<cuts.length&&cuts[cut]<end){
        const stop=cuts[cut++];
        g.index.array.set(batch.indices.subarray(cursor,stop),n);n+=stop-cursor;
        cursor=cuts[cut++];
      }
      g.index.array.set(batch.indices.subarray(cursor,end),n);n+=end-cursor;
    }
    mesh.visible=n>0;
    g.setDrawRange(0,n);g.index.needsUpdate=true;
  }
  function update(generation){
    // A review can mount or retire without a single block changing.
    // Repack live ranges now. Finished jobs call reveal with the same
    // current review before they enter the scene.
    const review=frame?.reviewRevision||0;
    if(lastReview!==review){
      lastReview=review;
      for(const s of slots.values())if(s.live)dirty.add(s.live);
    }
    if(version!==generation||dirty.size){
      version=generation;
      // A refined street with the same key doesn't change which previews
      // are visible. Only repack neighbours of added or removed blocks.
      for(const k of covered)if(!blocks.has(k)){covered.delete(k);dirty.add(byCell.get(k))}
      for(const k of blocks.keys())if(!covered.has(k)){covered.add(k);dirty.add(byCell.get(k))}
      for(const batch of dirty)if(batch)reveal(batch);
      dirty.clear();
    }
    if(!queue.length)return;
    const until=performance.now()+(compactGraphics?.65:1.25);
    for(let completed=0;completed<3&&queue.length;){
      const s=queue[queue.length-1],step=s.job.next();
      if(step.done){
        queue.pop();completed++;s.job=null;
        dispose(s.live);s.live=step.value;
        if(s.live){
          for(const c of s.cells)byCell.set(c.k,s.live);
          reveal(s.live);scene.add(s.live.mesh);
        }
      }
      if(performance.now()>=until)break;
    }
  }
  return {plan,update,reset,get pending(){return queue.length}};
}
