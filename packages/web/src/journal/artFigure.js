// One self-contained miniature. The original builders run at a level origin,
// with no collision store, street cells, Record anchors or live scene meshes.
import * as T from 'three';
import { artworks } from '../worlds/earth/districts/publicArt.js';
import { sculpture } from '../worlds/earth/districts/artGeometry.js';

const ground = () => 0;
const point = (x,y,z) => [x,y,z];

// Some builders append their own mesh. The rest use the street renderer’s
// box and face callbacks. Batch those parts together for a single draw.
function workshop(parent) {
  const { block, face, vertices, rgb, indices } = sculpture(0,0,ground);
  function finish() {
    if (!indices.length) return;
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute('color', new T.Float32BufferAttribute(rgb,3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    parent.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
  }
  return {
    parent, block, finish,
    box:(x,y,z,w,h,d,yaw,color) => block(x,y,z,w,h,d,color,yaw),
    tri:(a,b,c,color) => face([a,b,c],color),
    quad:(a,b,c,d,color) => face([a,b,c,d],color),
  };
}

// Earlier records only saved an ID. Most prefixes match the region name.
// Allow only the known model packs, including older city-specific aliases.
const packs = new Set(('courroyale andes atlantic austral bayside eastasia eastus euro frisco garden harbour melbourne '+
  'nile nordic pacific plaza southern straits trail vancouver westus brussels concourse jacaranda fynbos prairie hangang maguey sakura deccan hanse iberia polder sutro savanna fogbelt lusitania maple istanbul formosa vistula carioca italia hibernia bohemia donau andesco helvetia flanders adria vlaams baltica fjord mexplaza southatlas slovenia lima baywalk civicwalk baysteps bayline moscone chileno slovakia pacifica ube bayshore cypressbay toronto sunsetbay embarcadero presidioart parkcast clyde fairmount denver oslo perth boston siam paloalto stanfordrodin stanfordquad murphygarden bruinplaza stonebend').split(' '));
const cities = new Map([
  ['uk','atlantic'],['dub','atlantic'],['dlr','atlantic'],['london','atlantic'],['wlg','atlantic'],
  ['van','vancouver'],['pld','garden'],['gre','trail'],['uga','trail'],['sf','frisco'],['mel','melbourne'],
]);

// Labels saved before measurements were added can use their own tile.
// Load only when one such miniature is actually requested. Never load a
// full regional catalog or apply a neighbouring sculpture's dimensions.
async function originalSizes(entry,model) {
  if (entry.sizes) return entry.sizes;
  if (model!=='andesco'||!entry.destination?.center) return {};
  const [{localArtBatches},{projection}]=await Promise.all([
    import('../worlds/earth/districts/artLibrary.js'),import('../worlds/earth/geography/projection.js')
  ]);
  const frame=projection();
  frame.center(...entry.destination.center);
  for await (const batch of localArtBatches(Math.floor(frame.ox),Math.floor(frame.oz))) {
    const row=batch.find(([id])=>id===entry.id);
    if (!row) continue;
    const {height,estimatedHeight,width,depth,radius}=row[1];
    return {height,estimatedHeight,width,depth,radius};
  }
  return {};
}

async function regional(entry,kit) {
  const { id, name, material } = entry;
  const prefix = id.split('-')[0];
  const model = packs.has(entry.model) ? entry.model : cities.get(prefix) || prefix;
  if (!packs.has(model)) return;
  const [pack,sizes] = await Promise.all([
    import('../worlds/earth/districts/'+model+'Models.js'),originalSizes(entry,model)
  ]);
  const draw=pack[model];
  const eye = entry.pose?.[0];
  const pose = Array.isArray(eye) && eye.length===3 && eye.every(Number.isFinite) ? entry.pose : [[0,0,1]];
  const yaw = Number.isFinite(entry.yaw) ? entry.yaw : Math.atan2(pose[0][0],pose[0][2]);
  draw({id,x:0,z:0,work:{...sizes,name,material,pose,yaw}},ground,kit);
  kit.parent.rotation.y = -Math.atan2(pose[0][0],pose[0][2]);
}

async function build(entry, kit) {
  const { id } = entry;
  if(id?.startsWith('anderson-2014-1-')){
    const {andersonFigure}=await import('../worlds/earth/districts/visits/anderson_2631_6352.js');
    return andersonFigure(id,{...kit,T});
  }
  if(['dc-washington-houdon','dc-washington-lee','dc-washington-shure','dc-washington-shield'].includes(id)){
    const {lobbyFigure}=await import('../worlds/earth/districts/washingtonLobby.js');
    return lobbyFigure(id,kit.parent);
  }
  if(id==='nmnh-waterhole'){
    const {waterholeFigure}=await import('../worlds/earth/districts/rotunda.js');
    return waterholeFigure(kit.parent);
  }
  if(id==='moore-vaults'||id==='moore-galleries'){
    const {mooreFigure}=await import('../worlds/earth/districts/mooreLobby.js');
    return mooreFigure(id,kit.parent);
  }
  if (['inv779','inv142','inv147','inv570','inv138','inv146','inv752','inv750','inv742','inv148','inv748','inv137','inv402','inv818','inv139','rf2110','inv125'].includes(id)) {
    const {paintingFigure}=await import('../worlds/earth/districts/denon.js');
    return paintingFigure(id,kit.parent);
  }
  if (!Object.hasOwn(artworks,id)) return regional(entry,kit);
  const work = artworks[id], site = {id,x:0,z:0,work,preview:true};
  const {parent,quad,block} = kit;
  if (work.existing) {
    const { monument } = await import('../worlds/earth/districts/monument.js');
    return monument(work.existing,0,0,ground,kit);
  }
  if (work.model) {
    const draw = work.model==='bean' ? (await import('../worlds/earth/districts/cloudGate.js')).cloudGate
      : work.model==='liberty' ? (await import('../worlds/earth/districts/liberty.js')).liberty
      : work.model==='wall' ? (await import('../worlds/earth/districts/mutianyu.js')).mutianyu
      : work.model==='pyramid' ? (await import('../worlds/earth/districts/giza.js')).giza
      : (await import('../worlds/earth/districts/outdoorModels.js')).draw;
    return draw(site,ground,kit);
  }
  switch (id) {
    case 'berkeley-campanile': {
      const { campanile } = await import('../worlds/earth/districts/campanile.js');
      // Just the seven footprint vertices from the campus survey.
      const rim=[[[6.5,3.5],[-3.7,6.3],[-6.4,-3.6],[-4.1,-4.2],[-1.5,-4.9],[1.1,-5.6],[3.8,-6.3]]];
      return campanile({base:0,rim},{...kit,ground,stoneFace:quad,preview:true});
    }
    case 'berkeley-ludwig':
    case 'berkeley-sather-reliefs':
      return (await import('../worlds/earth/districts/sproulLandmarks.js')).sproulFigure(parent,id);
    case 'taihedian-sundial': {
      const {taiheDial}=await import('../worlds/earth/districts/reviewed/pavilions.js');
      const angle=-.02646;
      parent.rotation.y=-angle;
      function emit(g,t,x,y,z){
        const v=g.attributes.position;
        const pt=i=>{
          const j=g.index?g.index.getX(i):i;
          return [x+v.getX(j),y+v.getY(j),z+v.getZ(j)];
        };
        for(let i=0;i<(g.index?.count??v.count);i+=3)kit.tri(pt(i),pt(i+1),pt(i+2),t);
        g.dispose();
      }
      return taiheDial({parts:[{b:[0,0,0,0,angle]}],taihe:{c:Math.cos(angle),s:Math.sin(angle)}},
        0,{T,box:block,emit},0,0);
    }
    case 'berkeley-1877-sundial':
      return (await import('../worlds/earth/districts/sundial.js')).sundialFigure(parent);
    case 'berkeley-doe-athena':
      return (await import('../worlds/earth/districts/doeAthena.js')).doeAthena(parent);
    case 'berkeley-monmouth':
      return (await import('../worlds/earth/districts/monmouth.js')).monmouthFigure(parent);
    case 'berkeley-mitchell':
      // The bronze basin faces north, away from the default viewer.
      parent.rotation.y = Math.PI;
      return (await import('../worlds/earth/districts/mitchell.js')).mitchellFigure(parent);
    case 'berkeley-rondo-ii':
      return (await import('../worlds/earth/districts/northside.js')).rondoPool(parent);
    case 'berkeley-glade-seals': {
      const canvas = (await import('../worlds/earth/districts/northside.js')).gladeSealCanvas();
      if (!canvas) return;
      // Mount one of the original inlays upright in a solid bronze setting.
      const map = new T.CanvasTexture(canvas);
      map.colorSpace = T.SRGBColorSpace;
      const rim = new T.CylinderGeometry(1,1,.14,64).rotateX(Math.PI/2);
      parent.add(new T.Mesh(rim,new T.MeshStandardMaterial({color:0xae8040})));
      const front = new T.CircleGeometry(1,64).translate(0,0,.071);
      parent.add(new T.Mesh(front,new T.MeshLambertMaterial({map,alphaTest:.35})));
      return;
    }
    case 'berkeley-durant-lions': {
      const { durantCarvings } = await import('../worlds/earth/districts/durantArt.js');
      const {guardian} = durantCarvings({...kit,point,grade:ground,contact(){}});
      return guardian(1);
    }
    case 'berkeley-giannini-harvest': {
      const { harvest } = await import('../worlds/earth/districts/gianniniArt.js');
      function stroke(x,y,u,v,z,w,color) {
        const k=.5*w/Math.hypot(u-x,v-y),dx=(v-y)*k,dy=(x-u)*k;
        quad([x+dx,y+dy,z],[u+dx,v+dy,z],[u-dx,v-dy,z],[x-dx,y-dy,z],color);
      }
      return harvest(0,0,{point,slab:block,quad,stroke});
    }
    case 'berkeley-pelican-capitals': {
      const { pelican } = await import('../worlds/earth/districts/anthonyArt.js');
      block(0,-.22,.1,.19,.44,.23,0x573327);
      block(0,.07,.16,.43,.14,.36,0x573327);
      return pelican(block,0,0);
    }
    case 'seoul-geunjeongjeon-dapdo': {
      const {phoenixStone}=await import('../worlds/earth/districts/reviewed/seoulPlan.js');
      const stone=phoenixStone(T);
      stone.rotation.x=1.04;
      parent.add(stone);
      return;
    }
    case 'shibuya-hachiko': {
      const {hachikoFigure}=await import('../worlds/earth/districts/visits/q62124995_14549_6452.js');
      return hachikoFigure(kit);
    }
    case 'miyamasu-kobayashi':
    case 'miyamasu-1906':
    case 'miyamasu-udagawa': {
      const {westFigure}=await import('../worlds/earth/districts/visits/q106852577_14550_6452.js');
      return westFigure(id,kit);
    }
    case 'miyamasu-basho-stone': {
      const {bashoFigure}=await import('../worlds/earth/districts/visits/q106852577_14550_6452.js');
      return bashoFigure(kit);
    }
    case 'miyamasu-meiji-marker': {
      const {meijiFigure}=await import('../worlds/earth/districts/visits/q106852577_14550_6452.js');
      return meijiFigure(kit);
    }
    case 'miyamasu-mitake-wolves': {
      const {wolfPairFigure}=await import('../worlds/earth/districts/visits/q106852577_14550_6452.js');
      return wolfPairFigure(kit);
    }
    case 'kyoto-romon-foxes': {
      const {gateFoxes}=await import('../worlds/earth/districts/reviewed/fushimi.js');
      parent.rotation.y=Math.PI/2;
      gateFoxes(kit);
      return;
    }
    case 'sf-pierpoint-orbital':
      return (await import('../worlds/earth/districts/anthropicOffice.js')).orbital({...site,ring:[]},ground,kit);
    case 'sf-pierpoint-ichiren':
      return (await import('../worlds/earth/districts/anthropicOffice.js')).ichiren(point,block,(x,z)=>[x,0,z],kit);
    case 'ucla-black-experience': {
      const {blackExperience}=await import('../worlds/earth/districts/ackermanEast.js');
      return blackExperience(T,parent,0,0,0,true);
    }
    case 'ucla-baca-tierra': {
      const {tierra}=await import('../worlds/earth/districts/ackermanEast.js');
      parent.rotation.y=Math.PI;
      return tierra(T,parent,0,0,0,true);
    }
    case 'stanford-lathrop-lasuen': {
      const {lasuenSculpture}=await import('../worlds/earth/districts/visits/q18153439_2632_6352.js');
      parent.rotation.y=-.262;
      return lasuenSculpture(T,parent,0,0,0);
    }
    case 'stanford-sima': {
      const {carveSima}=await import('../worlds/earth/districts/visits/mcmurtry_2631_6352.js');
      parent.rotation.y=-.25846;
      return carveSima(T,parent,0,0,true);
    }
    case 'ucla-powell-owl': {
      const {carvePowell}=await import('../worlds/earth/districts/visits/q4405663_2801_6540.js');
      parent.rotation.y=Math.PI;
      return carvePowell(T,parent,true);
    }
    case 'stanford-memorial-mosaic': {
      const { churchWall } = await import('../worlds/earth/regions/us/stanford/stanford.js');
      // The original tesserae, windows and arches on one section of wall.
      block(0,12.3,.68,24,8.5,.91,0xe4b881);
      for (const z of [0,1]) kit.tri([-12,16.5,z],[0,22.1,z],[12,16.5,z],0xe4b881);
      for (const x of [-12,12]) quad([x,16.5,0],[0,22.1,0],[0,22.1,1],[x,16.5,1],0xba563c);
      parent.rotation.y = Math.PI;
      return churchWall({campusArt:{edge:0},doors:[],lift:0},
        {...kit,x:-12,z:0,u:12,v:0,l:24,i:0,wall:16.5,base:0});
    }
  }
}

export async function artFigure(entry) {
  if(entry.id?.startsWith('summit-')){
    const {summitFigure}=await import('../worlds/earth/districts/summitArt.js');
    const figure=summitFigure(entry.id);
    if(figure)return figure;
  }
  if(entry.id==='everest-ochre'||entry.id==='everest-pack'){
    const {memorialFigure}=await import('../worlds/earth/districts/everest.js');
    return memorialFigure(entry.id);
  }
  const obj = new T.Group(), kit = workshop(obj);
  function free() {
    obj.traverse(o => {
      if (!o.isMesh) return;
      if (o.isInstancedMesh) o.dispose();
      o.geometry.dispose();
      for (const material of Array.isArray(o.material) ? o.material : [o.material]) {
        material.map?.dispose();
        material.dispose();
      }
    });
    obj.clear();
  }
  try {
    await build(entry,kit);
    kit.finish();
    const bounds = new T.Box3().setFromObject(obj);
    const size = bounds.getSize(new T.Vector3()).length();
    if (size > 0 && Number.isFinite(size)) {
      // The viewer uses one short camera frustum for insects and towers alike.
      obj.scale.setScalar(3/size);
      return {obj,free};
    }
  } catch (error) {
    console.warn('Artwork model unavailable',entry.id,error);
  }
  free();
  return null;
}
