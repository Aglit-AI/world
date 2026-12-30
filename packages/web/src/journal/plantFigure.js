// Make an isolated specimen from the same geometry used for park flowers,
// harvests, trees, shrubs, palms and the district's low vegetation.
import * as T from 'three';
import { GATHER, ITEMS } from '../worlds/dwamptopia/content/data.js';
import { gardenForm } from '../worlds/earth/districts/gardenForms.js';
import { gardenShrubs,plantId,inventoryTrees,thirdEvergreens } from '../worlds/earth/ecology/plantIdentity.js';
export { plantGuide } from './plantNotes.js';
import { miniature } from '../worlds/earth/districts/miniatures.js';

const trees = new Map([
  ...gardenShrubs,
  ['Shrub',['bush','#5a9d56']], ['Flowering shrub',['bush_flowers','#86b74e']],
  ['Pine',['pine_b','#43846c']],
  ['Amazon broadleaf tree',['tree_round_b','#457940',1.65]],
  ['Broadleaf tree',['tree_round_a','#64af62']], ['Conifer',['pine_a','#3a7954']],
  ['Coast redwood',['pine_c','#356b55',1.6]], ['Coast live oak',['tree_twisted_b','#548b5e',.66]],
]);
const lower = new Map([['Fern','fern'],['Banana plant','banana'],['Bamboo','bamboo'],['Desert succulent','desert']]);
const custom=new Set(['London plane','Cork Oak','Magnolia','Saucer magnolia','Yellow fortnight lily','Fan palm','Feather palm']);
export function hasPlantFigure(id){
  id=plantId(id);
  return inventoryTrees.has(id)||custom.has(id)||trees.has(id)||lower.has(id);
}
export async function plantFigure({id,form}) {
  id=plantId(id);
  const inventory=inventoryTrees.get(id);
  if(thirdEvergreens.has(id))return (await import('../worlds/earth/districts/thirdEvergreens.js')).thirdFigure(T,id,inventory[1],inventory[2]);
  if(id==='Ginkgo')return (await import('../worlds/earth/districts/ginkgo.js')).ginkgoFigure(T);
  if(id==='London plane')return (await import('../worlds/earth/districts/planes.js')).planeFigure();
  if(form==='marine'){
    const {marineByName}=await import('../worlds/ocean/life/marineLife.js');
    const spec=marineByName.get(id);
    if(spec)return (await import('../worlds/ocean/life/oceanFigure.js')).oceanPortrait(T,spec);
  }
  if(id==='Coast live oak'||id==='Coast redwood'){
    const oak=id==='Coast live oak';
    const { illustrate }=await import('../wildlife/illustration.js');
    return illustrate([id,oak?'Quercus agrifolia':'Sequoia sempervirens','','','plant','Plantae',
      oak?'Fagaceae':'Cupressaceae','',[],{form:'tree'}],new AbortController().signal);
  }
  const obj = new T.Group();
  const gather = GATHER.find(g => ITEMS[g.item]?.name === id);
  if (gather) {
    const { makeProp } = await import('../worlds/dwamptopia/geography/world.js');
    const prop = makeProp('gather',gather);
    // The pulsing prompt is separate from the stem and the fruit.
    for (const child of prop.children.slice(2)) child.visible=false;
    return {obj:prop,free:()=>prop.removeFromParent()};
  }
  if ((inventory&&!custom.has(id))||trees.has(id)||(!custom.has(id)&&['shrub','tree','pine'].includes(form))) {
    const kit = await import('../rendering/environment/kit.js');
    if (!kit.KITDATA.ready && !(await kit.preloadKit())) return null;
    const [name,tint,rise=1,bloom] = inventory?[inventory[0],inventory[3],inventory[2]]:trees.get(id) || trees.get(form==='shrub'?'Shrub':form==='pine'?'Pine':'Broadleaf tree');
    const tree = kit.model(name);
    if(inventory)tree.scale.set(inventory[1],rise,inventory[1]);
    else tree.scale.y = rise;
    for (const part of tree.children) {
      const source = part.material;
      const color = source.name.startsWith('Bark') ? '#916948' : source.name === 'Flowers' ? (bloom||'#ffb7c6') : tint;
      part.material = new T.MeshLambertMaterial({color,map:source.map,alphaTest:source.alphaTest,side:T.DoubleSide});
    }
    return {obj:tree,free(){ for(const part of tree.children) part.material.dispose(); }};
  }
  if (id === 'Fan palm' || id === 'Feather palm') {
    const { palmShape,palmPaint } = await import('../worlds/earth/districts/palms.js');
    const palm = new T.Mesh(palmShape(id==='Fan palm',0),palmPaint());
    return {obj:palm,free(){palm.geometry.dispose();palm.material.map.dispose();palm.material.dispose();}};
  }
  if (id === 'Wild Daisy' || id === 'Dandelion') {
    const { flower } = await import('../worlds/earth/districts/parks.js');
    flower(id === 'Wild Daisy').mesh(obj);
  } else if (lower.has(id)) {
    const { plant } = await import('../worlds/earth/ecology/plants.js');
    const vertices = [], colors = [], solids = miniature();
    plant(0,0,.37,1,'garden',null,{
      ground:()=>0,put(){},
      box:(x,y,z,w,h,d,yaw,color) => solids.box(color,x,y,z,w,h,d,0,yaw),
      tri(a,b,c,color) {
        const rgb=new T.Color(color);
        vertices.push(...a,...b,...c);
        for(let i=0;i<3;i++) colors.push(rgb.r,rgb.g,rgb.b);
      }
    },lower.get(id));
    if(id==='Banana plant'||id==='Bamboo') solids.mesh(obj);
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.computeVertexNormals();
    obj.add(new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
  } else {
    const vertices=[],colors=[],rgb=new T.Color();
    if(!gardenForm(id,(p,q,r,color)=>{
      vertices.push(...p,...q,...r);rgb.set(color);
      for(let i=0;i<3;i++)colors.push(rgb.r,rgb.g,rgb.b);
    }))return null;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();
    obj.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
  }
  return {obj,free(){for (const child of obj.children) {child.geometry.dispose();child.material.dispose();}}};
}
