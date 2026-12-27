// Campus arborist tree numbers via Berkleaf. Rounded trunk anchors in the
// Campanile frame. See skills/world-menu-design/references/plants.md.
// The magnolias are a garden hybrid. Neither they nor the cork oaks count
// towards the native inventory. The two lower plantings have bed-level evidence.
import * as T from 'three';
import {gardenForm,treeHeight} from './gardenForms.js';

const trees=[
  [1701,-174.2,128,'Cork Oak'], [1706,-178.9,116.1,'Cork Oak'], [1707,-176.9,123.8,'Cork Oak'],
  // West planter rims constrain the fit. Move the four survey points
  // inward up to 1.4 m and seat them on the actual bed top in durantArt.
  [1681,-216.9,100.5,'Saucer magnolia'], [1682,-218.5,100.9,'Saucer magnolia'],
  [1683,-220.2,88.2,'Saucer magnolia'], [1684,-222.1,87.7,'Saucer magnolia'],
  [1700,-179.2,129,'Saucer magnolia'], [1702,-181.4,125.2,'Saucer magnolia'],
  [1703,-182.9,121.2,'Saucer magnolia'], [1704,-185.6,117.8,'Saucer magnolia'],
  [1705,-187.6,114,'Saucer magnolia'],
];
const beds=[
  [1,-201.8,114.3,'Manzanita'],[2,-202.7,116.2,'Manzanita'],[3,-199.5,113.5,'Manzanita'],
  [4,-196.7,114.1,'Fortnight Lily'],[5,-195.9,115.2,'Fortnight Lily'],
  [6,-178.3,119.5,'Yellow fortnight lily'],[7,-177.8,118.7,'Yellow fortnight lily'],
];
const plants=trees.concat(beds);
export function besideDurantPlant(x,z) {
  return x>=-225&&x<=-171&&z>=85&&z<=132&&plants.some(([,a,b])=>(a-x)**2+(b-z)**2<3.6);
}

export function durantGarden(city,data,kit,ground,soil,shade) {
  if(!data.buildings.some(b=>b.name==='Durant Hall'))return;
  const vertices=[],rgb=[],c=new T.Color(),placed=[];
  const emit=(p,q,r,color)=>{
    vertices.push(...p,...q,...r);
    c.set(color);
    for(let i=0;i<3;i++)rgb.push(c.r,c.g,c.b);
  };
  for(const [id,x,z,label] of plants) {
    const tree=id>=1000,oak=label==='Cork Oak';
    if(!soil(x,z,tree?.23:.38)||!data.treeFits(x,z,tree?1.03:.5))continue;
    if(tree&&data.trees.some(([a,b])=>(x-a)**2+(z-b)**2<2.25))continue;
    const raised=id>=1681&&id<=1684;
    const y=raised?(id<1683?ground(-218.01,99.19):ground(-221.18,87.88))+.707:ground(x,z);
    const at=([u,h,v])=>[x+u,y+h,z+v];
    if(!gardenForm(label,(p,q,r,col)=>emit(at(p),at(q),at(r),col),id))continue;
    if(tree){
      const height=treeHeight(id);
      kit.trunk(x,y,z,.2,height*(oak?.4:.25),label);
      data.trees.push([x,z,height]);
      shade.push({x,z,r:height*(oak?.44:.46),s:oak?.54:.29});
    }else kit.lowPlant(x,y,z,label);
    placed.push(id);
    if(raised)continue;
    // Shallow mulch discs follow local grade without touching the paths.
    const rim=k=>{
      const a=k*Math.PI/6,u=x+.34*Math.cos(a),v=z+.34*Math.sin(a);
      return [u,ground(u,v)+.033,v];
    };
    for(let k=0;k<12;k++)emit([x,y+.035,z],rim(k+1),rim(k),k%3?0x725742:0x634a38);
  }
  if(!vertices.length)return;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.computeVertexNormals();
  const garden=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  garden.name='Durant Hall garden';
  garden.userData.plantIds=placed;
  garden.castShadow=garden.receiveShadow=true;
  city.add(garden);
}
