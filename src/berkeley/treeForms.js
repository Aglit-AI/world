import * as T from 'three';


export function formOf(b){
 if(/^Pinus /.test(b))return 'pine';
 if(/^(Sequoia|Metasequoia)/.test(b))return 'redwood';
 if(/^(Cedrus |Calocedrus |Juniperus |Thuja |Chamaecyparis |Abies |Cupressus )/.test(b))return 'cedar';
 return 'broadleaf';
}

// Original procedural atlas: fissured bark above, paired sprays below.
// Share one texture per growth habit across journal and campus instances.
const sheets=new Map();
function randomTree(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}
function treeSheet(form){
 if(sheets.has(form))return sheets.get(form);
 const red=form==='redwood',pine=form==='pine',leaf=form==='broadleaf';
 const c=document.createElement('canvas');c.width=1024;c.height=1024;
 const ctx=c.getContext('2d'),rng=randomTree(3871);
 ctx.fillStyle=red?'#704433':'#71503c';ctx.fillRect(0,0,1024,512);
 ctx.save();ctx.beginPath();ctx.rect(0,0,1024,512);ctx.clip();
 function stroke(path,w,col){
  ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke(path);
 }
 ctx.lineCap='round';
 for(let i=0;i<2300;i++){
  const x=1024*rng(),y=620*rng()-108,w=.6+Math.pow(rng(),3)*10,h=8+w*(red?16:8);
  const p=new Path2D();p.moveTo(x,y);
  p.bezierCurveTo(x-7,y+h*.38,x+10*rng(),y+h*.75,x+8*rng()-4,y+h);
  stroke(p,w,['#37282595','#ad806669','#895a46b0','#412f26a9','#cc997866'][i%5]);
  ctx.translate(w*.56,0);stroke(p,1,'#deb39266');ctx.translate(-w*.56,0);
 }
 ctx.restore();
 function line(x,y,u,v,w,col){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke();
 }
 for(let tile=0;tile<2;tile++){
  ctx.save();ctx.translate(tile*512,512);
  ctx.beginPath();ctx.rect(5,5,502,502);ctx.clip();
  const colors=leaf?['#416328','#60843a','#8eaf55','#a4bd66']:red?['#234739','#35674a','#578552','#7f9e5a']:['#294534','#476738','#648946','#91a957'];
  for(let side of [-1,1])for(let j=0;j<19;j++){
   const t=j/20,x=256+9*Math.sin(t*5),y=460-390*t;
   const len=(138+56*rng())*(1-.57*t)*(.63+.37*Math.sin(t*3.8));
   const dx=side*len,dy=-40-68*rng();
   line(x,y,x+dx,y+dy,3.8,colors[0]);
   for(let b=0;b<9;b++){
    const f=.12+b*.1,a=x+dx*f,h=y+dy*f;
    const u=side*(21+34*rng()),v=(b%2?1:-1)*(20+41*rng())-17;
    line(a,h,a+u,h+v,2.6,colors[1]);
    for(let n=0;n<(leaf?6:21);n++){
     const s=n/(leaf?6:21),cx=a+s*u,cy=h+s*v;
     const ang=Math.atan2(v,u)+(n%2?1:-1)*(.48+.8*rng());
     const l=(pine?18:9)+17*rng(),shade=colors[Math.min(3,Math.floor(1.25*rng()+s*1.42+t*.67))];
     if(leaf){
      ctx.fillStyle=shade;ctx.beginPath();ctx.ellipse(cx,cy,11,6,ang,0,Math.PI*2);ctx.fill();
     }else line(cx,cy,cx+l*Math.cos(ang),cy+l*Math.sin(ang),1.8+2.2*rng(),shade);
    }
   }
  }
  line(256,502,256,63,5,colors[0]);ctx.restore();
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 sheets.set(form,tex);return tex;
}
export function treeForm(form,variant=0){
 const rng=randomTree(776+variant*749),red=form==='redwood',pine=form==='pine',leaf=form==='broadleaf';
 const pos=[],uv=[],colors=[],idx=[],tau=Math.PI*2;
 function vertex(x,y,z,u,v,k){
  pos.push(x,y,z);uv.push(u,v);colors.push(k,k,k);
 }
 function join(a,b){idx.push(a,b,a+1,b,b+1,a+1)}
 const radius=red?.246:leaf?.32:.195,lean=(rng()-.5)*.68;
 const axis=t=>[lean*t+.065*Math.sin(8*t)*t,t*10,.09*Math.sin(t*7+variant)*t];
 const top=leaf?.62:pine?.92:1;
 for(let j=0;j<=23;j++){
  const t=top*j/23,[x,y,z]=axis(t),r=radius*(1-.64*t-.355*t*t+.54*Math.exp(-48*t));
  for(let i=0;i<=16;i++){
   const a=tau*i/16+.08*Math.sin(j*.53),k=.54*Math.sin(7*a)+.38*Math.sin(3*a+t*8);
   const d=r*(1+k*(.08+.25*Math.exp(-25*t))),n=pos.length/3;
   vertex(x+Math.cos(a)*d,j?y:-.12,z+Math.sin(a)*d,i/16,.51+.48*Math.abs(1-j%6/3),.92+.21*k);
   if(j&&i)join(n-18,n-1);
  }
 }
 function wood(p,q,r,s){
  const dir=new T.Vector3().fromArray(q).sub(new T.Vector3().fromArray(p)).normalize();
  const u=new T.Vector3(-dir.z,0,dir.x).normalize(),v=new T.Vector3().crossVectors(u,dir);
  for(let j=0;j<=1;j++)for(let a=0;a<=5;a++){
   const k=a*tau/5,d=j?s:r,n=pos.length/3;
   const pt=new T.Vector3().fromArray(j?q:p).addScaledVector(u,d*Math.cos(k)).addScaledVector(v,d*Math.sin(k));
   vertex(pt.x,pt.y,pt.z,.06*a,.54+.43*j,.76);
   if(j&&a)join(n-7,n-1);
  }
 }
 for(let i=0;i<7;i++){
  const a=tau*i/7;
  wood([radius*1.72*Math.cos(a),-.046,radius*1.72*Math.sin(a)],axis(.074),radius*.37,.055);
 }
 // Fold each textured spray along its axis. Stagger the two halves of
 // each bough to keep the leaf tips visible even when viewed edge-on.
 function spray(p,a,l,w,rise,roll,light){
  const tile=rng()<.5?0:.5,c=Math.cos(a),s=Math.sin(a);
  for(let j=0;j<4;j++)for(let i=-1;i<=1;i++){
   const f=j/3,d=f*l,b=i*w*(.68+.32*Math.sin(f*Math.PI)),n=pos.length/3;
   vertex(p[0]+c*d-s*b*Math.cos(roll),p[1]+f*rise-.12*l*Math.sin(f*Math.PI)+b*Math.sin(roll)-Math.abs(b)*.31,p[2]+s*d+c*b*Math.cos(roll),
    tile+.25+.249*i,.002+.494*f,light*(.72+.35*f-.08*Math.abs(i)));
   if(j&&i>-1)join(n-4,n-1);
  }
 }
 const count=leaf?26:pine?41:60,base=leaf?.26:pine?.33+.08*rng():red?.17+.09*rng():.08;
 for(let i=0;i<count;i++){
  const t=(i+.42*rng())/count,a=i*2.39996+rng()*.74,c=Math.cos(a),s=Math.sin(a);
  const h=base+t*(top-base),p=axis(h);
  const len=(leaf?3.5:pine?2.74:2.03)*(.72+.29*rng())*(leaf||pine?.49+.52*Math.sin(.61+t*3.22):Math.pow(1-t,.57));
  const rise=leaf?1.25+1.6*rng():pine?.22+.95*rng():(rng()-.52)*.34+.14*t;
  const pt=(f,y)=>[p[0]+f*len*c,p[1]+rise*f+y,p[2]+f*len*s];
  const elbow=pt(.41,-.085*len),end=pt(.84,0),r=(leaf?.139:pine?.073:.055)*(1-.79*t);
  wood(p,elbow,r,r*.7);wood(elbow,end,r*.72,r*.23);
  const light=.88+.27*t+.24*rng(),w=leaf?1.06:pine?.84:red?.63:.72;
  // Interior fans hide the radial pattern and fill the underside of a limb.
  const inner=Math.min(len*.85,w*1.26);
  for(const sign of [-1,1]){
   spray(pt(.29,-.08*len),a+sign*.62,inner*1.25,inner*.84,
    (pine||leaf?.42:-.58)*inner,sign*(.4+rng()*.6),light*.91);
  }
  for(let j=0;j<6;j++){
   const f=.22+.11*j,sign=j%2?1:-1,b=(.62+.46*rng())*(.42+.58*(1-t));
   const reach=Math.min(w*b,len*.46+.14);
   spray(pt(f,-.07*len*Math.sin(f*3.14)),a+sign*(1.12-.105*j),reach*1.68,reach*.99,
    rise*.33+(rng()-(pine?.55:red?.76:.91))*reach,sign*(.12+rng()*.76),light);
  }
  spray(end,a,w*(1.14-.69*t),w*(.74-.33*t),pine?.29:red?.03:-.14,.32,light);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx);geo.computeVertexNormals();
 return new T.Mesh(geo,new T.MeshLambertMaterial({map:treeSheet(form),vertexColors:true,side:T.DoubleSide,alphaTest:.35}));
}

export function plantStand(city,stands){
 const matrix=new T.Object3D();
 for(const [key,rows] of stands){
  const [form,variant]=key.split('/');
  const source=treeForm(form,+variant);
  const mesh=new T.InstancedMesh(source.geometry,source.material,rows.length);
  mesh.name='Berkeley · '+form;mesh.receiveShadow=true;
  rows.forEach(([x,y,z,id,w,h],i)=>{
   matrix.position.set(x,y,z);matrix.rotation.y=id*2.4;
   matrix.scale.set(w,h,w*.96);matrix.updateMatrix();
   mesh.setMatrixAt(i,matrix.matrix);
   mesh.setColorAt(i,new T.Color().setScalar(.85+.22*Math.sin(id*2.23)**2));
  });
  city.add(mesh);
 }
}
