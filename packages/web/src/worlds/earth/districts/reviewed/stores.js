// Registered outlines and measured roof patches. Facade pattern and signs are inferred.
export function ordinary(T,plan,compact=false){
 const g=new T.Group(),boxes=[],m=new T.Matrix4(),t=new T.Color(),point=new T.Vector3();
 const brick='#ae7256',red='#a12a25',stone='#ead5b2',light='#f6efdb',graphite='#3d4346',white='#ffffff';
 const school=plan.kind==='school',food=plan.kind==='food',store=plan.kind==='retail';
 const glass=school?'#426271':food?'#374546':'#41636b';
 const section=(ring,lo,hi,color)=>{
  const outline=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));
  const mesh=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:hi-lo,bevelEnabled:false}),new T.MeshStandardMaterial({color,roughness:.94}));
  mesh.position.y=lo;mesh.rotation.x=-Math.PI/2;mesh.castShadow=!compact;mesh.receiveShadow=true;g.add(mesh)
 };
 const inside=(x,z,points)=>{
  let hit=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
   const [a,b]=points[i],[c,d]=points[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
  }
  return hit
 };
 const box=(x,y,z,w,h,d,angle,col)=>boxes.push([x,y,z,w,h,d,angle,col]);
 function lettering(text,x,y,z,width,height,angle,subtitle){
  if(!text||typeof document==='undefined')return
  // Draw each label once, with the same aspect as its plane. Retain the
  // source spelling and use a high contrast, opaque face for distant mips.
  const sheet=document.createElement('canvas');sheet.width=compact?512:1024;sheet.height=Math.round(sheet.width*height/width);
  const ctx=sheet.getContext('2d');
  if(!ctx)return
  const W=sheet.width,H=sheet.height;
  ctx.fillStyle=school?'#27394b':store?'#a81e27':'#99231c';
  ctx.fillRect(0,0,W,H)
  ctx.textAlign='center';ctx.textBaseline='alphabetic'
  function row(value,center,extent,paint){
   ctx.font=(store?'italic 900 ':school?'bold ':'900 ')+H+'px '+(school?'Georgia, serif':'Arial, Helvetica, sans-serif')
   const metrics=ctx.measureText(value),rise=metrics.actualBoundingBoxAscent||H*.72,drop=metrics.actualBoundingBoxDescent||H*.17
   const scale=Math.min(W*.935/Math.max(metrics.width,1),H*extent/(rise+drop))
   ctx.save();ctx.translate(W*.5,H*center);ctx.scale(scale,scale)
   ctx.fillStyle='rgba(25,15,12,.53)';ctx.fillText(value,0,(rise-drop)*.5+H*.033)
   ctx.fillStyle=paint;ctx.fillText(value,0,(rise-drop)*.5);ctx.restore()
  }
  row(text,subtitle?.35:.49,subtitle?.51:store?.8:.73,food?'#fff4cc':'#fffdfa')
  if(subtitle)row(subtitle,.803,.236,'#f8d288')
  const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const face=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:tex,toneMapped:false}));
  face.position.set(x,y,z);face.rotation.y=angle;g.add(face)
 }
 for(const r of plan.models){
  const H=r.h,A=r.base,roof=food?'#b6b7ab':school?'#c9c5b6':'#dedacb',wall=school?'#cfac86':food?'#d4c0a1':'#d3c4a7';
  const lucky=store&&plan.title==='Lucky'&&r.name==='Lucky';
  if(lucky)g.userData.luckyWalls=[];
  section(r.poly,A-1.2,lucky?A:A+H-.33,wall);section(r.poly,A+H-.33,A+H,roof);
  for(const [h,ring] of r.roofs){
   if(ring.length<3)continue;
   section(ring,A+H-.05,A+H+h,'#a9aaa2');
  }
  r.poly.forEach(([x,z],i)=>{
   const [X,Z]=r.poly[(i+1)%r.poly.length],len=Math.hypot(X-x,Z-z);
   if(len<.6)return;
   let dx=(X-x)/len,dz=(Z-z)/len,nx=-dz,nz=dx;
   if(inside((x+X)/2+nx*.21,(z+Z)/2+nz*.21,r.poly)){nx*=-1;nz*=-1}
   const theta=Math.atan2(nx,nz),at=(s,t,d,w,h,l,c)=>box(x+dx*s+nx*d,t+A,z+dz*s+nz*d,w,h,l,theta,c);
   at(len/2,H+.14,0,len+.11,.38,.29,light);
   at(len/2,H-.41,.08,len,.18,.29,school?brick:graphite);
   const panel=(s,w,lo,hi,d=0,depth=.22,col=wall,pane=false)=>{
    const X=x+dx*s+nx*d,Z=z+dz*s+nz*d;
    g.userData.luckyWalls.push([X,Z,w,depth,theta,A+lo,A+hi]);
    if(!pane)return at(s,(hi+lo)/2,d,w,hi-lo,depth,col);
    const mesh=new T.Mesh(new T.BoxGeometry(w,hi-lo,depth),new T.MeshStandardMaterial({
      color:glass,transparent:true,opacity:.29,roughness:.15,depthWrite:false
    }));
    mesh.position.set(X,A+(hi+lo)/2,Z);mesh.rotation.y=theta;g.add(mesh)
   };
   if(lucky&&i!==r.face)panel(len/2,len+.04,0,H-.33);
   if(!lucky||i!==r.face)at(len/2,.42,0,len,.78,.22,school?brick:'#93745a');
   if(len<4.6)return;
   const front=i===r.face;
   const levels=Math.max(1,Math.min(4,r.n)),level=H/levels;
   if(school&&r.mappedLevels&&len>8)for(let j=1;j<levels;j++)at(len*.5,j*level,.09,len+.14,.28,.32,brick);
   // A roof observation alone says nothing about a blank or shared wall.
   // Restrict estimated glazing to the chosen publicly accessible frontage.
   if(!front)return;
   const label=school&&!r.primary?r.name:plan.title;
   const span=Math.min(len-.55,food?16:store?32:r.primary?28:Math.max(13,Math.min(22,label.length*.93)));
   const mid=food?Math.min(len-span*.5,Math.max(span*.5,-(dx*x+dz*z))):len*.5;
   const high=store?H+1.15:school?Math.min(H-.35,r.primary?7.2:5.58):Math.min(H-.29,4.67);
   const sign=Math.min(high*.48,store?3.55:school?r.primary?3.32:1.79:1.88);
   const board=school?'#27394b':store?'#a81e27':'#99231c';
   const band=Math.min(span,store?21.4:food?14.6:span)
   if(school&&r.mappedLevels&&levels>1){
    const bays=Math.max(2,Math.round(len/6)),bay=len/bays;
    for(let k=1;k<levels;k++)for(let j=0;j<bays;j++){
     const u=(j+.5)*bay,Y=(k+.49)*level
     if(Y-level*.23<high+.5&&Math.abs(u-mid)<span*.5+bay*.36)continue
     at(u,Y,.081,bay*.68,level*.43,.175,graphite)
     at(u,Y,.182,bay*.63,level*.37,.06,glass)
     at(u,Y-level*.217,.32,bay*.76,.14,.74,light)
     if(!compact)at(u,Y,.25,.095,level*.42,.12,light)
    }
   }
   if(!lucky)at(mid,high*.48,.14,span,high*.96,.4,graphite);
   const N=Math.ceil(span/(store?2.1:1.6)/2)*2,w=span/N;
   if(lucky){
    // Inferred graded apron. Bury the tapered margins in the existing
    // terrain and share the rendered triangles with walking support.
    const cols=48,rows=13,positions=new Float32Array(3*(cols+1)*(rows+1)),indices=[];
    for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
     const d=(rows-j)*.5,s=(k-cols/2)*.5,index=j*(cols+1)+k;
     const drop=Math.max(d*.107,(Math.abs(s)-3)*.085);
     positions.set([x+dx*(mid+s)+nx*d,A-drop,z+dz*(mid+s)+nz*d],3*index);
     if(k<cols&&j<rows)indices.push(index,index+1,index+cols+2,index,index+cols+2,index+cols+1);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();
    const apron=new T.Mesh(geo,new T.MeshStandardMaterial({color:'#b5afa2',roughness:.96}));
    apron.receiveShadow=true;g.add(apron);
    g.userData.luckyApron={positions,cols,rows};
    // Keep the inferred central pair open. Use the existing bay dimensions.
    const end=(len-span)/2;
    for(const side of [-1,1]){
     panel(mid+side*(span+end)/2,end+.03,0,H-.33);
     panel(mid+side*(span+end)/2,end, .03,.81,.04,.22,'#93745a');
     panel(mid+side*(band*.5+.24),.45,-1.2,high+.28,.59,1.56,light);
    }
    panel(mid,span,high-sign,H-.33,0,.22,graphite);
    panel(mid,2*w,3,high-sign,.37,.08,glass,true);
    panel(mid,2*w,2.9,3,.37,.16,graphite);
   }
   for(let j=0;j<N;j++){
    const u=mid-span/2+(j+.5)*w,door=Math.abs(u-mid)<w;
    if(lucky){
     if(door)continue;
     panel(u,w,0,.895,.23,.73,stone);
     panel(u,w-.092,.895,high-sign,.37,.08,glass,true);
     for(const side of [-1,1])panel(u+side*(w/2-.023),.046,.895,high-sign,.37,.15,graphite);
     at(u,(high-sign)*.75,.44,w-.086,.07,.15,light);
     continue
    }
    at(u,(high-sign)*.5,.37,w-.092,high-sign-.16,.13,door?'#26393c':glass);
    at(u,(high-sign)*.75,.44,w-.086,.07,.15,light);
    if(door)at(mid+(u-mid)*.25,1.18,.54,.085,.59,.15,light);
    else at(u,.45,.45,w-.045,.89,.29,school?brick:stone)
   }
   at(mid,high-sign*.5,.47,span,sign,.52,store?stone:board)
   at(mid,high-sign*.5,.79,band,sign,.46,board);
   at(mid,high+.08,.65,span+.39,.18,1.02,light);
   at(mid,high-sign-.08,1.16,span+.46,.17,2.58,food?'#e6b03c':light);
   at(mid,high-sign-.16,2.37,span+.52,.31,.2,food?'#efb843':store?board:brick)
   for(const s of [-1,1]){
    const u=mid+s*(span*.5-.33)
    at(u,(high-sign)/2,1.99,.42,high-sign,.48,school?brick:stone)
    at(u,lucky?-.12:.48,1.99,.66,lucky?2.16:.96,.66,graphite)
    if(store&&!lucky)at(mid+s*(band*.5+.24),high*.5,.59,.45,high+.28,1.56,light)
   }
   if(label)lettering(label,x+dx*mid+nx*1.043,A+high-.5*sign,z+dz*mid+nz*1.043,band*.99,sign*.975,theta,school&&r.primary?r.name:null)
  })
 }
 const inst=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),boxes.length);
 boxes.forEach(([x,y,z,w,h,d,yaw,color],i)=>{m.makeRotationY(yaw).scale(point.set(w,h,d)).setPosition(x,y,z);inst.setMatrixAt(i,m);inst.setColorAt(i,t.set(color))});
 inst.castShadow=!compact;inst.receiveShadow=true;inst.computeBoundingSphere();g.add(inst);
 return g
}
