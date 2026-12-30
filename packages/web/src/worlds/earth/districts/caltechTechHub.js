// Caltech Library TechHub rendering and access guide. Restricted space.
// Estimate pair widths from the design drawing. Neither door creates a
// transport point, public map position, or gap in the physical boundary.
import {hallFrame,hall9,hallApproach} from './caltechHallPlan.js';
const metal='#534f4b',stone='#d8d3c8',oak='#945f43';
export function libraryEntrance(b,kit,side){
  const {T,parent,x,u,z,base,top,box}=kit,{x:cx,z:cz}=b.anchor;
  const floor=base+hallApproach.rise,head=floor+2.36,cap=floor+3.18;
  const west=Math.min(x,u),east=Math.max(x,u);
  const name=side<0?'north':'south',center=cx+hallApproach.x;
  const panes=[];
  const panel=(a,c,lo,hi,paint,depth=.24,recess=0)=>{
    box((a+c)/2,(lo+hi)/2,z+side*recess,c-a,hi-lo,depth,0,paint);
  };
  function glass(a,c,lo,hi,id){
    panes.push({id:'caltech-tower/1/'+name+'/'+id,x:(a+c)/2,y:(lo+hi)/2,w:c-a,h:hi-lo});
  }
  panel(west,east,base-1.5,floor,stone);
  panel(west,east,cap,top,stone);
  panel(west,east,cap,cap+.12,metal,.32);
  // Low continuous threshold and two closed framed leaves with push bars.
  const a=center-1.02,c=center+1.02;
  panel(west,a,floor,cap,'#645c55');
  for(const dx of [-1.02,0,1.02])panel(center+dx-.042,center+dx+.042,floor,cap,metal,.17);
  for(let j=0;j<2;j++){
    const left=a+1.02*j+.042,right=left+.936;
    panel(left,right,floor,floor+.15,metal,.14);
    panel(left,right,head-.05,head+.05,metal,.14);
    panel(left,right,floor+.98,floor+1.035,metal,.045,.1);
    glass(left,right,floor+.15,head-.05,'door-'+j);
    glass(left,right,head+.05,cap,'transom-'+j);
  }
  // The renovation illustration shows side glazing broken by solid
  // returns. Extents and spacing are illustrative, not measured.
  let cursor=c;
  for(const [left,right,cols] of [[c,cx-1.7,2],[cx+2.55,cx+6.8,2],[cx+7.23,cx+10.9,2]]){
    if(left>cursor)panel(cursor,left,floor,cap,'#625c55');
    const pitch=(right-left)/cols;
    panel(left,right,floor,floor+.22,stone);
    for(let i=0;i<=cols;i++){
      const px=left+i*pitch;
      panel(px-.045,px+.045,floor+.22,cap,metal,.17);
      if(i<cols)glass(px+.045,px+pitch-.045,floor+.22,cap,'fixed-'+panes.length);
    }
    cursor=right;
  }
  panel(cursor,east,floor,cap,'#625c55');
  const geo=new T.PlaneGeometry(),mat=new T.MeshBasicMaterial({color:'#62797c',side:T.DoubleSide,
    transparent:true,opacity:.37,depthWrite:false});
  mat.forceSinglePass=true;
  const mesh=new T.InstancedMesh(geo,mat,panes.length),pose=new T.Object3D();
  mesh.name='Caltech Hall · '+name+' · closed library frontage';
  mesh.userData.components=panes.map(({id,x,y,w,h},i)=>{
    pose.position.set(x,y,z-side*.045);pose.scale.set(w,h,1);pose.updateMatrix();
    mesh.setMatrixAt(i,pose.matrix);
    return {id,glass:true,lightSource:false};
  });
  mesh.addEventListener('dispose',()=>{geo.dispose();mat.dispose()});
  parent.add(mesh);
  if(side<0){
    const depth=Math.abs(cz-z)*2;
    box(cx,floor-.1,cz,east-west,.2,depth,0,'#736e6a');
    box(cx,cap+.12,cz,east-west,.22,depth,0,'#e2ddd2');
    const {coreWidth,coreDepth}=hallFrame;
    box(cx,(floor+cap)/2,cz,coreWidth,cap-floor,coreDepth,0,oak);
    // Two closed lift bays face west. Their alignment follows the
    // paired shafts in the Library's B and 9 drawings.
    for(const lift of hall9.lifts){
      const px=cx+lift.x;
      for(const j of [-1,1]){
        box(px-.044,floor+1.12,cz+lift.z+j*lift.width/4,.08,2.24,lift.width/2-.015,0,'#85868a');
        box(px-.078,floor+1.16,cz+lift.z+j*(lift.width/2+.04),.16,2.32,.08,0,metal);
      }
      box(px-.078,floor+2.28,cz+lift.z,.16,.08,lift.width+.16,0,metal);
    }
    // Pale tile immediately in front of the elevators.
    box(cx-5.53,floor+.009,cz,2.95,.018,coreDepth,0,'#cdb993');
  }
  return true;
}
