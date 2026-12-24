// Repaint measured surfaces with the district palette. Use the upper envelope
// of the actual triangles for landings, including lower wings and terraces.
export function measuredShell(b,{coat,tile,frame,tri,box,quad}){
  const {triangles:t,height,levels}=b.model;
  const base=b.base,roofs=[],edges=new Set();
  const floors=levels>0&&levels<80?levels:Math.max(1,Math.round(height/3.25));
  function vertex(i){return [t[i],base+t[i+1],t[i+2]]}
  for(let i=0;i<t.length;i+=9){
    const a=vertex(i),c=vertex(i+3),d=vertex(i+6);
    const ux=c[0]-a[0],uz=c[2]-a[2],vx=d[0]-a[0],vz=d[2]-a[2];
    const det=ux*vz-uz*vx;
    const top=Math.max(a[1],c[1],d[1]);
    if(Math.abs(det)>.015&&top>base+.45){
      roofs.push({a,c,d,ux,uz,vx,vz,det});
      tri(a,c,d,tile);continue;
    }
    tri(a,c,d,coat);
    // Only a wall triangle with a full foundation edge owns a row of bays.
    if(top<base+2.4||edges.size>64)continue;
    const [p,q]=[a,c,d].sort((u,v)=>u[1]-v[1]);
    if(q[1]>base+.55)continue;
    const dx=q[0]-p[0],dz=q[2]-p[2],len=Math.hypot(dx,dz);
    if(len<.15)continue;
    const key=Math.round((p[0]+q[0])*20)+','+Math.round((p[2]+q[2])*20);
    if(edges.has(key))continue;
    edges.add(key);
    quad(p,q,[q[0],base-5,q[2]],[p[0],base-5,p[2]],coat);
    if(len<2.4)continue;
    const yaw=-Math.atan2(dz,dx),cols=Math.min(18,Math.max(1,Math.floor(len/3)));
    const step=Math.min(4.1,Math.max(2.6,height/floors));
    const bay=(u,y,w,h,depth,color)=>box(p[0]+u*dx,y,p[2]+u*dz,w,h,depth,yaw,color);
    bay(.5,base+.21,len,.42,.24,frame);
    for(let row=0;row<Math.min(18,floors);row++){
      const y=base+(row+.54)*step;
      if(y+.94>=top)break;
      for(let j=0;j<cols;j++){
        const u=(j+.5)/cols,w=Math.min(2.15,len/cols*.59);
        if(!row&&b.outlets?.length)continue;
        bay(u,y,w,1.42,.14,'#475f72');
        bay(u,y-.77,w+.2,.13,.32,frame);
      }
    }
  }
  return {height(x,z){
    let y=base;
    for(const {a,c,d,ux,uz,vx,vz,det} of roofs){
      const dx=x-a[0],dz=z-a[2],u=(dx*vz-dz*vx)/det,v=(dz*ux-dx*uz)/det;
      if(u>=-.001&&v>=-.001&&u+v<=1.001)y=Math.max(y,a[1]+u*(c[1]-a[1])+v*(d[1]-a[1]));
    }
    return y>base+.45?y:base+height;
  }};
}
