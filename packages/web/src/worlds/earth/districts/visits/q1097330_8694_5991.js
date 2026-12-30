import {mount} from '../tuscanVisit.js'

// Estimated ground-floor plan. Footprint © OpenStreetMap contributors.
const site={
  id:'q1097330',name:'Collegiata di Santa Maria Assunta',source:'https://www.openstreetmap.org/way/116084407',
  origin:[43.4678131,11.04293975,.167819095,-.98581780837],height:27.35,rise:3.918,
  anchors:[[1.66,-8.61],[-1.37,8.73],[-28.68,-13.81],[-53.82,-3.84]]
}
export function apply(data,frame,key,i,j){
  if(i===8694&&j===5991)mount(data,frame,site,layout,buildModel)
}
function layout({room,block,slab,entry}){
  entry(-5.02,0,1.54)
  room('Navata',0,-21.44,16.8,42.88)
  room('Coro',-1.09,-48,7.22,10.28,.18)
  slab(0,1,19,2.41,-.84)
  for(let i=0;i<18;i++)slab(0,2.35+.37*i,19+.25*i,.39,-.84-.171*i)
  for(const s of [-1,1]){
    for(let i=0;i<6;i++)slab(s*5.02,.23+.32*i,2.3+.31*i,.53,-.14*i)
    room(s<0?'Cappella sinistra':'Cappella destra',s*10.94,-36.9,5.08,11.2)
    block(s*8.4,-15.65,.7,31.3)
    block(s*8.39,-36.9,.76,.76)
    block(s*13.8,-36.9,.64,11.8)
    block(s*11.1,-31.3,5.4,.55)
    block(s*11.17,-41.38,2.4,1.22,1.5)
    for(let i=0;i<8;i++)block(s*3.51,-.73-4.95*i,1.4,1.4,11)
    for(let i=0;i<14;i++)block(s*1.98,-9.1-1.33*i,2.23,.6,1)
  }
  block(-7.335,-.32,3.09,.64)
  block(2.315,-.32,13.13,.64)
  // Left open walnut leaf extends into the nave beyond the facade.
  block(-5.85,-.7,.11,.91,3.22)
  block(-6.9,-26.73,2.42,2.74,5)
  block(3.51,-29.54,2.24,2.24,3)
  slab(0,-37,7.2,.36,.18)
  slab(0,-37.35,7.2,.36,.343)
  slab(0,-40.25,7.2,5.46,.506)
  block(0,-40,3.52,1.51,2)
  block(-9.25,-42.74,9.1,.56)
  block(8.16,-42.74,11.28,.56)
  block(-5,-48,.6,10.6)
  block(2.82,-48,.6,10.6)
  block(-1.09,-53.4,8,.5)
}

// San Gimignano, Collegiata di Santa Maria Assunta. Units are metres.
// Front threshold at local y=0, z=0. Positive z points out to Piazza del Duomo.
// Photographic finish by Fiat 500e (CC BY 4.0), fresco sources and reuse
// terms in assets/italy/collegiata/CREDITS.md. Locations of panels are approximate.
export function buildModel(T, root) {
const PI=Math.PI,{sin,cos,sqrt,abs,min,max}=Math,V=T.Vector3
let seed=5531
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
const loader=new T.TextureLoader()
function load(url) {
  const t=loader.load(url.href)
  t.colorSpace=T.SRGBColorSpace
  t.anisotropy=4
  return t
}
const stoneface=load(new URL('../../../../../assets/italy/collegiata/facade.jpg',import.meta.url))
const art={
  0:load(new URL('../../../../../assets/italy/collegiata/f0.jpg',import.meta.url)),
  1:load(new URL('../../../../../assets/italy/collegiata/f1.jpg',import.meta.url)),
  3:load(new URL('../../../../../assets/italy/collegiata/f3.jpg',import.meta.url)),
  4:load(new URL('../../../../../assets/italy/collegiata/f4.jpg',import.meta.url)),
  5:load(new URL('../../../../../assets/italy/collegiata/f5.jpg',import.meta.url)),
  6:load(new URL('../../../../../assets/italy/collegiata/f6.jpg',import.meta.url)),
  7:load(new URL('../../../../../assets/italy/collegiata/f7.jpg',import.meta.url)),
  8:load(new URL('../../../../../assets/italy/collegiata/f8.jpg',import.meta.url)),
  9:load(new URL('../../../../../assets/italy/collegiata/f9.jpg',import.meta.url)),
  10:load(new URL('../../../../../assets/italy/collegiata/f10.jpg',import.meta.url))
}
function tile(fn,size=512){const c=document.createElement('canvas');c.width=c.height=size;let g=c.getContext('2d');fn(g,size);return tex(c)}
function tex(c){let t=new T.Texture(c);t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
function grain(g,s,a=22){let im=g.getImageData(0,0,s,s),d=im.data;for(let i=0;i<d.length;i+=4){let n=a*(rand()-.5);for(let j=0;j<3;j++)d[i+j]+=n}g.putImageData(im,0,0)}
function masonry(base,row,n,variance){return tile((g,s)=>{g.fillStyle='#574431';g.fillRect(0,0,s,s)
for(let j=0;j<row;j++)for(let i=-1;i<n;i++){let h=s/row,w=s/n,x=(i+.5*(j%2))*w,y=j*h
g.fillStyle=base;g.fillRect(x,y,w-1,h-1);g.fillStyle='rgba('+(rand()<.5?'255,220,185':'30,10,0')+','+variance*rand()+')';g.fillRect(x,y,w-1,h-1);g.fillStyle='#fffffd40';g.fillRect(x,y,w,1.7);g.fillStyle='#29180848';g.fillRect(x,y+h-3,w,2)}
grain(g,s,35)})}
const stone=masonry('#ab8865',16,9,.25),brick=masonry('#ae7252',32,14,.27),floor=masonry('#ab8571',14,12,.16),roof=masonry('#a85737',15,36,.28),ivory=masonry('#ded0b0',8,1,.08)
const stars=tile((g,s)=>{g.fillStyle='#233565';g.fillRect(0,0,s,s)
for(let j=0;j<9;j++)for(let i=0;i<9;i++){let x=(i+.25+j%2*.5)*s/9,y=(j+.5)*s/9;g.beginPath();for(let a=0;a<16;a++){let r=a%2?5:16;g.lineTo(x+r*cos(a*PI/8),y+r*sin(a*PI/8))}g.fillStyle='#ebc773';g.fill()}grain(g,s,25)})
const glass=tile((g,s)=>{g.translate(s/2,s/2);g.scale(s/1024,s/1024);g.fillStyle='#344063';g.fillRect(-512,-512,s,s);for(let i=1;i<13;i++){for(let j=0;j<8*i;j++){g.rotate(PI/(4*i));g.fillStyle=['#426599','#6985a9','#9c5241','#aca063','#385380'][Math.floor(rand()*5)];g.beginPath();g.arc(40*i,0,14,0,PI*2);g.fill()}}})
const batches=new Map,materials=new Map
function mat(m){if(m.isMaterial)return m;if(!materials.has(m))materials.set(m,new T.MeshLambertMaterial({color:m.isTexture?0xffffff:m,map:m.isTexture?m:null,side:T.DoubleSide,vertexColors:true}));return materials.get(m)}
let tone=1
function put(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,world=0){
let b=batches.get(m);if(!b)batches.set(m,b={p:[],n:[],u:[],c:[],index:[]})
g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z)
let {position:p,normal:n,uv:u}=g.attributes
let base=b.p.length/3;for(let i=0;i<(g.index?.count||p.count);i++)b.index.push(base+(g.index?g.index.getX(i):i))
for(let k=0;k<p.count;k++){let X=p.getX(k),Y=p.getY(k),Z=p.getZ(k),nx=n.getX(k),ny=n.getY(k),nz=n.getZ(k);b.p.push(X,Y,Z);b.n.push(nx,ny,nz)
if(world){let horiz=abs(ny)>.75;b.u.push((abs(nx)>.75?Z:X)/world,(horiz?Z:Y)/world)}else b.u.push(u.getX(k),u.getY(k))
let light=tone*(.94+.06*sin(X*2+Z*.4));if(Z<-.6&&Y>=0&&abs(X)<14&&Y<12.9)light*=.64+.1*cos(Z*1.27)+.12*min(1,Y/3);b.c.push(light,light,light)}
g.dispose()}
function box(x,y,z,w,h,d,m,rz=0,ry=0,rx=0){put(new T.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz,[floor,stone,brick,roof].includes(m)?5:0)}
function cyl(x,y,z,r,h,m,t=r,n=24){put(new T.CylinderGeometry(t,r,h,n),m,x,y,z)}
function tube(points,r,m){put(new T.TubeGeometry(new T.CatmullRomCurve3(points),points.length*2,r,8),m)}
function arc(x,y,z,r,R,d,m,side=false,start=0,end=PI){let a=new T.Shape;a.absarc(0,0,R,start,end,false);a.absarc(0,0,r,end,start,true);a.closePath();put(new T.ExtrudeGeometry(a,{depth:d,bevelEnabled:false,curveSegments:max(1,Math.round(16*(end-start)/PI))}),m,x-(side?d/2:0),y,z-(side?0:d/2),0,side?PI/2:0,0,4)}
function wall(points,z,d,m,holes=[],project=false){
let a=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));for(let [x,y,r] of holes){let h=new T.Path;h.absarc(x,y,r,0,2*PI);a.holes.push(h)}
let g=new T.ExtrudeGeometry(a,{depth:d,bevelEnabled:false,curveSegments:32})
if(project){let {position:p,uv}=g.attributes;for(let i=0;i<p.count;i++)uv.setXY(i,(483+p.getX(i)*44)/960,1-(958-p.getY(i)*43.8)/1259)}
put(g,m,0,0,z-d,0,0,0,project?0:5)}
const cream='#e1cda6',chalk='#eee0c3',dark='#332b29',gold='#be8935',wood='#693b25',walnut='#472820',red='#963c2c'
const openings=[[-5.88,8.09,.78],[5.88,8.09,.78],[0,10.02,1.12]]
let profile=[[-8.88,-.84],[-8.88,10.4],[-3.69,12.43],[-3.69,15.86],[0,17.7],[3.69,15.86],[3.69,12.43],[8.88,10.4],[8.88,-.84],[5.94,-.84],[5.94,3.23],[4.10,3.23],[4.10,-.84],[-4.1,-.84],[-4.1,3.23],[-5.94,3.23],[-5.94,-.84]]
wall(profile,-.03,.62,stone,openings);wall(profile.map(([x,y])=>[x,max(.84,y)]),0,.029,stoneface,openings,true)
for(let [x,y,r] of openings){
let big=x===0
for(let [a,b,d,m] of [[0,.07,.12,dark],[.07,.15,.175,cream],[.15,.19,.2,stone],[.19,big?.46:.23,.1,big?cream:stone]])arc(x,y,.01,r+a,r+b,d,m,false,0,PI*2)
if(big){for(let i=0;i<76;i++)box(1.56*sin(i*PI/38),y+1.56*cos(i*PI/38),.09,.093,.13,.14,cream,-i*PI/38)
arc(0,y,.04,1.64,1.76,.15,stone,false,0,2*PI)}
put(new T.CircleGeometry(r+.02,64),glass,x,y,-.35)
for(let i=-3;i<=3;i++){let l=sqrt(r*r-(r*i/4)**2);box(x,y+r*i/4,-.315,2*l,.022,.02,dark);box(x+r*i/4,y,-.315,.016,2*l,.02,dark)}
}
for(let s of [-1,1]){
let x=s*5.02;box(x,3.45,.043,2.92,.44,.18,stone)
for(let k of [-1,1]){box(x+k*1.03,1.61,.02,.2,3.22,.19,stone)
let open=s<0,dx=open?.83:.455,dy=open?-.7:-.28,ang=open?k*PI/2:0
function board(a,b,c,w,h,d,m){box(x+k*dx+a*cos(ang)+c*sin(ang),b,dy-a*sin(ang)+c*cos(ang),w,h,d,m,0,ang)}
board(0,1.61,0,.91,3.22,.11,walnut);for(let [y,h] of [[.53,.8],[1.67,1.2],[2.75,.51]]){board(0,y,.067,.72,h,.05,dark);board(0,y,.1,.58,h-.13,.04,wood)}board(-k*.34,1.3,.15,.06,.24,.07,gold)}
for(let [a,b,d,m] of [[.6,.71,.18,cream],[.71,.91,.12,stone],[.91,.97,.15,dark],[.97,1.29,.12,stone],[1.29,1.34,.2,cream]])arc(x,3.69,.023,a,b,d,m)
for(let i=0;i<6;i++)box(x,-.42-i*.07,.23+i*.32,2.3+i*.31,.84-.14*i,.53,stone)
for(let [a,b,h,y] of [[1.72,4.08,.16,16.78],[6.31,5.7,.17,11.47]])box(s*a,y,-.17,b,h,.89,stone,-s*(a<2?.46:.375))
}
arc(0,13.45,.035,2.16,2.69,.22,brick);arc(0,13.45,.06,2.69,2.75,.28,stone)
box(0,18.32,0,.067,1.39,.08,dark);box(0,18.56,0,.76,.062,.08,dark)
for(let i=0;i<18;i++){let z=2.35+.37*i,y=-.84-.171*i;box(0,(y-10.02)/2,z,19+i*.25,y+10.02,.39,stone);box(0,y-.031,z+.18,19+i*.25,.067,.075,cream);for(let s of [-1,1]){box(s*(9.5+.125*i),y+.12,z,.45,.91,.395,stone);box(s*(9.5+.125*i),y+.58,z,.56,.11,.42,cream)}}
box(-12.22,-2.13,-18.72,6.99,3.95,32.18,stone);box(0,-2.59,-20.5,17.69,3.19,43.1,stone);box(0,-5.43,.98,19,9.18,2.45,stone)
const bay=4.95, start=-.73, end=start-7*bay
function vault(x,y,z,w,d,h){
let a=w/2,b=d/2
for(let q=0;q<4;q++){
let g=new T.PlaneGeometry(1,1,14,10),{position:p,uv}=g.attributes
for(let k=0;k<p.count;k++){
let t=(uv.getX(k)-.5)*PI,u=sin(t),v=(abs(u)+(1-abs(u))*uv.getY(k))*(q<2?1:-1)
p.setXYZ(k,(q%2?u:v)*a,cos(t)*h,(q%2?v:u)*b);uv.setXY(k,u*.65+.5,v*.65+.5)}
g.computeVertexNormals();put(g,x< -12?stone:stars,x,y,z)}
for(let s of [-1,1]){let pts=Array.from({length:29},(_,i)=>new V(x+s*a*cos(i*PI/28),y+h*sin(i*PI/28),z+b*cos(i*PI/28)));tube(pts,.108,red);tube(pts.map(p=>p.clone().add(new V(0,-.08,0))),.052,cream)}
for(let [r,l,m] of [[.28,-.07,gold],[.19,-.15,red],[.1,-.2,gold]])cyl(x,y+h+l,z,r,.12,m)
}
function column(x,z){
for(let [y,r,t,h,m] of [[.1,.75,.75,.2,cream],[.26,.65,.63,.12,stone],[.37,.6,.55,.12,chalk],[.48,.52,.45,.1,cream],[2.64,.45,.4,4.22,ivory],[4.77,.48,.48,.13,cream],[5.06,.43,.68,.53,chalk],[5.35,.68,.7,.12,cream]])cyl(x,y,z,r,h,m,t,y<.28?8:32)
for(let i=0;i<10;i++){let a=i*PI/5;cyl(x+.48*sin(a),5,z+.48*cos(a),.05,.42,cream,.12,7);put(new T.TorusGeometry(.094,.031,6,12),cream,x+.614*sin(a),5.22,z+.614*cos(a),0,a)}
box(x,5.49,z,1.45,.17,1.45,chalk)}
function stripe(x,y,z,r,side=false,w=.54,d=.8){
for(let j=0;j<33;j++)arc(x,y,z,r,r+w,d,j%2?dark:chalk,side,j*PI/33,(j+1)*PI/33)
arc(x,y,z,r+w,r+w+.066,d+.035,cream,side)}
function painting(x,y,z,w,h,id,ang=0){put(new T.PlaneGeometry(w,h),art[id],x,y,z,0,ang)}
function slope(x,y,z,w,d,ang){box(x,y,z,w,.28,d,roof,ang);box(x,y-.2,z,w,.13,d,wood,ang)}
function shadow(x,z,w,d){put(new T.PlaneGeometry(w,d),shade,x,.011,z,-PI/2)}
let shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tile((g,s)=>{let a=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);a.addColorStop(0,'#1a0c03df');a.addColorStop(1,'#1a0c0300');g.fillStyle=a;g.fillRect(0,0,s,s)},128)})
box(0,-.18,-21.61,17.7,.36,43.22,floor)
box(0,-.89,-21.61,17.75,1.05,43.22,stone)
for(let s of [-1,1]){
let x=s*3.51
slope(s*1.97,14.44,-21.77,4.35,43,.34*-s)
slope(6.22*s,10.31,-17.87,5.94,35,-s*.31)
box(s*8.56,4.88,-15.71,.64,9.76,30.92,stone)
box(s*3.51,11.21,-18,.56,5.23,34.88,brick)
for(let i=0;i<=7;i++){
let z=start-i*bay
column(x,z);shadow(x,z,3.2,3.2)
arc(s*5.86,6.13,z,2.27,2.48,.28,cream)
if(s===1){arc(0,9.12,z,3.35,3.59,.35,cream);arc(0,9.12,z,3.29,3.38,.39,red)}
if(i==7)break
let c=z-bay/2
stripe(x,5.57,c,2.065,true,.485,.86)
for(let k of [-1,1]){let sh=new T.Shape;sh.moveTo(0,8.07);sh.lineTo(0,9.55);sh.lineTo(k*bay/2,9.55)
for(let j=25;j>=0;j--)sh.lineTo(k*bay/2*sin(j*PI/50),5.57+2.51*cos(j*PI/50));sh.closePath()
put(new T.ExtrudeGeometry(sh,{depth:.6,bevelEnabled:false}),cream,x-.3,0,c,0,PI/2,0,4)}
box(x,8.85,c,.8,.18,bay,chalk)
box(s*3.19,10.25,c,.045,1.73,.69,dark);box(s*3.16,10.25,c,.04,1.51,.47,'#ffe2a1')
vault(s*5.85,6.13,c,4.78,bay,2.39)
if(s===1)vault(0,9.12,c,7.02,bay,3.45)
if(i<6){
let X=s*8.19,arr=s>0?[4,5,6,7]:[0,1,3]
box(X,4,c,.08,8,bay,red)
for(let j=0;j<2;j++)for(let k of [-1,1])painting(s*8.14,2.4+j*2.31,c+k*1.18,2.28,2.15,arr[(2*i+j+(k+1)/2)%arr.length],-s*PI/2)
for(let y of [.11,1.16,3.55,5.87]){box(s*8.08,y,c,.16,.104,bay,cream);box(s*8.07,y+.085,c,.17,.041,bay,gold)}
for(let k=-2;k<=2;k++)box(s*8.105,.65,c+k*.94,.15,.85,.825,k%2?stone:ivory)
painting(s*8.14,6.95,c,4.61,2.04,arr[(i+2)%arr.length],-s*PI/2)
arc(s*8.08,6.1,c,2.21,2.34,.21,cream,true)
for(let k of [-1,1])box(s*8.09,3.11,c+2.4*k,.2,6.22,.13,cream)}
}
for(let i=0;i<14;i++){
let z=-9.1-i*1.33,x=s*1.98
shadow(x,z,4.7,2.15)
box(x,.47,z,2.12,.09,.45,wood);box(x,.83,z+.21,2.17,.32,.082,walnut)
box(x,1.03,z+.22,2.23,.084,.103,wood)
for(let k of [-1,1]){let a=x+k*.99;box(a,.44,z,.16,.88,.47,walnut);box(a,.89,z,.2,.074,.53,wood);box(a,.076,z,.22,.14,.6,wood)}
for(let k=-2;k<=2;k++)box(x+k*.42,.61,z+.19,.065,.24,.08,wood)}
}
// Crossing, lateral chapels and choir
box(-1.11,-.14,-48.36,8.1,.64,10.52,floor)
box(-1.11,6.57,-53.4,8.1,13.14,.46,stone)
box(-1.11,13.3,-48.5,8.33,.32,10.4,roof)
for(let s of [-1,1]){
box(-1.11+s*3.85,6.55,-48.42,.43,13.1,10.38,stone)
box(s*5.84,6.85,-42.92,5.9,13.7,.6,stone)
box(s*6.1,11.44,-39.22,5.7,.38,8.7,roof)
vault(5.93*s,6.2,-39.22,4.97,7.82,3.8)
for(let i=0;i<5;i++){let z=-45-i*1.45;box(-1+s*3.02,1.78,z,.34,3.28,1.36,walnut);box(-1+s*2.52,.62,z,.8,.18,1.36,wood);box(-1+s*3,3.5,z,.54,.19,1.44,gold)}
}
vault(0,9.12,-39.22,7,7.82,3.5)
stripe(0,6.72,-42.8,2.68,false,.49)
box(0,11.98,-42.85,7,4.24,.44,cream)
for(let s of [-1,1])box(s*3.032,3.36,-42.8,.79,6.72,.78,cream)
for(let i=0;i<2;i++)vault(-1,8.65,-45.55-i*5.1,7.85,5.1,3.8)
box(0,6,-53.14,1.42,4.7,.12,dark);box(0,6,-53.05,1.22,4.48,.09,'#f8c77a');arc(0,8.36,-53,.71,.84,.14,cream)
for(let i=0;i<3;i++)box(0,.09+.158*i,-40-i*.17,7.2,.18+i*.01,6-i*.36,cream)
box(0,.31,-41.23,7,.28,3.67,stone)
function altar(x,z,y){box(x,y+.55,z,3.18,1.1,1.23,ivory);box(x,y+1.16,z,3.52,.18,1.51,chalk)
for(let i=-2;i<=2;i++){box(x+.61*i,y+.58,z+.646,.54,.82,.06,gold);box(x+.61*i,y+.58,z+.692,.47,.73,.04,red)}
for(let s of [-1,1])for(let i=0;i<3;i++){let a=x+s*(.65+i*.39),h=.9-i*.15;cyl(a,y+1.34,z,.145,.16,gold,.036);cyl(a,y+1.41+h/2,z,.035,h,gold);cyl(a,y+1.7+h,z,.053,.56,chalk);cyl(a,y+2.06+h,z,.043,.14,'#ffae31',.002)}
box(x,y+3.88,z-.32,.178,5.3,.16,walnut);box(x,y+5.08,z-.32,2.73,.18,.16,walnut);box(x,y+3.88,z-.215,.074,5.2,.04,gold);box(x,y+5.08,z-.22,2.65,.067,.04,gold)}
altar(0,-40,.51)
for(let s of [-1,1]){
let x=s*11.17,z=-36.9
box(x,-.18,z,5.97,.36,12.12,floor);box(s*13.92,5,z,.64,10,12.24,stone)
for(let t of [-1,1])box(x,5,z+t*5.84,5.8,10,.44,stone)
box(x,10.12,z,6.51,.34,12.23,roof)
for(let i=0;i<2;i++){let a=z+2.94-i*5.88;vault(x,6.29,a,5.67,5.91,2.72)
arc(s*8.42,5.52,a,2.45,2.85,.9,cream,true)
painting(s*13.56,3.62,a,5,4.41,s>0?8+i:1+2*i,-s*PI/2)
for(let k of [-1,1])box(s*13.49,3.62,a+2.57*k,.24,4.7,.14,gold)}
column(s*8.39,z);altar(x,-41.38,0)
}
// Baptistry loggia and campanile
box(-12.32,-.32,-18.96,6.87,.64,32.16,stone)
box(-15.53,4.29,-19,.45,8.72,32.36,stone)
box(-12.21,8.68,-19,7.03,.32,32.5,roof)
tone=.17;for(let i=0;i<6;i++){let z=-5.59-5.32*i;vault(-12.09,4.2,z,6.14,5.33,2.77)}
box(-12.2,3.91,-11.38,6.37,8,.54,stone);tone=1
let lintel=[[-15.73,3.9],[-15.73,8.7],[-8.8,8.7],[-8.8,3.9]]
for(let i=0;i<=48;i++)lintel.push([-12.19+2.73*cos(i*PI/48),3.95+2.73*sin(i*PI/48)])
wall(lintel,-2.93,.39,stone)
box(-12.26,8.74,-3,7.17,.21,.84,roof)
box(-12.28,7.52,-3.36,6.82,1.96,.53,stone)
arc(-12.19,3.95,-3.16,2.62,2.97,.62,brick)
for(let x of [-15,-9.37])cyl(x,1.93,-3.16,.46,4.04,stone,.41,8)
for(let s of [-1,1]){box(5.98+s*2.68,11.13,-45,.48,22.3,5.65,stone);box(6,10.92,-45+s*2.69,5.65,21.9,.48,stone)
for(let t of [-1,1])box(6+s*2.14,24.1,-45+2.1*t,1.55,4.48,1.55,stone)
arc(6,24.88,-45+2.11*s,1.35,1.62,1.5,stone);arc(6+2.11*s,24.88,-45,1.35,1.62,1.5,stone,true)}
box(6,26.74,-45,6.08,.68,6.13,stone);box(6,27.21,-45,6.32,.28,6.32,roof)
for(let k=-2;k<=2;k++)for(let j=0;j<13;j++)cyl(-6.9+k*.43,3.22,-27.85+j*.18,.081,3.3+1.8*cos(j*PI/6),gold)
for(let x of [-7.98,-5.82])box(x,3.24,-26.73,.26,6.48,2.73,wood)
box(-6.92,1.27,-26.73,2.24,2.54,2.71,walnut)
cyl(3.51,2.1,-29.54,.43,2.21,wood,.9,8);cyl(3.51,3.78,-29.54,1.04,1.26,walnut,1.04,8)
for(let y of [3.13,4.44])cyl(3.51,y,-29.54,1.12,.12,gold,1.12,8)
painting(0,3.81,-.7,5.3,6.2,10,PI)

for(let s of [-1,1]){
 box(s*3.52,11.71,-39.25,.58,4.55,8.5,brick)
 box(s*10.93,10.65,-37.02,6.01,.95,12.61,stone)
 box(s*10.93,11.26,-37.02,6.43,.33,12.65,roof)
 box(s*11.11,-2.12,-37.04,6.21,3.91,12.18,stone)
 box(s*8.43,9.3,-36.93,.58,3.4,12.17,stone)
 box(6,23.85,-45+s*1.78,2.61,3.54,.11,dark)
 box(6+s*1.78,23.85,-45,.11,3.54,2.61,dark)
 for(let j=0;j<7;j++){
 let z=start-j*bay
 box(s*8.9,5.04,z,.38,9.41,.45,stone)
 box(s*8.9,9.46,z-.5*bay,.55,.32,bay,cream)
 box(s*8.93,6.57,z-bay/2,.05,1.82,.64,brick)
 arc(s*8.94,7.46,z-bay/2,.32,.46,.08,brick,true)
 }
}
box(-1.1,-1.98,-48.38,8.11,3.89,10.47,stone)
box(0,-2.44,.1,17.71,2.7,1.13,stone)
// Plinth, sanctuary spandrels and painted altar details
for(let s of [-1,1]){
box(7.48*s,-.222,.028,2.81,1.22,.10,stone)
box(7.48*s,.402,.051,2.81,.094,.15,stone)
box(3.39*s,-.222,.028,1.04,1.22,.10,stone)
box(3.39*s,.402,.051,1.04,.094,.15,stone)
let f=[[0,9.9],[s*3.31,9.9],[s*3.31,6.68]]
for(let j=0;j<=32;j++)f.push([s*3.12*cos(j*PI/64),6.72+3.12*sin(j*PI/64)])
wall(f,-42.63,.36,cream)
for(let x of [4.01,7.31]){
box(x*s,3.57,-42.45,.47,7.14,.4,cream)
for(let h of [1.08,6.94])box(x*s,h,-42.41,.63,.3,.56,chalk)
}
painting(s*5.66,4.13,-42.58,2.6,5.1,s<0?0:6)
arc(s*5.66,6.91,-42.49,1.44,1.75,.41,cream)
box(5.66*s,1.14,-42.17,3.03,.25,1.02,chalk)
box(5.66*s,.53,-42.17,2.66,1.05,.85,ivory)
for(let i=0;i<7;i++){
let z=start-i*bay
box(s*3.15,8.6,z-2.475,.12,.082,4.95,red)
box(s*3.15,8.486,z-2.475,.12,.071,4.95,gold)
for(let j=0;j<15;j++)box(s*3.11,8.735,z-(j+.5)*.33,.083,.12,.12,dark,0,0,PI/4)
}}
for(let i=-2;i<=2;i++){
let a=i*.61
box(a,1.09,-39.28,.049,.5,.03,gold)
box(a,1.19,-39.28,.25,.045,.03,gold)
arc(a,1.09,-39.282,.176,.193,.029,gold,false,0,2*PI)}
// Merge each surface into one indexed draw and retain ownership in root.
for(let [m,b] of batches){let g=new T.BufferGeometry;for(let [k,a,n] of [['position',b.p,3],['normal',b.n,3],['uv',b.u,2],['color',b.c,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));g.setIndex(b.index);root.add(new T.Mesh(g,mat(m)))}
return root
}

/*
# Collegiata di Santa Maria Assunta • San Gimignano

## Architectural texture

facade.jpg — Duomo (San Gimignano), Fiat 500e, via Wikimedia Commons.
https://commons.wikimedia.org/wiki/File:Duomo_(San_Gimignano).jpg
Creative Commons Attribution 4.0 International
https://creativecommons.org/licenses/by/4.0/
Resized source. The model projects only the upper architectural portion, crops the image above street level, adjusts the lighting and overlays modeled details. No endorsement is implied.

## Painted surfaces

These reproductions of historic two-dimensional paintings are marked public domain on Wikimedia Commons. They are resized, fitted to surfaces, rearranged and repeated. Each source page identifies the work, source and rights information. New Testament scenes follow the attribution to Lippo Memmi and workshop, which is disputed.

- f0.jpg — Bartolo di Fredi · SG OT 102 Bartolo di Fredi Creation of Adam
  https://commons.wikimedia.org/wiki/File:SG_OT_102_Bartolo_di_Fredi_Creation_of_Adam.JPG
- f1.jpg — Bartolo di Fredi · SG OT 304 Crossing the Red Sea
  https://commons.wikimedia.org/wiki/File:SG_OT_304_Crossing_the_Red_Sea.JPG
- f3.jpg — Bartolo di Fredi, reproduction credited to Vignaccia76 · SG OT The men and herds of Job are slaughtered Bartolo di Fredi
  https://commons.wikimedia.org/wiki/File:SG_OT_The_men_and_herds_of_Job_are_slaughtered_Bartolo_di_Fredi.JPG
- f4.jpg — Lippo Memmi and workshop (attributed) · SG NT Jesus rides into Jerusalem, Lippi Memmo
  https://commons.wikimedia.org/wiki/File:SG_NT_Jesus_rides_into_Jerusalem%2C_Lippi_Memmo.JPG
- f5.jpg — Lippo Memmi and workshop (attributed) · SG NT Raising of Lazarus Lippi Memmo
  https://commons.wikimedia.org/wiki/File:SG_NT_Raising_of_Lazarus_Lippi_Memmo.JPG
- f6.jpg — Lippo Memmi and workshop (attributed) · SG NT Judas receiving payment for betraying Jesus, Lippo Memmi
  https://commons.wikimedia.org/wiki/File:SG_NT_Judas_receiving_payment_for_betraying_Jesus%2C_Lippo_Memmi.JPG
- f7.jpg — Lippo Memmi and workshop (attributed) · SG NT The Last Supper Lippo Memmi
  https://commons.wikimedia.org/wiki/File:SG_NT_The_Last_Supper_Lippo_Memmi.JPG
- f8.jpg — Domenico Ghirlandaio, Web Gallery of Art · Domenico Ghirlandaio - Announcement of Death to St Fina - WGA08755
  https://commons.wikimedia.org/wiki/File:Domenico_Ghirlandaio_-_Announcement_of_Death_to_St_Fina_-_WGA08755.jpg
- f9.jpg — Domenico Ghirlandaio, Web Gallery of Art · Domenico Ghirlandaio - Obsequies of St Fina - WGA08758
  https://commons.wikimedia.org/wiki/File:Domenico_Ghirlandaio_-_Obsequies_of_St_Fina_-_WGA08758.jpg
- f10.jpg — Benozzo Gozzoli · SG Martyrdom of St Sebastian, Benozzo Gozzoli
  https://commons.wikimedia.org/wiki/File:SG_Martyrdom_of_St_Sebastian%2C_Benozzo_Gozzoli.JPG

*/
