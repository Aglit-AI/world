// Write the horizontal survey grid directly into its final upload buffers.
// Avoid growing JS arrays and building UVs or float normals only to drop them.
export function groundGrid(T,width,depth,cols,rows,{uv=true,packed=false}={}){
  const stride=cols+1,count=stride*(rows+1);
  const positions=new Float32Array(count*3);
  const normals=packed?new Int16Array(count*3):new Float32Array(count*3);
  const coords=uv?new Float32Array(count*2):null;
  const Index=count>65535?Uint32Array:Uint16Array;
  const indices=new Index(cols*rows*6);
  let cursor=0;
  for(let j=0;j<=rows;j++){
    for(let i=0;i<=cols;i++){
      const k=j*stride+i;
      positions[k*3]=i*(width/cols)-width/2;
      positions[k*3+2]=j*(depth/rows)-depth/2;
      if(!packed)normals[k*3+1]=1;
      if(coords){coords[k*2]=i/cols;coords[k*2+1]=1-j/rows}
      if(i===cols||j===rows)continue;
      const next=k+stride;
      indices[cursor++]=k;indices[cursor++]=next;indices[cursor++]=k+1;
      indices[cursor++]=next;indices[cursor++]=next+1;indices[cursor++]=k+1;
    }
  }
  const geo=new T.BufferGeometry();
  geo.parameters={width,height:depth,widthSegments:cols,heightSegments:rows};
  geo.setIndex(new T.BufferAttribute(indices,1));
  geo.setAttribute('position',new T.BufferAttribute(positions,3));
  geo.setAttribute('normal',new T.BufferAttribute(normals,3,packed));
  if(coords)geo.setAttribute('uv',new T.BufferAttribute(coords,2));
  return geo;
}
