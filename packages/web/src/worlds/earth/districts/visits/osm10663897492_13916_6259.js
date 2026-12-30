// 당창건기념탑 • Munsu Street, Taedonggang. OFM 14/13916/6259–6260
// building parts 10663897050–10663897492, paths 32287883, 2034143232–52.
// Widths from AKS E0070671. Uspn, 17 March 2014, Korea Konsult P1000706,
// SAM_1329 and SAM_2615. Individual joints, fingers and plantings estimated.
import {round} from '../../../../mechanics/climb/solids.js';
import {theatrePlanting} from './theatrePlanting.js';
export const anchor=[2035.8,481.4];
const pi=Math.PI,tau=2*pi,yaw=-13*pi/180,c=Math.cos(yaw),s=Math.sin(yaw);
const at=(x,z)=>[anchor[0]+c*x+s*z,anchor[1]-s*x+c*z];
const local=(e,n)=>[c*(e-anchor[0])-s*(n-anchor[1]),s*(e-anchor[0])+c*(n-anchor[1])];
export const covers=(e,n)=>(e-anchor[0])**2+(n-anchor[1])**2<27*27;
export function hardscape(e,n){
  if(e<1875||e>2144||n<372||n>590)return false;
  const [x,z]=local(e,n),r=x*x+z*z;
  return r<76**2||r>=80**2&&r<87**2||r>=94**2&&r<101**2||x>=-136&&x<0&&Math.abs(z)<24;
}
// Small repeating, hand-drawn granite running bond. Map a metre at the
// same scale round bends, on the tool shafts and on the horizontal paving.
function masonry(T,paving){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const g=canvas.getContext('2d');
  let seed=1071;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  g.fillStyle=paving?'#938e82':'#959699';g.fillRect(0,0,512,512);
  const w=paving?64:128,h=paving?32:64;
  for(let j=0;j<512/h;j++)for(let i=-1;i<512/w;i++){
    const x=w*(i+.5*(j%2)),y=h*j,v=218+Math.floor(34*random());
    g.fillStyle='rgb('+v+','+v+','+(v+(paving?-4:2))+')';
    g.fillRect(x+1,y+1,w-1,h-1);
    g.fillStyle='rgba(255,255,255,.34)';g.fillRect(x+1,y+1,w-1,1);
  }
  for(let i=0;i<16500;i++){
    g.fillStyle=i%2?'rgba(33,31,29,.09)':'rgba(255,255,255,.3)';
    g.fillRect(random()*512,random()*512,1+random()*2,1.4);
  }
  const map=new T.CanvasTexture(canvas);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[],disks=[];
  root.name='당창건기념탑';root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  const grey=0xa6a7a7,white=0xd5d4cd,light=0xc2c3bf,dark=0x818381,edge=0xe0ddd2;
  const paint=new T.Color(),batches=new Map();
  function face(a,b,d,color,material='ashlar',uv){
    if(!batches.has(material))batches.set(material,{p:[],uv:[],rgb:[]});
    const row=batches.get(material);
    row.p.push(...a,...b,...d);paint.setHex(color);
    for(let j=0;j<3;j++)row.rgb.push(paint.r,paint.g,paint.b);
    if(uv)row.uv.push(...uv);
    else for(const [x,y,z] of [a,b,d])row.uv.push(x/6,z/6);
  }
  function quad(a,b,d,e,tint,material='ashlar',u){
    if(u===undefined){
      face(a,b,d,tint,material);face(a,d,e,tint,material);return;
    }
    const v=u+Math.hypot(b[0]-a[0],b[2]-a[2])/6;
    face(a,b,d,tint,material,[u,a[1]/6,v,b[1]/6,v,d[1]/6]);
    face(a,d,e,tint,material,[u,a[1]/6,v,d[1]/6,u,e[1]/6]);
  }
  function contact(x,z,w,d,a,b,t=0){blocks.push([...at(x,z),w,d,yaw-t,a,b])}
  const polar=(r,a,y)=>[r*Math.cos(a),y,r*Math.sin(a)];
  function band(r,R,lo,hi,col,from=0,to=tau,material='ashlar',hit=false){
    const n=Math.max(2,Math.ceil((to-from)*(coarse?13:24)));
    for(let i=0;i<n;i++){
      const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n;
      const A=polar(R,a,hi),B=polar(R,b,hi),D=polar(r,b,hi),E=polar(r,a,hi);
      quad(A,B,D,E,col,material);
      if(lo===hi)continue;
      quad(polar(R,a,lo),polar(R,b,lo),B,A,col,material,a*R/6);
      if(r){
        quad(polar(r,a,lo),polar(r,b,lo),D,E,col,material,a*r/6);
        quad(polar(r,a,lo),polar(r,b,lo),polar(R,b,lo),polar(R,a,lo),col,material);
        for(const t of i===0?[a]:i===n-1?[b]:[])
          quad(polar(r,t,lo),polar(R,t,lo),polar(R,t,hi),polar(r,t,hi),col,material,0);
      }
    }
    if(hit){
      const count=Math.ceil((to-from)*R/2.8);
      for(let j=0;j<count;j++){
        const a=from+(j+.5)*(to-from)/count;
        contact((R+r)*.5*Math.cos(a),(R+r)*.5*Math.sin(a),R-r,2*R*Math.sin((to-from)/count/2)+.04,lo,hi,a);
      }
    }
  }
  function loft(sections,col){
    let prior;
    for(const row of sections){
      const [h,outline]=row,points=outline.map(([x,z])=>[x,h,z]);
      if(prior){
        let u=0;
        for(let k=0;k<points.length;k++){
          const j=(k+1)%points.length;
          quad(prior[k],prior[j],points[j],points[k],col,'ashlar',u);
          u+=Math.hypot(prior[j][0]-prior[k][0],prior[j][2]-prior[k][2])/6;
        }
      }
      if(!prior||row===sections[sections.length-1])
        for(let k=2;k<points.length;k++)face(points[0],points[k-1],points[k],col);
      prior=points;
    }
  }
  // Continuous 46 m forecourt and concentric walks. Leave the radial
  // gaps in the garden open to the mapped footpaths outside the ring.
  band(0,64,.115,.115,0xe3dcd0,0,tau,'paving');
  quad([-135,.109,-23],[-59,.109,-23],[-59,.109,23],[-135,.109,23],0xe3dcd0,'paving');
  for(const z of [-23,22.65])quad([-135,.119,z],[-63,.119,z],[-63,.119,z+.35],[-135,.119,z+.35],grey);
  for(const [r,R] of [[64,68],[76,83],[94,100]])band(r,R,.103,.103,0xd2cec5,0,tau,'paving');
  for(let j=-6;j<=5;j++){
    const a=j*pi/6;
    for(const [start,end] of [[68,76],[83,94]]){
      const w=2.25;
      const corner=(d,k)=>[d*Math.cos(a)-k*Math.sin(a),.107,d*Math.sin(a)+k*Math.cos(a)];
      if(j!==-6)quad(corner(start-.1,-w),corner(end+.1,-w),corner(end+.1,w),corner(start-.1,w),0xd7d4ca,'paving');
      const limit=j===5?pi-.365:a+pi/6-.035;
      const edgeA=j===-6?-pi+.365:a+.035;
      band(start,end,.088,.088,start===68?0x849456:0x748d4f,edgeA,limit,'plain');
      for(const r of [start,end-.22])band(r,r+.22,-.09,.19,light,edgeA,limit);
    }
  }
  // Eleven concentric treads carry the visitor to the raised gallery.
  for(let i=0;i<11;i++){
    const R=35-i*.57,h=.18+i*.176;
    band(i===10?0:R-.60,R,h-.21,h,i%2?light:0xbabbb8);
    disks.push([R,h]);
  }
  for(let j=0;j<3;j++){
    const a=j*tau/3;
    band(29.1,35,-.16,2.03,grey,a-.586,a+.586,'ashlar',true);
    band(29.1,35.12,2.03,2.16,light,a-.586,a+.586);
    band(35.12,43,.122,.122,0x966657,a-.586,a+.586,'paving');
    // Structural piers and the flared granite backing of each arm.
    band(20.7,24.65,1.94,5.48,grey,a-.43,a+.43,'ashlar',true);
    band(6.35,21.1,1.94,2.76,light,a-.67,a+.67,'ashlar',true);
    band(20.66,24.70,2.1,2.42,dark,a-.43,a+.43);
    band(20.66,24.70,5.12,5.5,dark,a-.43,a+.43);
    const co=Math.cos(a),si=Math.sin(a);
    const P=(r,w)=>[co*r-si*w,si*r+co*w];
    const section=(y,r,w,d,b=.35)=>[y,[[r-d+b,-w],[r+d-b,-w],[r+d,-w+b],[r+d,w-b],
      [r+d-b,w],[r-d+b,w],[r-d,w-b],[r-d,-w+b]].map(([u,v])=>P(u,v))];
    const arm=[section(2.7,15.1,4.75,7.4,1.1),section(9,15.4,4.12,6.3,1.15),
      section(15.7,13.8,3.28,3.76,.87),section(21.7,12.55,3.02,2.86,.74),
      section(23.15,11.9,2.7,2.38,.75)];
    loft(arm,grey);
    rings.push(arm[0][1].map(p=>at(...p)));
    for(let k=1;k<arm.length;k++){
      const [y,points]=arm[k-1];
      const r=[15,15,13.8,12.6][k-1];
      contact(...P(r,0),[14.8,12.6,7.52,5.8][k-1],[9.5,8.24,6.56,6.04][k-1],y,arm[k][0],a);
    }
    // Four bent courses wrap the handle. Offset the thumb over the index.
    for(let f=0;f<4;f++){
      const h=15.05+f*2.02,r=9.35-.24*Math.sin(f);
      loft([section(h,r,2.72,2.42,.48),section(h+.38,r,3.25,2.74,.78),
        section(h+1.54,r,3.32,2.79,.83),section(h+1.98,r,2.90,2.45,.53)],f%2?0xa4a6a6:0xadb0ad);
    }
    const thumb=[[17,11.15,-2.8],[20.6,8.7,-3.03],[22.2,7.95,-1.64],[23.4,8.8,-.46]];
    loft(thumb.map(([h,r,w],l)=>[h,[[1.34,.5],[.73,1.19],[-1.13,.99],[-1.39,-.72],[.8,-1.04]].map(([u,v])=>P(r+u*(l===3?.62:1),w+v))]),0xb3b5b2);
    contact(...P(9.4,0),5.9,6.8,14.9,23.3,a);
    const shaft=(h,r)=>[h,Array.from({length:8},(_,l)=>P(10+Math.cos((l+.5)*pi/4)*r,Math.sin((l+.5)*pi/4)*r))];
    loft([shaft(2.7,1.98),shaft(23,1.98),shaft(j===0?43:45.4,1.89)],light);
    contact(...P(10,0),3.8,3.8,2.7,45.5,a);
    if(j===0){
      loft([shaft(42.4,1.88),shaft(43.8,2.24),shaft(46.1,2.22),shaft(48.1,1.51),shaft(50,.11)],white);
      for(const h of [42.25,42.69])loft([shaft(h,1.95),shaft(h+.14,1.95)],grey);
      contact(10,0,4.2,4.2,42,50);
    }
  }
  // The hammer has a blunt face and bevelled peen. The sickle follows a
  // sharply angled stone blade, tapering in plan as well as elevation.
  const head=(h,x1,x2,z1,z2,z3,z4)=>[h,[[x1,z1],[x1,z2],[x2,z3],[x2,z4]]];
  loft([head(44.4,-7.15,-3.2,-13.1,-3.52,-4.31,-13.1),
    head(47.1,-7.15,-3.2,-13.1,-3.52,-4.31,-13.1),
    head(49.35,-7.15,-3.2,-13.1,-6.7,-7.1,-13.1),
    head(50,-6.82,-3.45,-12.76,-9.6,-9.6,-12.76)],light);
  contact(-5.2,-8.32,4,9.6,44.4,50);
  loft([head(44.7,-6.8,-3.2,8.25,10.9,11.3,8.48),
    head(46.1,-7.3,-3.2,7.82,12.7,12.45,8.1),
    head(48.4,-7.3,-3.2,7.82,12.7,12.45,8.1),
    head(49.85,-6.45,-3.4,9.7,11.22,11.25,9.74)],light);
  loft([head(44.48,-3.06,-2.06,2.32,2.66,2.78,2.36),
    head(45.99,-6.37,-2.52,3.87,9.47,9.48,3.97),
    head(48.4,-6.85,-3.21,5.37,10.4,10.2,5.68),
    head(49.85,-6.45,-3.41,9.67,10.4,10.5,9.68)],light);
  contact(-5,7.6,4.6,10.2,44.5,50);
  band(21,25,5.39,11.52,white,0,tau,'ashlar',true);
  band(20.98,25.04,5.37,5.55,grey);
  band(20.95,25.08,11.48,11.69,edge);
  band(20.99,25,5.6,5.82,light);
  // Recessed panels on the inside mark the three relief bays. No
  // invented figures or attributed text where the reference is partial.
  for(let k=0;k<3;k++){
    const a=k*tau/3;
    band(20.86,21.02,6.11,10.84,0x767872,a-.73,a+.73);
    for(const h of [6.06,10.82])band(20.78,21,h,h+.1,0xb6b0a3,a-.75,a+.75);
    for(const q of [-.73,.73])band(20.8,21.04,6.12,10.84,0xa29e92,a+q-.006,a+q+.006);
  }
  // Gold lettering confined to the real outer belt, facing Munsu Street.
  const sign=document.createElement('canvas');sign.width=4096;sign.height=224;
  const g=sign.getContext('2d');
  g.font='900 178px sans-serif';g.textAlign='center';g.textBaseline='middle';
  const text='조선인민의 모든 승리의 조직자이며 향도자인 조선로동당 만세';
  g.fillStyle='#64432a';g.fillText(text,2053,122,4020);
  g.fillStyle='#cb9844';g.fillText(text,2048,114,4020);
  const map=new T.CanvasTexture(sign);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  const arc=2.24;
  const letters=new T.Mesh(new T.CylinderGeometry(25.08,25.08,3.08,72,1,true,-pi/2-arc/2,arc),
    new T.MeshLambertMaterial({map,alphaTest:.35}));
  letters.position.y=8.53;root.add(letters);
  for(const [kind,{p,uv,rgb}] of batches){
    const geo=new T.BufferGeometry();
    for(const [key,data,n] of [['position',p,3],['color',rgb,3],['uv',uv,2]])
      geo.setAttribute(key,new T.Float32BufferAttribute(data,n));
    geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,
      map:kind==='plain'?null:masonry(T,kind==='paving')}));
    mesh.castShadow=kind==='ashlar';mesh.receiveShadow=true;root.add(mesh);
  }
  function connect(solids,x,z,base){
    for(const [radius,h] of disks)
      solids.add(round(x+anchor[0],z+anchor[1],radius,base-1,base+h,'wall',{noGrip:true,stair:true}));
  }
  return {root,blocks,rings,connect};
}
export const probes=[anchor,at(108,0),at(-111,58),at(-115,-82),at(45,119)];
const trees=[
  -122,137,104,-34,145,-14,13,137,77,-86,-67,135,93,-61,144,-58,-77,-105,113,141,
  104,-43,135,124,69,97,52,-133,-94,81,117,28,-96,-80,113,45,104,-81,51,128,
  -94,62,18,-111,-117,-76,-126,32,135,-119,122,-81,-116,104,-6,-134,-8,120,10,108,
  65,143,91,141,-31,118,115,15,-10,-113,-15,139,121,-26,31,129,93,124,98,113,
  -93,-65,127,140,-122,113,-39,102,36,-107,-39,-113,-60,-138,18,130,-24,-137,145,40,
  -109,46,130,-18,-126,-33,-130,117,133,-108,-40,-132,-83,-73,-117,-42,73,-106,83,-123,
  -95,142,-99,-71,-126,-89,31,113,103,-111,-51,140,135,-85,24,105,132,-78,149,-134,
  -88,-119,144,99,-89,116,120,21,-67,-130,106,137,146,-33,60,-132,150,51,-114,-54,
  -65,-87,104,107,143,76,-88,-130,91,-84,-32,-118,131,116,129,-125,115,-45,93,-111,
  -59,131,146,-77,-49,130,140,-91,-91,-138,-79,115,146,-50,-107,-74,118,127,-84,78,
  55,109,126,107,77,84,58,139,-117,76,99,-133,-123,59,-73,-89,83,-78,149,129,
  80,114,68,-89,13,-118,-78,-121,-132,-134,-123,-120,125,35,98,50,-127,99,142,132,
  86,79,-19,131,-118,-109,-113,-128,-129,41,144,90,46,-112,42,-137,144,-24,23,139,
  93,70,41,126,142,119,130,-92,149,-42,-9,-122,139,65,68,86,-56,109,-8,110,
  -52,-110,123,45,-25,-114,-121,49,-22,-121,-132,144,119,-107,-128,-60,-106,-47,-124,87,
  -47,97,-114,-138,30,-113,22,113,-18,118,-106,73,-107,-86,-128,-50,139,-72,111,-115,
  -98,-117,149,-7,46,105,110,121,60,93,41,138,-112,-116,119,-128,141,110,-88,136,
  136,102,-10,133,106,-52,107,-14,149,-121,95,81,44,97,-44,-101,97,-76,111,54,
  119,-99,107,-74,92,98,-129,53,134,89,87,-91,128,10,-66,95,-76,-82,106,21,
  92,-123,-127,-106,121,135,144,22,-36,110,-24,112,59,-92,-66,-99,66,129,-118,41,
  121,-66,-88,-84,-51,-135,25,-106,143,-108,40,-100,120,-11,-14,-136,146,10,93,132,
  -130,62,-98,42,-81,91,-89,72,147,30,83,89,48,-100,118,-118,107,-125,40,110,
  137,144,59,-124,122,-91,-68,84,-42,137,-98,129,-105,-37,84,121,34,-137,-120,-98,
  -105,-124,17,-134,-80,124,-31,-132,-128,130,-131,-98
];
export function garden(T,ground){
  const root=new T.Group();
  theatrePlanting(T,root,false,(tree,bush,rand)=>{
    for(let i=0;i<trees.length;i+=2){
      const [e,n]=at(trees[i],trees[i+1]);
      tree(e,ground(e,n)-.17,n,6.8+rand()*6.2,rand()<.46);
      if(rand()<.55)bush(e+1,ground(e+1,n),n,1.18);
    }
    for(let j=0;j<120;j++){
      const a=j*tau/120;
      if(Math.abs(Math.sin(a*6))<.18||Math.cos(a)<0&&Math.abs(Math.sin(a))<.37)continue;
      for(const r of [84.4,93.1]){
        const [e,n]=at(r*Math.cos(a),r*Math.sin(a));
        bush(e,ground(e,n)-.08,n,.7+rand()*.26);
      }
    }
    for(const side of [-1,1])for(let i=0;i<24;i++){
      const [e,n]=at(-128+2.55*i,side*25.3);
      bush(e,ground(e,n)-.08,n,1.52);
    }
  });
  return root;
}

// Show the raised rim in three sections with clear radial stairs.
// The belt spans the passages overhead, so do not paint a closed wall.
export function courtMap(ctx,x,z){
  ctx.save();ctx.translate(x+anchor[0],z+anchor[1]);ctx.rotate(-yaw);
  function arc(r,a,b,w,tint){
    ctx.strokeStyle=tint;ctx.lineWidth=w;ctx.beginPath();ctx.arc(0,0,r,a,b);ctx.stroke();
  }
  for(let j=0;j<3;j++){
    const a=j*tau/3,b=a+pi/3;
    arc(32,a-.586,a+.586,5.9,'#978475');
    arc(22.67,a-.43,a+.43,4,'#806c60');
    arc(13.8,a-.67,a+.67,14.3,'#b0a18a');
    for(const r of [29.6,31.9,34.2])arc(r,b-.45,b+.45,.85,'#a69984');
  }
  for(let j=-6;j<=5;j++){
    const a=j*pi/6;
    arc(72,j===-6?-pi+.365:a+.035,j===5?pi-.365:a+pi/6-.035,8,'#7b9d63');
  }
  ctx.restore();
}
