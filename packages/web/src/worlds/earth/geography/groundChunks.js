import * as T from 'three';

// Partition a rotated PlaneGeometry once, before its first upload. Each
// draw is a view of one shared index and vertex buffer set. Boundary vertices
// and normals are identical, even when the parent grid slides and regrades.
export function groundChunks(grid,material,order,underlay=0){
  const {widthSegments:cols,heightSegments:rows}=grid.parameters;
  const stride=cols+1,p=grid.attributes.position;
  const root=new T.Object3D(),patches=[];
  // Both grids divide evenly into five rows and columns. Regroup the
  // original cell triangles without changing winding or the diagonal.
  const source=grid.index.array,index=new T.BufferAttribute(new source.constructor(source.length),1);
  const nx=cols/5,nz=rows/5;
  let next=0;
  for(let z=0;z<rows;z+=nz)for(let x=0;x<cols;x+=nx){
    const view=new T.BufferGeometry();
    for(const name in grid.attributes)view.setAttribute(name,grid.attributes[name]);
    view.setIndex(index);
    view.setDrawRange(next,6*nx*nz);
    for(let j=z;j<z+nz;j++){
      const start=6*(j*cols+x);
      index.array.set(source.subarray(start,start+6*nx),next);
      next+=6*nx;
    }
    const first=z*stride+x,last=first+nz*stride+nx;
    const bounds=view.boundingBox=new T.Box3().setFromArray([
      p.getX(first),0,p.getZ(first),p.getX(last),0,p.getZ(last)
    ]);
    const sphere=view.boundingSphere=new T.Sphere();
    patches.push({first,bounds,sphere});
    const mesh=new T.Mesh(view,material);
    mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;mesh.renderOrder=order;
    root.add(mesh);
  }
  grid.setIndex(index);
  function updateBounds(){
    // Only height changes. Replace the old full-grid sphere calculation
    // with one tight min/max pass per patch, including its shared border.
    const data=p.array;
    for(const {first,bounds,sphere} of patches){
      let low=Infinity,high=-Infinity;
      for(let j=0;j<=nz;j++){
        const start=(first+j*stride)*3+1;
        for(let i=start;i<=start+nx*3;i+=3){
          const y=data[i];
          if(y<low)low=y;
          if(y>high)high=y;
        }
      }
      bounds.min.y=low-underlay;bounds.max.y=high;
      bounds.getBoundingSphere(sphere);
    }
  }
  updateBounds();
  return {root,updateBounds};
}
