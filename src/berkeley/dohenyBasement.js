// map-ref: usc-doheny-b1-passage
// USC Libraries, September 2021 self-guided tour, B1 p2:
// https://libraries.usc.edu/sites/default/files/2021-09/Doheny%20Memorial%20Library%20self-guided%20tour%20brochure.pdf#page=2
// White passage centres (~y672, x179, y642 on the 820 px sheet).
// Rotate about (219,698), .205 m/px. Fit clearances to the existing sill.
// Stop before the west junction. No door into stacks, stair or washrooms.
import * as T from 'three';
import {miniature} from './miniatures.js';

export function basementPassage(f,hall,turn,sill){
  const west=-15.75,bend=7.5,width=1.75,east=bend+width;
  const inner=sill+width,near=10.75,back=near+width;
  const strips=[[bend,sill,turn,inner],[bend,inner,east,back],[west,near,bend,back]];
  for(const [x,z,X,Z] of strips)hall(f,x,z,X-x,Z-z);
  f.doors.push([turn,sill+width/2,0,width],[bend+width/2,inner,width,0],
    [bend,near+width/2,0,width]);
  return {inner,strips,edges:[
    [bend,sill,turn,sill],[east,inner,turn,inner],
    [bend,sill,bend,near],[east,inner,east,back],
    [west,near,bend,near],[west,back,east,back],[west,near,west,back]
  ]};
}

// Finish study only. USC Libraries dml_ltrr.jpg and USC Today GR55267.jpg
// show dark millwork, framed ceiling bays and contrasting squares upstairs.
// No evidence of glazing or specific luminaires in this passage.
export function lineBasement(group,f,route,wall){
  const kit=miniature(),y=f.y;
  function trim(color,x,h,z,w,r,d){kit.box(color,-z,y+h,x,d,r,w)}
  for(const [x,z,X,Z] of route.edges){
    const a=(x+X)/2,b=(z+Z)/2,w=X-x,d=Z-z;
    wall(a,y,b,w||.12,3.5,d||.12,'#e1d1b3');
    for(const [h,r,t,c] of [[.49,.98,.136,'#875736'],[.09,.18,.17,'#422c22'],
      [1,.072,.18,'#553621'],[1.055,.034,.16,'#ae8253'],[3.32,.14,.2,'#704829']]){
      trim(c,a,h,b,w||t,r,d||t);
    }
    const n=Math.ceil((w+d)/1.1);
    for(let i=0;i<n;i++)trim('#68432a',x+w*i/n,.56,z+d*i/n,w ? .055:.15,.75,d ? .055:.15);
  }
  for(const [x,z,X,Z] of route.strips){
    const w=X-x,d=Z-z,nx=Math.round(w/.4375),nz=Math.round(d/.4375);
    const dx=w/nx,dz=d/nz;
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      trim((i+j)%2?'#a26d52':'#ead7b0',x+(i+.5)*dx,.004,z+(j+.5)*dz,dx-.006,.008,dz-.006);
    }
    const across=w>d,n=Math.ceil(Math.max(w,d)/2.3);
    for(let i=0;i<n;i++){
      const a=x+(across?(i+.5)/n:.5)*w,b=z+(across ? .5:(i+.5)/n)*d;
      trim('#8d6139',a,3.43,b,across ? .13:w,.14,across?d:.13);
      trim('#c39962',a,3.35,b,across ? .055:w,.025,across?d:.055);
    }
  }
  const mesh=kit.mesh(group),p=mesh.geometry.attributes.position,uv=[];
  for(let i=0;i<p.count;i++)uv.push(p.getX(i)+p.getZ(i),p.getY(i)+p.getZ(i));
  mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  // Fine matte grain in metre UVs. The laying pattern is geometry.
  const grain=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++){
    const v=244+Math.round(8*Math.sin(i*17.27)*Math.cos(i*1.71));
    grain.set([v,v,v,255],i*4);
  }
  const map=new T.DataTexture(grain,64,64);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;map.needsUpdate=true;
  mesh.material.map=map;
  mesh.userData.glazing={id:'usc-doheny/B1/passage',revision:'dml-b1-1',glass:false,lightSource:false};
  Object.assign(mesh.userData,{glass:false,lightSource:false,estimated:true,trainingEligible:false});
  return ()=>{mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();map.dispose()};
}
