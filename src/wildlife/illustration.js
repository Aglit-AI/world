import {sculptNormals} from './sculptNormals.js';
// One mesh for the selected record. Never materialize the catalogue in WebGL.
import * as T from 'three';
import {plantId} from '../berkeley/plantIdentity.js';
export async function illustrate(row,signal,compact=false) {
  if(row[4]==='plant'&&plantId(row[1])==='London plane'){
    const {planeFigure}=await import('../berkeley/planes.js');
    return signal.aborted?null:planeFigure(compact);
  }
  const spec=(await import('./marineLife.js')).marineByName.get(row[1])||
    (row.life?.aphia&&(await import('./seaCatalog.js')).seaSpec(row));
  if(spec){
    if(spec.shape==='range'){
      const {marineCells}=await import('./grid.js');
      spec.cells=await marineCells(row[1],signal);
      if(!spec.cells.length){
        const {readPage}=await import('../speciesReader.js');
        spec.cells=(await readPage('sea-aliases.bin',signal))[row.life.aphia]||[];
      }
    }
    const {oceanPortrait}=await import('./oceanFigure.js');
    return signal.aborted?null:oceanPortrait(T,spec);
  }
  const sculpt = row[4]==='plant'
    ? (await import('./plantSculpt.js')).plantSculpt
    : /^(Hydrochoerus hydrochaeris|Papio anubis|Nyctereutes viverrinus|Rattus rattus|Rattus norvegicus)$/.test(row[1])
    ? (await import('./mammalDetail.js')).mammalDetail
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
