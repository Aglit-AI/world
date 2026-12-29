import {mount} from '../tuscanVisit.js'

// Estimated ground-floor plan. Footprint © OpenStreetMap contributors.
const site={
  id:'q3673315',name:'Chiesa di Santa Maria Assunta',source:'https://www.openstreetmap.org/way/119205979',
  origin:[43.39005765,11.2235983,.89472591694,.4466156441],height:13,
  anchors:[[4.61,2.3],[-4.5,-2.48],[11.99,-16.8],[4.61,-20.27]]
}
export function apply(data,frame,key,i,j){
  if(i===8702&&j===5995)mount(data,frame,site,layout,buildModel)
}
function layout({room,block,slab,entry}){
  entry(0,0,1.85)
  room('Navata',0,-7.5,9.04,15)
  room('Presbiterio',0,-17.3,6.9,4.62,.75)
  for(let i=0;i<5;i++)slab(0,-13.15-.3*i,7.5,.31,.15*(i+1))
  slab(0,-14.76,5,.55,.75)
  for(const s of [-1,1]){
    block(s*4.79,-7.75,.54,15.5,8.4)
    block(s*3,-.29,4.12,.58,8.5)
    block(s*3.5,-15,2,.81,8)
    block(s*3.7,-17.5,.48,4.6,8)
    block(s*3.76,-12,1.34,1.52,2)
    for(let i=0;i<6;i++)block(s*2.2,-3-1.5*i,2.5,.65,1)
  }
  block(0,-19.76,7.4,.3,8)
  block(0,-16.2,2.29,1.3,1.85)
}

export function buildModel(T,scene){
const V=T.Vector3,{PI,sin,cos,sqrt,abs}=Math
function light(){}
let seed=23;function rand(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
let cv=document.createElement('canvas');cv.width=cv.height=512;let ctx=cv.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,512,512)
for(let k of [12,42,146,512]){let v=document.createElement('canvas');v.width=v.height=k;let cx=v.getContext('2d'),im=cx.createImageData(k,k);for(let i=0;i<im.data.length;i+=4){let u=rand()*255;im.data.set([u,u,u,255],i)}cx.putImageData(im,0,0);ctx.globalAlpha=k===512?.39:.26;ctx.drawImage(v,0,0,512,512)}
let tex=new T.CanvasTexture(cv);tex.wrapS=tex.wrapT=T.RepeatWrapping
let mat=new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.009,side:T.DoubleSide}),batches=new Map(),cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,8),obj=new T.Object3D()
function inst(g,c,x,y,z,w,h,d,rz=0,ry=0,rx=0,q){
 if(!batches.has(g))batches.set(g,[]);obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');if(q)obj.quaternion.copy(q);obj.scale.set(w,h,d);obj.updateMatrix();batches.get(g).push([obj.matrix.clone(),new T.Color(c)])
}
function box(c,...args){inst(cube,c,...args)}
function ball(c,x,y,z,a,b,d){inst(sphere,c,x,y,z,a,b,d)}
let cylinders={}
function cyl(c,x,y,z,a,b,h,n=24){let key=[a/b,n];inst(cylinders[key]??=new T.CylinderGeometry(a/b,1,1,n),c,x,y,z,b,h,b)}
const rod=new T.CylinderGeometry(1,1,1,10)
function beam(c,a,b,t){let v=new V(...b).sub(new V(...a)),p=new V(...a).addScaledVector(v,.5);inst(rod,c,...p.toArray(),t,v.length(),t,0,0,0,new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.normalize()))}
function mesh(g,c){let m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,side:T.DoubleSide}));m.receiveShadow=m.castShadow=true;scene.add(m)}
function flush(){for(let [g,items] of batches){let m=new T.InstancedMesh(g,mat,items.length);items.forEach(([a,b],i)=>{m.setMatrixAt(i,a);m.setColorAt(i,b)});m.castShadow=m.receiveShadow=true;scene.add(m)}}
// Carry the nave and apse down to the sloping terrain.
box('#8b7966',0,-3.05,-7.55,10,5.98,15.1)
box('#8b7966',0,-3.05,-17.4,7.35,5.98,4.7)
let stone=(dark=0)=>new T.Color().setHSL(.092+rand()*.025,.145+rand()*.14,.623+rand()*.14-dark,T.SRGBColorSpace)
const trim='#d5b789',iron='#312b23',wood='#6b4227'
function courses(x,y,z,w,h,side=false,dark=0,mask=()=>true,step=.28){
 for(let j=0;j<h-.01;j+=step){let hh=Math.min(step,h-j)
 for(let u=-w/2;u<w/2;){let l=Math.min(w/2-u,.28+rand()*.52),a=u+l/2,b=y+j+hh/2,d=.09+rand()*.045
 if(mask(a,b))box(stone(dark),x+(side?0:a),b,z+(side?a:0),side?d:l-.005,hh-.006,side?l-.005:d,(rand()-.5)*.019);u+=l}}
}
function ring(x,y,z,r,t,d,count,full=false,dark=0){
 let da=PI*(full?2:1)/count
 for(let j=0;j<count;j++){let u=(j+.5)*da;box(stone(dark),x+(r+t/2)*cos(u),y+(r+t/2)*sin(u),z,t,2*(r+t*.45)*Math.tan(da/2),d,u)}
}
function wallArch(x,z,w,h,r,y,d,c){
 let s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(-r,0);s.lineTo(-r,y);s.absarc(0,y,r,PI,0,true);s.lineTo(r,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.closePath();mesh(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).translate(x,0,z-d/2),c)
}
for(let j=0;j<49;j++)for(let i=-11;i<=11;i++)box(stone(.14),i*.41,-.044,-.2-j*.41,.405,.085,.406)
for(let s of [-1,1]){
 box('#93816b',s*3.12,2,-.29,3.88,4,.58)
 box('#e7ddcc',s*4.79,4.2,-8.25,.54,8.4,15.6)
 courses(s*5.06,0,-8.05,16.1,8.5,true,.045)
 box('#fff1dd',s*3.7,4,-17.75,.48,8,4.4)
 for(let j=0;j<52;j++)box(wood,s*5.03,8.22,-.31*j,.62,.17,.14)
 for(let [y,w] of [[8.35,.6],[8.47,.75]])box('#977454',s*4.99,y,-8,w,.12,16.4)
 let a=Math.atan(2.55/5.06)
 box('#784c37',s*2.58,9.85,-8.2,5.98,.21,17.1,-s*a)
 for(let j=0;j<78;j++)beam(rand()<.5?'#ae6544':'#95583a',[0,11.28,-j*.219+.23],[s*5.34,8.6,-j*.219+.23],.095)
 beam(trim,[0,11.35,.25],[s*5.22,8.73,.25],.12)
 for(let [y,rad,h] of [[8.86,.27,.35],[9.14,.2,.26],[9.55,.18,.64]])cyl(trim,s*4.91,y,.12,h>.4?.03:rad,rad,h,8)
 ball(trim,s*4.91,9.91,.12,.082,.11,.082)
}
box('#867360',0,6.3,-.29,10.12,4.6,.58)
mesh(new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-5.06,8.5),new T.Vector2(0,11.13),new T.Vector2(5.06,8.5)]),{depth:.52,bevelEnabled:false}).translate(0,0,-.52),'#ac957a')
courses(0,0,.04,10.12,11.14,false,0,(x,y)=>y<11.16-abs(x)*.503&&(abs(x)>1.35||y>3.97))
for(let s of [-1,1]){
 box(trim,s*1.32,1.98,.128,.33,3.96,.35)
 for(let i=0;i<12;i++)box(stone(),s*1.59,.17+i*.333,.09,.28,.323,.22)
 box('#947654',s*1.135,2,-.34,.13,4,.58)
 for(let j=0;j<8;j++)box(wood,s*1.04,1.95,-.62-j*.13,.1,3.9,.129)
 for(let j=0;j<5;j++)box(iron,s*.975,.34+j*.79,-1.06,.045,.06,.93)
}
box(trim,0,3.94,.15,2.9,.34,.37)
ring(0,3.77,.14,1.36,.38,.33,21)
ring(0,3.77,.23,1.27,.1,.14,26,false,.15)
for(let i=0;i<19;i++){let a=i*.065;box(stone(),0,4.12+a,.157,sqrt(1.28**2-a*a)*2,.066,.04)}
function disk(x,y,z,rad,c){mesh(new T.CircleGeometry(rad,64).translate(x,y,z),c)}
disk(0,7.62,.159,.84,'#302f2f')
ring(0,7.62,.19,.58,.18,.16,40,true,.2);ring(0,7.62,.2,.76,.18,.25,32,true,.085);ring(0,7.62,.25,.94,.07,.23,42,true)
for(let s of [-1,1])for(let i=-4;i<=4;i++){let d=i*.119,h=sqrt(.57**2-d*d);beam('#a69c8a',[(d-h)*.707,s*(d+h)*.707+7.62,.19],[(d+h)*.707,s*(d-h)*.707+7.62,.19],.012)}
cyl(trim,0,11.48,0,.16,.28,.47);beam(iron,[0,11.6,0],[0,12.98,0],.04);box(iron,0,12.47,0,.78,.07,.07)
// plaster groin vaults
for(let j=0;j<3;j++){
 let vs=[],idx=[],n=40
 for(let a=0;a<=n;a++)for(let b=0;b<=n;b++){
 let u=a/n*2-1,v=b/n*2-1;vs.push(u*4.56,4.94+3.28*sqrt(1-Math.min(u*u,v*v)), -3-j*4.8+v*2.4)
 let i=a*(n+1)+b;if(a*b)idx.push(i,i-1,i-n-2,i,i-n-2,i-n-1)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(idx);g.computeVertexNormals();mesh(g,'#dfd6c9')
 for(let s of [-1,1]){
 let z=-5.4-j*4.8
 box('#aba295',s*4.42,2.5,z,.36,5,.53)
 for(let h of [.12,4.85,4.99])box('#988976',s*4.38,h,z,.52,.125,.72)
 for(let i=0;i<44;i++){
 let u=(i+.5)*PI/44
 box('#a19683',4.43*cos(u),4.92+3.22*sin(u),z,.13,.34,.33,Math.atan2(4.43*sin(u),3.22*cos(u)))
 box('#a69e90',s*4.45,4.94+3.2*sin(u),z+2.4+2.38*cos(u),.14,.11,.25,0,0,-Math.atan2(3.2*cos(u),2.38*sin(u)))}
 if(j!==1){
 let p=z+2.4
 for(let i=0;i<24;i++){let t=i/24,h=t*1.85,w=t<.8?.8:.8*sqrt(1-((t-.8)*5)**2)
 box('#7f7363',s*4.49,4.87+h,p,.08,.081,w+.25);box('#fffaff',s*4.43,4.87+h,p,.07,.081,w)}
 for(let a of [-1,0,1])box('#837964',s*4.38,5.72,p+a*.19,.04,1.67,.02)
 box('#b5a390',s*4.39,4.83,p,.39,.12,1.22)
 }
 }
}
wallArch(0,-15,9.1,8.7,2.5,4.68,.81,'#806b56')
courses(0,0,-14.57,9.1,8.65,false,.22,(x,y)=>abs(x)>2.72||y>4.68&&x*x+(y-4.68)**2>7.42)
for(let s of [-1,1])courses(s*2.82,.7,-14.5,.6,4,false,.17)
ring(0,4.68,-14.56,2.49,.6,.49,34,false,.22);ring(0,4.68,-14.53,3.08,.145,.53,52,false,.12)
for(let i=0;i<5;i++){
 box('#bca68e',0,.15*i+.072,-13.15-.3*i,7.5,.15,.304);box('#e6ceb2',0,.15*i+.13,-13.02-.3*i,7.52,.053,.09)}
box('#b6987b',0,.37,-17.3,7.47,.76,5.6)
box('#d6c6b3',0,4.1,-19.76,7.41,8.2,.3);box('#ddccba',0,7.87,-17.5,7.49,.2,5)
courses(0,0,-19.54,7.45,8,false,.18)
ring(0,5.9,-19.39,.63,.25,.22,19,false,.2)
for(let s of [-1,1])box('#947761',s*.74,4.35,-19.39,.24,3.1,.26)
const glass=new T.MeshBasicMaterial({color:0xfff9ed})
for(let i=0;i<44;i++){let t=i*.085;let m=new T.Mesh(new T.BoxGeometry(t<=3.1?1.24:2*sqrt(.4-(t-3.1)**2),.087,.04),glass);m.position.set(0,2.8+t,-19.36);scene.add(m)}
for(let h of [4.38,5.91])box('#483b32',0,h,-19.31,1.26,.052,.05)
light('#fff1d3',0,5,-18.8,18,7);light('#ffe7cb',0,5,-11,26,11);light('#fff9ed',-2,5,-5,19,10)
for(let s of [-1,1]){
 box('#885b45',s*1.94,8.55,-18,4.17,.2,4.5,-s*.27)
 courses(s*3.96,0,-17.98,4.16,8,true,.09)
 box('#b6a690',s*4.14,4,-16,.94,8,.26)
 for(let j=0;j<14;j++)box('#725039',s*3.24,1.43,-15.9-j*.23,.14,1.42,.208)
 for(let y of [.9,1.98,2.16])box('#46291b',s*3.22,y,-17.41,.24,.1,3.26)
}
box('#80523a',0,8.93,-18,4,.42,4)
// Weathering in continuous world coordinates across the masonry joints.
mat.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 place;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nplace=(instanceMatrix*vec4(position,1.)).xyz;')
 shader.fragmentShader='varying vec3 place;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec2 st=vec2(place.x+place.z*.83,place.y+place.z*.1);
 float grain=texture2D(map,st*.16).r-.65;
 float damp=texture2D(map,st*.036).r-.65;
 float fleck=texture2D(map,st*1.73).r-.65;
 if(place.z>-.12||abs(place.x)>4.91||abs(place.z+14.45)<.45){
 diffuseColor.rgb*=clamp(.91+grain*1.65+damp*1.48+fleck*.72,.39,1.46);
 diffuseColor.rgb*=mix(vec3(.62,.68,.51),vec3(1.),smoothstep(0.,.83+grain,place.y));
 diffuseColor.b+=max(.0,-grain)*.094;
 }else{diffuseColor.rgb*=.90+grain*.5;}
 `)
}
let sx=-4.395,sz=-12.48
box('#493624',sx,3.75,sz,.1,2.23,1.47)
box('#272e39',sx+.06,3.75,sz,.04,2.06,1.32)
for(let s of [-1,1]){box('#a87e40',sx+.1,3.75,sz+.69*s,.07,2.22,.056);box('#ad8541',sx+.1,3.75+1.064*s,sz,.07,.06,1.41)}
ball('#bf9554',sx+.09,4.26,sz,.027,.307,.305)
ball('#b4774a',sx+.13,4.23,sz,.026,.195,.148)
ball('#762b20',sx+.13,3.55,sz,.04,.585,.399)
ball('#22455a',sx+.17,3.54,sz+.17,.035,.624,.192)
ball('#c58e68',sx+.19,3.91,sz-.167,.028,.112,.091)
for(let j=0;j<54;j++){let t=2*PI*j/54;ball('#ad774a',.865*sin(t),7.62+.865*cos(t),.348,.046,.046,.052)}
ring(0,7.62,.32,.977,.046,.045,70,true,.18)

furnish({box,cyl,ball,beam,light});flush()
}
// Furniture study, inferred scale. Chiesa1.jpg is the nave-facing source.
function furnish({box:b,cyl:c,ball:s,beam:r,light}){
 const w='#542e20',h='#824a30',d='#331b16',g='#b78a48',br='#71522a',m='#b39777',k='#302626',iv='#fff8eb',i='#e7ddce'
 function candle(x,y,z,t){
  for(const [a,u,v,j] of [[0,.108,.132,.045],[.04,.04,.09,.065],[.095,.026,.032,.53],[.6,.066,.03,.053],[.65,.057,.083,.024],[.674,.035,.035,t]]) c(a>.66?iv:g,x,y+a+j/2,z,u,v,j)
  for(let a of [.14,.18,.46,.56])s(br,x,y+a,z,.05,.032,.05)
  s('#ffcb60',x,y+.69+t,z,.014,.034,.014)
 }
 function bouquet(x,y,z,pink){
  c(pink?'#cc969a':'#ab9880',x,y+.11,z,.16,.105,.22)
  for(let j=0;j<17;j++){
   let a=j*2.4,t=.12+.22*(j%6)/5,X=x+Math.cos(a)*t,Z=z+Math.sin(a)*t,Y=y+.25+(.35-t)*1.5
   r(j%2?'#375338':'#5d7043',[x,y+.13,z],[X,Y,Z],.018)
   s(j%2?'#2d4828':'#57713a',X,Y-.047,Z,.05,.11,.046)
   if(j%3!==1)s(pink?['#e78daa','#d65f7c',iv][j%3]:iv,X,Y+.054,Z,.056,.052,.063)
  }
 }
 for(let u of [-1,1]){
  for(let j=0;j<6;j++){
   let x=2.2*u,z=-3-1.5*j
   b(d,x,.073,z,2.44,.075,.76)
   b(w,x,.43,z,2.5,.064,.375)
   b(h,x,.455,z-.18,2.5,.026,.029)
   b(w,x,.55,z+.18,2.5,.12,.055)
   b(w,x,.909,z+.243,2.54,.095,.105)
   b(h,x,.956,z+.243,2.56,.025,.132)
   b(d,x,.18,z-.395,2.45,.067,.145)
   b('#754033',x,.221,z-.395,2.43,.04,.138)
   for(let a of [-1.14,0,1.14]){
    b(w,x+a,.27,z,.083,.38,.263)
    b(w,x+a,.51,z+.178,.077,.856,.079,0,0,.165)
    b(d,x+a,.058,z,.155,.093,.94)
    b(h,x+a,.388,z,.133,.045,.35)
   }
  }
  // Choir stalls along the east wall.
  for(let j=0;j<4;j++){
   let x=u*(.31+.605*j)
   b(d,x,1.492,-19.34,.604,1.48,.17)
   b(w,x,1.69,-19.225,.494,.78,.085)
   b(d,x,1.69,-19.17,.40,.69,.04)
   b(w,x,1.69,-19.142,.341,.622,.03)
   b(h,x,2.229,-19.3,.607,.061,.226)
   b(w,x,2.295,-19.32,.608,.079,.275)
   b(w,x,1.199,-19.03,.597,.09,.548)
   b(d,x,.985,-19.16,.58,.46,.27)
   b(w,x+.27*u,1.38,-19.03,.068,.405,.445)
   b(h,x+.27*u,1.581,-19.026,.084,.05,.478)
  }
  // Side altars, draped linen, raised back and paired brass candlesticks.
  let x=u*3.76
  b(m,x,.06,-12,1.47,.12,1.89)
  b('#a38768',x,.594,-12,1.1,.962,1.55)
  b(m,x,1.06,-12,1.23,.115,1.68)
  b(m,4.17*u,1.276,-12,.32,.329,1.64)
  b(iv,3.6*u,1.13,-12,.91,.039,1.77)
  b(i,3.15*u,1.017,-12,.028,.246,1.76)
  for(let a of [-1,1]){
   b(iv,3.6*u,.99,-12+a*.875,.917,.319,.03)
   candle(4.16*u,1.44,-12+.63*a,.1)
  }
  bouquet(x,1.15,-12.05,true)
  bouquet(u*2.46,.75,-14.63,true)
  // Iron votive stands.
  x=u*4
  let z=-10.68
  c(k,x,.081,z,.081,.285,.16)
  c(k,x,.69,z,.032,.047,1.24)
  c(k,x,.667,z,.29,.22,.085)
  for(let j=0;j<11;j++){
   let a=j*2.4,X=x+.32*Math.cos(a),Z=z+.32*Math.sin(a),Y=.99+.057*j
   r(k,[x,Y-.35,z],[X,Y-.081,Z],.013)
   r(k,[X,Y-.081,Z],[X,Y,Z],.01)
   c(k,X,Y,Z,.067,.04,.027)
   c('#a91f23',X,Y+.034,Z,.045,.038,.054)
   if(j%3!==0)s('#ffb453',X,Y+.086,Z,.012,.032,.012)
  }
  light('#ff8e31',x,1.5,z,1.6,1.82)
  // Footed chair facing the nave.
  x=1.94*u
  for(let a of [-1,1]){
   b(w,x+.211*a,1.268,-17.74,.047,1.036,.045)
   b(w,x+.211*a,.98,-17.35,.047,.46,.045)
  }
  b(w,x,1.195,-17.55,.482,.067,.464)
  for(let y of [1.47,1.71])b(w,x,y,-17.74,.46,.105,.05)
 }
 for(let [y,W,H,D,col] of [[.79,2.29,.08,1.25,m],[.875,2.11,.099,1.03,'#907359'],[1.33,1.96,.81,.91,m],[1.76,2.15,.117,1.12,i],[1.829,2.21,.031,1.19,iv]])b(col,0,y,-16.2,W,H,D)
 for(let u of [-1,1]){
  b(i,u*1.096,1.46,-16.2,.028,.755,1.19)
  b(iv,u*1.096,1.13,-16.2,.034,.031,1.2)
  candle(.789*u,1.85,-16.53,.196)
 }
 bouquet(0,.75,-15.415,false)
 // Cross.
 let z=-17.24
 b(w,0,2.668,z,.14,3.836,.119)
 b(w,0,4.042,z,1.70,.124,.126)
 b(g,0,4.338,z+.067,.218,.102,.021)
}
