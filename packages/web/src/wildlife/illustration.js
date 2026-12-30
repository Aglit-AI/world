import {catalogForm,catalogSpec,proportions} from './catalogShapes.js';
import {sculptNormals} from './sculptNormals.js';
// One mesh for the selected record. Never materialize the catalogue in WebGL.
import * as T from 'three';
import {G} from '../core.js';
import {plantId} from '../worlds/earth/ecology/plantIdentity.js';
// Retain immutable CPU arrays only. Each viewer owns its GPU buffers,
// material and animation uniforms, so closing one cannot break another.
const recent=new Map(),budget=2*1024*1024;
let used=0;
function cached(key){
  const data=recent.get(key);
  if(!data)return;
  recent.delete(key);
  recent.set(key,data);
  const geometry=new T.BufferGeometry();
  for(const [name,array] of data.arrays)geometry.setAttribute(name,new T.BufferAttribute(array,3));
  const material=data.lambert
    ?new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    :new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.87});
  const obj=new T.Mesh(geometry,material);
  obj.name=data.name;
  obj.userData.illustrative=data.illustrative;
  return {obj,free(){geometry.dispose();material.dispose()}};
}
function remember(key,obj){
  if(recent.has(key)||obj.userData.stroke||obj.geometry.index)return;
  const arrays=[];
  let bytes=0;
  for(const [name,attr] of Object.entries(obj.geometry.attributes)){
    if(attr.itemSize!==3||attr.normalized)return;
    arrays.push([name,attr.array]);
    bytes+=attr.array.byteLength;
  }
  if(bytes>budget/2)return;
  while(used+bytes>budget||recent.size>=12){
    const oldest=recent.keys().next().value;
    used-=recent.get(oldest).bytes;
    recent.delete(oldest);
  }
  recent.set(key,{arrays,bytes,name:obj.name,lambert:obj.material.isMeshLambertMaterial,
    illustrative:obj.userData.illustrative});
  used+=bytes;
}

// The field and Examine use the compact mesh. Keep the Journal still.
// Install after the cache lookup so each visible bird owns its own pose.
function toucanPose(obj,longBill){
  const nod={value:0},unit={value:longBill?.00553:.00445};
  obj.onBeforeRender=()=>{
    const t=G.time.playSec*(longBill?1.68:2.25)+obj.id;
    nod.value=(longBill?.085:.125)*Math.sin(t)*(.5+.5*Math.cos(t*.39));
  };
  obj.material.onBeforeCompile=shader=>{
    shader.uniforms.nod=nod;shader.uniforms.birdUnit=unit;
    shader.vertexShader='uniform float nod, birdUnit;\n'+shader.vertexShader
      .replace('#include <beginnormal_vertex>',`
        #include <beginnormal_vertex>
        float tilt=nod*smoothstep(29.,37.,position.y/birdUnit);
        mat2 turnBill=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt));
        objectNormal.xy=turnBill*objectNormal.xy;
      `).replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec2 neck=vec2(6.,34.)*birdUnit;
        transformed.xy=turnBill*(position.xy-neck)+neck;
      `);
  };
}

export async function illustrate(row,signal,compact=false){
  if(signal.aborted)return null;
  if(row[4]!=='animal'&&row[4]!=='bird')return build(row,signal,compact);
  const key=JSON.stringify([compact,row[0],row[1],row[4],row[5],row[6],row[7],row[9],
    row.life?.cl,row.life?.aphia,row.life?.shape]);
  const hit=cached(key);
  const figure=hit||await build(row,signal,compact);
  if(figure&&!signal.aborted){
    if(!hit)remember(key,figure.obj);
    if(compact&&(row[1]==='Ramphastos tucanus'||row[1]==='Ramphastos vitellinus'))
      toucanPose(figure.obj,row[1]==='Ramphastos tucanus');
  }
  return figure;
}

async function build(row,signal,compact){
  if(row[4]==='plant'&&plantId(row[1])==='Ginkgo'){
    const {ginkgoFigure}=await import('../worlds/earth/districts/ginkgo.js');
    return signal.aborted?null:ginkgoFigure(T,compact);
  }
  if(row[4]==='plant'&&plantId(row[1])==='London plane'){
    const {planeFigure}=await import('../worlds/earth/districts/planes.js');
    return signal.aborted?null:planeFigure(compact);
  }
  let spec=(await import('../worlds/ocean/life/marineLife.js')).marineByName.get(row[1])||
    (row.life?.aphia&&(await import('../worlds/ocean/life/seaCatalog.js')).seaSpec(row));
  // Keep curated figures. A distribution-only record can still have a
  // class reconstruction, without pretending it has a measured depth.
  if(!spec||!spec.shape||spec.shape==='range'){
    const shape=catalogForm(row);
    if(shape)spec=catalogSpec(row,shape);
    else if(row[4]==='animal'||row[4]==='bird')spec=null;
  }
  // Some guide-only marine records have a broad placeholder even though
  // their family has a detailed builder. Preserve curated seabird profiles.
  // The two surveyed river dolphins have species-specific freshwater
  // profiles in marineSculpt. Skip the generic offshore cetacean rig.
  if(row[1]==='Inia geoffrensis'||row[1]==='Sotalia fluviatilis')spec=null;
  if(spec?.guideOnly&&row[4]==='animal'){
    const {shape}=spec;
    const bird=shape==='bird'&&spec.mode!=='air';
    const insect=shape==='insect'&&row[5]==='Hexapoda';
    const croc=shape==='reptile'&&row[5]==='Crocodylia';
    if(shape==='reptile'&&(row[6]==='Mosasauridae'||row[7]==='Plesiosauria')){
      spec={...spec,shape:row[7]==='Plesiosauria'?'plesiosaur':'mosasaur',illustrative:true};
    }else if(bird||insect||croc||shape==='mammal'||shape==='frog'||row[6]==='Iguanidae'){
      row=row.slice();
      if(bird){row[4]='bird';row[5]='Aves'}
      if(insect)row[5]='Insecta';
      if(croc){row[5]='Reptilia';row[7]='Crocodylia'}
      if(shape==='frog'){row[5]='Amphibia';row[7]='Anura'}
      spec=null;
    }
  }
  if(spec){
    if(spec.shape==='range'){
      const {marineCells}=await import('./grid.js');
      spec.cells=await marineCells(row[1],signal);
      if(!spec.cells.length){
        const {readPage}=await import('../journal/speciesReader.js');
        spec.cells=(await readPage('sea-aliases.bin',signal))[row.life.aphia]||[];
      }
    }
    const {oceanPortrait}=await import('../worlds/ocean/life/oceanFigure.js');
    if(signal.aborted)return null;
    const figure=oceanPortrait(T,spec,compact);
    figure.obj.name=row[1];
    if(spec.illustrative){
      figure.obj.userData.illustrative=true;
    }
    return figure;
  }
  const sculpt = row[4]==='plant'
    ? (await import('./plantSculpt.js')).plantSculpt
    : (await import('./animalSculpt.js')).animalSculpt;
  if(signal.aborted)return null;
  const coords=[],rgb=[],c=new T.Color();
  let minY=Infinity;
  const wings=compact&&row[1]==='Calypte anna'?[]:null;
  const shape=sculpt(row,(p,q,r,color,wing=0)=>{
    if(wings)wings.push(wing,wing,wing);
    minY=Math.min(minY,p[1],q[1],r[1]);
    coords.push(...p,...q,...r);
    c.setHex(color);
    for(let k=0;k<3;k++)rgb.push(c.r,c.g,c.b);
  },compact);
  if(!shape||!coords.length)return null;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.translate(0,-minY,0);
  if(row[4]==='plant')geometry.computeVertexNormals();
  else sculptNormals(geometry);
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.87,flatShading:row[4]==='plant'});
  const obj=new T.Mesh(geometry,material);
  obj.name=row[1];
  if(row.life?.cid&&!row.life.shape&&row[4]!=='plant'){
    geometry.scale(...proportions(row[1]));
    obj.userData.illustrative=true;
  }
  if(wings){
    // One mesh and one uniform. Rotate each wing about its own shoulder.
    geometry.setAttribute('wing',new T.Float32BufferAttribute(wings,1));
    const stroke={value:0},shoulder={value:.042-minY};
    material.onBeforeCompile=shader=>{
      shader.uniforms.stroke=stroke;shader.uniforms.shoulder=shoulder;
      shader.vertexShader='attribute float wing; uniform float stroke, shoulder;\n'+shader.vertexShader
        .replace('#include <beginnormal_vertex>',`
          #include <beginnormal_vertex>
          float beat=wing*stroke;
          mat2 sweep=mat2(cos(beat),sin(beat),-sin(beat),cos(beat));
          objectNormal.yz=sweep*objectNormal.yz;
        `).replace('#include <begin_vertex>',`
          #include <begin_vertex>
          vec2 pivot=vec2(shoulder,wing*.006);
          transformed.yz=sweep*(transformed.yz-pivot)+pivot;
        `);
    };
    obj.userData.stroke=stroke;
  }
  return {obj,free(){geometry.dispose();material.dispose()}};
}
