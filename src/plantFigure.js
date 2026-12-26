// Make an isolated specimen from the same geometry used for park flowers,
// harvests, trees, shrubs, palms and the district's low vegetation.
import * as T from 'three';
import { GATHER, ITEMS } from './data.js';
import { miniature } from './berkeley/miniatures.js';

const trees = new Map([
  ['Shrub',['bush','#5a9d56']], ['Flowering shrub',['bush_flowers','#86b74e']],
  ['London plane',['tree_round_b','#82ae58']], ['Pine',['pine_b','#43846c']],
  ['Broadleaf tree',['tree_round_a','#64af62']], ['Conifer',['pine_a','#3a7954']],
  ['Coast redwood',['pine_c','#356b55',1.6]], ['Coast live oak',['tree_twisted_b','#548b5e',.66]],
]);
const lower = new Map([['Fern','fern'],['Banana plant','banana'],['Bamboo','bamboo'],['Desert succulent','desert']]);
const names = new Map([['Coast redwood','Sequoia sempervirens'],['Coast live oak','Quercus agrifolia'],
  ['Cork Oak','Quercus suber'],['Manzanita','Arctostaphylos'],['Magnolia','Magnolia'],['Dandelion','Taraxacum']]);
export const plantGuide = id => ({scientific:names.get(id)});

export async function plantFigure({id}) {
  const obj = new T.Group();
  const gather = GATHER.find(g => ITEMS[g.item]?.name === id);
  if (gather) {
    const { makeProp } = await import('./world.js');
    const prop = makeProp('gather',gather);
    // The pulsing prompt is separate from the stem and the fruit.
    for (const child of prop.children.slice(2)) child.visible=false;
    return {obj:prop,free:()=>prop.removeFromParent()};
  }
  if (trees.has(id)) {
    const kit = await import('./anime/env/kit.js');
    if (!kit.KITDATA.ready && !(await kit.preloadKit())) return null;
    const [name,tint,rise=1] = trees.get(id);
    const tree = kit.model(name);
    tree.scale.y = rise;
    for (const part of tree.children) {
      const source = part.material;
      const color = source.name.startsWith('Bark') ? '#916948' : source.name === 'Flowers' ? '#ffb7c6' : tint;
      part.material = new T.MeshLambertMaterial({color,map:source.map,alphaTest:source.alphaTest,side:T.DoubleSide});
    }
    return {obj:tree,free(){ for(const part of tree.children) part.material.dispose(); }};
  }
  if (id === 'Fan palm' || id === 'Feather palm') {
    const { palmShape,palmPaint } = await import('./berkeley/palms.js');
    const palm = new T.Mesh(palmShape(id==='Fan palm',0),palmPaint());
    return {obj:palm,free(){palm.geometry.dispose();palm.material.map.dispose();palm.material.dispose();}};
  }
  if (id === 'Wild Daisy' || id === 'Dandelion') {
    const { flower } = await import('./berkeley/parks.js');
    flower(id === 'Wild Daisy').mesh(obj);
  } else if (lower.has(id)) {
    const { plant } = await import('./berkeley/plants.js');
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
    // Individually labelled specimens in the south planting at Durant Hall.
    const art=miniature(true);
    if (id === 'Fortnight Lily') {
      for (const x of [-.29,0,.29]) {
        for (let i=0;i<11;i++) {
          const a=i*2.4;
          art.rod('#668541',[x,0,0],[x+.26*Math.cos(a),.26+.23*Math.abs(Math.cos(a)),.26*Math.sin(a)],.017);
        }
        art.rod('#5b9146',[x,0,0],[x,.6,0],.014);
        for(let i=0;i<6;i++) {
          const a=i*Math.PI/3;
          art.bead(i%2?'#eee7f4':'#ffffed',x+.064*Math.sin(a),.6,.064*Math.cos(a),.037,.017,.075,a);
        }
        art.bead('#e7b442',x,.624,0,.031);
      }
    } else if (['Manzanita','Cork Oak','Magnolia'].includes(id)) {
      const oak=id==='Cork Oak', bush=id==='Manzanita', h=bush?.58:oak?3.35:2.48;
      art.rod(oak?'#655343':'#736759',[0,0,0],[0,h,0],bush?.049:.15,true);
      for(let i=0;i<6;i++) {
        const a=i*2.4,r=bush?.35:oak?1.15:.78;
        art.bead(i%2?'#476641':'#547549',r*.88*Math.cos(a),h+.23*Math.sin(a*2),r*.88*Math.sin(a),r,r*.96,r);
      }
      art.bead(oak?'#6c824a':'#65824c',0,h+(bush?.22:.73),0,bush?.47:oak?1.38:.88);
    } else return null;
    art.mesh(obj);
  }
  return {obj,free(){for (const child of obj.children) {child.geometry.dispose();child.material.dispose();}}};
}
