// American Industrial Center, Dogpatch. OSM footprints, OpenFreeMap 14/2621/6333.
// Public approach and 4R: https://letterformarchive.org/visit/
// Tenant evidence: https://www.aicproperties.com/contact, https://domainesf.com/,
// https://theplantcafe.com/dogpatch. Interior dimensions and partitions estimated.
import * as T from 'three';
import {t} from '../../../i18n.js';
import {officePair} from './officeLobby.js';
import {surface} from '../../../buildings/architecture/masonry.js';
import {finishBatch} from './sfOfficePanes.js';
import {installLifts} from './libraryLifts.js';
import {buildCirculation} from '../../../maps/submaps/buildCirculation.js';
import {miniature} from './miniatures.js';

const ink='#21343b',paper='#fff4db',oak='#bd8857',red='#bf482f',brass='#d9a74c',slate='#597478';
const archive='sf-letterform-archive',barberID='sf-blendsville',rise=5.22;
export function industrialNorth(data,frame){
  const [a,b]=frame.position(37.759657,-122.3881);
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.lift||h.part||h.authored||h.model||h.rim.length!==1)continue;
    const r=h.rim[0];
    const find=(A,B,C,D)=>r.findIndex(([x,z],i)=>{
      const [u,v]=r[(i+1)%r.length];
      return Math.hypot(x-a-A,z-b-B)<.85&&Math.hypot(u-a-C,v-b-D)<.85;
    });
    if(h.campusArt?.entryId==='sf-neighbor-bakehouse'){
      const side=find(-14.4,-22,-15.8,-40.8);
      if(side<0)continue;
      const art=h.campusArt,original=art.drawElevation;
      const shop=find(-12.5,2.6,-14,-16.3);
      if(shop>=0){
        art.streetEdges.add(shop);
        const [x,z]=r[shop],[u,v]=r[(shop+1)%r.length];
        if(!data.names.some(([n])=>n==='Blendsville Barbershop'))data.names.push(['Blendsville Barbershop',(x+u)/2,(z+v)/2,true]);
      }
      art.streetEdges.add(side);
      art.drawElevation=(house,kit)=>kit.i===side?retailFront(house,kit):
        kit.i===shop?barberFront(house,kit):original(house,kit);
      for(const [name,f] of [['The Plant Cafe Organic',.25],['Domaine SF',.75]]){
        const [x,z]=r[side],[u,v]=r[(side+1)%r.length];
        if(!data.names.some(([n])=>n===name))data.names.push([name,x+(u-x)*f,z+(v-z)*f,true]);
      }
      continue;
    }
    if(h.campusArt)continue;
    const edge=find(-23.4,-48.4,-26.2,-84.3);
    if(edge<0)continue;
    const [x,z]=r[edge],[u,v]=r[(edge+1)%r.length],l=Math.hypot(u-x,v-z);
    const anchor={x:x+8*(u-x)/l,z:z+8*(v-z)/l},name='Letterform Archive';
    Object.assign(h,{name,anchor,height:21,levels:4,shape:'flat',pitched:false,tiered:true,unknown:false,
      colour:'#ccbaa2',campusArt:{edge,entryId:archive,approach:3,drawElevation:northFront,wall(){}}});
    if(!data.names.some(([n])=>n===name))data.names.push([name,anchor.x,anchor.z,true]);
  }
}
function frameAt(k){
  const dx=(k.u-k.x)/k.l,dz=(k.v-k.z)/k.l;
  return {...surface(k.x,k.z,dx,dz,k),dx,dz,normal:Math.atan2(dz,-dx)};
}
function retailFront(b,k){
  const {l,base,top,parent,signs}=k,{p,band,normal,dx,dz}=frameAt(k);
  const glass=finishBatch(k,'sf-2331-2335'),sill=base+.075,head=sill+3.105;
  band(l/2,sill-3.5,0,l,7,.12,ink);
  for(let j=0;j<2;j++){
    const half=l/4,m=(1+2*j)*half,tint=j?'#613447':'#355c47';
    const name=j?'Domaine SF':'The Plant Cafe Organic',id=j?'sf-domaine':'sf-plant-dogpatch';
    const [x,,z]=p(m,0,0);
    for(const s of [-1,1]){
      const mid=m+s*(half+.96)/2,w=half-.96;
      band(mid,sill+.29,0,w,.58,.15,tint);
      glass.face(j+'/'+s,p(mid-w/2,sill+.58,0),p(mid-w/2,head,0),p(mid+w/2,head,0),p(mid+w/2,sill+.58,0));
      for(const a of [mid-w/2,mid,mid+w/2])band(a,sill+1.55,0,.067,3.1,.12,ink);
    }
    band(m,(head+top)/2,0,half*2,top-head,.16,j?'#cdb295':'#e3decb');
    for(let i=0;i<18;i++)band(m-half+(i+.5)*half/9,head+.12,.49,half/9,.1,.95,i%2?tint:j?'#884863':'#739879');
    band(m,head+.04,.95,half*2,.17,.06,tint);
    b.doors.push(officePair(parent,{x,z,id,shopName:name,normal,half:.96,primary:false,mapSide:'Third Street',
      approach:3,furnish:fitNorth,width:half*2-.16},sill,true));
    signs.push({name,theme:{tint},plaque:head+.91,front:{a:x,c:z,nx:dz,nz:-dx,l:6.7}});
  }
  glass.mount();return true;
}
// https://www.blendsvillebarbershop.com/contact — 2341 Third.
function barberFront(b,k){
  const {l,base,top,parent,signs}=k,{p,band,normal,dx,dz}=frameAt(k);
  const panes=finishBatch(k,barberID),m=l/2,sill=base+.075,head=sill+3.105;
  band(m,sill-3.5,0,l,7,.15,ink);
  band(m,(head+top)/2,0,l,top-head,.24,'#9f5d49');
  for(const s of [-1,1]){
    const a=m+s*3.08,out=m+s*(5.2+l/2)/2;
    band(out,(head+sill)/2,0,l/2-5.2,3.105,.24,'#9f5d49');
    for(let j=0;j<20;j++)band(out,sill+.075+j*.15,.127,l/2-5.2,.009,.02,'#c79278');
    for(let j=0;j<8;j++)band(out-1.26+.36*j,sill+1.7,.155,.15,1.48,.095,ink);
    band(a,sill+.28,0,4.24,.56,.17,ink);
    for(const d of [-2.12,0,2.12])band(a+d,sill+1.55,0,.09,3.1,.14,ink);
    panes.face(s,p(a-2.12,sill+.56,0),p(a-2.12,head,0),p(a+2.12,head,0),p(a+2.12,sill+.56,0));
  }
  panes.mount();
  band(m,head+.71,.13,10.4,1.24,.14,ink);
  band(m,head+.12,.29,10.4,.065,.39,brass);
  const pole=m-1.18;
  for(const h of [1.24,2.6])band(pole,sill+h,.21,.34,.15,.42,ink);
  for(let j=0;j<16;j++)band(pole,sill+1.32+j*.08,.31,.206,.081,.206,[red,paper,slate,paper][j%4]);
  const [x,,z]=p(m,0,0),name='Blendsville Barbershop';
  signs.push({name,theme:{tint:ink},plaque:head+.7,front:{a:x,c:z,nx:dz,nz:-dx,l:8.5}});
  b.doors.push(officePair(parent,{x,z,id:barberID,shopName:name,normal,primary:false,mapSide:'Third Street',
    approach:3,furnish:fitNorth,width:10.4},sill,true));
  return true;
}
function northFront(b,k){
  const {l,base,top,parent,signs}=k,{p,band,normal,dx,dz}=frameAt(k),front=k.i===b.campusArt.edge;
  // The district emits all perimeter edges into one mounted parent.
  const batches=b.campusArt.glass??=new WeakMap();
  if(!batches.has(parent))batches.set(parent,finishBatch({...k,indexedPanes:true},archive));
  const panes=batches.get(parent),sill=base+.075;
  band(l/2,sill-4,0,l,8,.16,ink);
  function run(a,c,y,h,i){
    if(c<=a)return;
    const n=Math.max(1,Math.round((c-a)/5.25)),w=(c-a)/n;
    band((a+c)/2,y+.44,0,c-a,.88,.21,'#beab95');
    band((a+c)/2,y+h-.48,0,c-a,.96,.25,'#dfcdb1');
    band((a+c)/2,y+h-.08,.14,c-a,.15,.13,paper);
    for(let j=0;j<n;j++){
      const start=a+j*w,end=start+w;
      band(start+.15,y+h/2,0,.3,h,.35,'#d4c2a9');
      panes.face(k.i+'/'+i+'/'+a+'/'+j,p(start+.3,y+.88,0),p(start+.3,y+h-.96,0),p(end,y+h-.96,0),p(end,y+.88,0));
      for(let q=1;q<4;q++)band(start+.3+q*(w-.3)/4,y+2.57,.036,.05,h-1.84,.085,ink);
      for(const d of [1.97,3.09])band(start+w/2,y+d,.036,w,.052,.085,ink);
    }
  }
  for(let i=0;i<4;i++){
    const y=sill+i*rise,h=i===3?top-y:rise;
    if(!front||i){run(0,l,y,h,i);continue}
    run(0,6,y,h,i);run(10,l,y,h,i);
    for(const s of [-1,1]){
      band(8+s*1.48,y+1.55,0,1.04,3.105,.2,ink);
      band(8+s*1.85,y+3.4,1.1,.09,.095,2.2,ink);
    }
    band(8,y+3.16,.02,4,.11,.22,ink);
    band(8,y+4.21,0,4,2,.16,'#d4c2a9');
    band(8,y+3.4,2.17,4.1,.1,.09,ink);
    band(8,y+3.4,1.1,.075,.1,2.2,ink);
    panes.face('canopy',p(6,y+3.41,.1),p(10,y+3.41,.1),p(10,y+3.41,2.15),p(6,y+3.41,2.15));
    const {x,z}=b.anchor;
    signs.push({name:'2325  ·  Letterform Archive  4R',theme:{tint:ink},plaque:y+4.24,
      front:{a:x,c:z,nx:dz,nz:-dx,l:5.25}});
    b.doors.push(officePair(parent,{x,z,normal,id:archive,primary:true,shopName:b.name,furnish:fitNorth},sill,true));
  }
  if(k.i===b.rim[0].length-1){panes.mount();batches.delete(parent)}
  return true;
}

// Plan coordinates are frontage and depth in the door's own frame.
function fitNorth(parent,entry,half){
  const barber=entry.id===barberID,museum=entry.id===archive,wine=entry.id==='sf-domaine';
  const source=barber?'https://www.blendsvillebarbershop.com/contact':museum?'https://letterformarchive.org/visit/':wine?'https://domainesf.com/':'https://theplantcafe.com/dogpatch';
  const kit=miniature(),blocks=[],seats=[],menus=[],turns=[];
  const L=museum?-8:-entry.width/2,R=museum?28:-L,D=museum?61:11.8,H=museum?20.925:4.64;
  const ids=museum?['G','F2','F3','4R']:['G'];
  const plans=ids.map((id,i)=>({id,floorLabel:id,y:i*rise,building:entry.id,estimated:true,partial:true,revision:1,
    rooms:[],features:[],doors:[],glazingLines:[],footprints:[],windows:[],obstacles:[],source}));
  const boxes=[],lamps=miniature(),lights=[];
  const box=(x,y,z,w,h,d,c)=>boxes.push([-z,y,x,d,h,w,c]);
  function pendant(f,x,z,width){
    const y=f.y+(museum?3.77:3.19);
    for(const a of [-.41,.41])box(x+a*width,y+.62,z,.022,1.24,.022,ink);
    box(x,y,z,width,.105,.23,ink);
    lamps.box('#fff4d7',-z,y-.066,x,.2,.03,width-.06);
    lights.push({id:entry.id+'/light/'+lights.length,position:[-z,y-.066,x],floor:f.id,
      kind:'lamp',scope:'indoor',glass:false,lightSource:true,control:'always',color:'#fff4d7',estimated:true});
  }
  function wall(x,y,z,w,h,d,c=paper,kind='smooth'){
    if(c!==null)box(x,y+h/2,z,w,h,d,c);
    blocks.push([-z,y+h/2,x,d,h,w,kind]);
  }
  const slab=(x,y,z,w,d)=>wall(x,y-.16,z,w,.16,d,'#c7bfae','floor');
  const cyl=(x,y,z,h,r,c)=>kit.rod(c,[-z,y,x],[-z,y+h,x],r);
  function placard(x,y,z,w,h,title,c){
    if(typeof document==='undefined')return;
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=Math.round(768*h/w);
    const g=canvas.getContext('2d'),b=canvas.height;
    g.fillStyle=c;g.fillRect(0,0,768,b);g.fillStyle=paper;g.textAlign='center';
    g.font='bold '+Math.round(b*.54)+'px sans-serif';g.fillText(title,384,b*.69,711);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const mat=new T.MeshBasicMaterial({map});mat.addEventListener('dispose',()=>map.dispose());
    const sign=new T.Mesh(new T.PlaneGeometry(w,h),mat);
    sign.rotation.y=Math.PI/2;sign.position.set(-z,y,x);parent.add(sign);
  }
  function exhibit(f,x,z,title,dish){
    const id=entry.id+'/'+menus.length;
    menus.push({id,x,z,title,dish,y:f.y,prompt:t('dog.inspect','Look closer')});
    f.features.push({id,name:title,x,z,kind:'desk',to:[]});
  }
  function desk(f,x,z,w,c){
    wall(x,f.y,z,w,.92,.86,c);box(x,f.y+.962,z,w+.06,.084,.95,oak);
    f.footprints.push({kind:'fixture',points:[[x-w/2,z-.43],[x+w/2,z-.43],[x+w/2,z+.43],[x-w/2,z+.43]]});
  }
  function table(f,x,z,n){
    const y=f.y;
    wall(x,y+.69,z,n+.1,.09,1.1,oak);
    for(const s of [-1,1]){
      wall(x+s*(n/2-.22),y,z,.08,.69,.91,ink);
      for(let j=0;j<n;j++){
        const a=x+j-(n-1)/2;
        wall(a,y,z+s, .51,.46,.49,slate);
        box(a,y+.68,z+s*1.23,.51,.42,.055,ink);
        seats.push({x:-z-s,z:a,y,yaw:s*Math.PI/2,height:.46,width:.54});
        box(a,y+.8,z+s*.26,.39,.04,.33,paper);
        box(a-.1,y+.823,z+s*.26,.13,.009,.24,s===1?red:slate);
      }
    }
  }
  function shelves(f,x,z,n,style){
    wall(x,f.y,z,n,2.24,.43,ink);
    for(let j=0;j<5;j++){
      const y=f.y+.17+.41*j;
      box(x,y,z-.07,n,.048,.58,oak);
      for(let k=0;k<Math.floor(n*4);k++){
        const a=x-n/2+.15+.25*k,c=[red,brass,slate,paper,'#54725c'][(k+3*j)%5];
        if(style==='wine'){
          cyl(a,y+.025,z-.26,.232,.077,'#314739');cyl(a,y+.25,z-.26,.094,.032,ink);
          box(a,y+.145,z-.335,.11,.105,.018,c);
        }else box(a,y+.18,z-.25,.21,.24+.06*((k+j)%3),.12,c);
      }
    }
  }
  const ground=plans[0];
  ground.features.push({id:entry.id,kind:'exit',name:'Third Street',x:0,z:0,outdoors:true,publicEntry:true,to:[]});
  ground.doors.push([0,0,2*half,0]);
  for(const a of [L,R]){
    const edge=Math.sign(a)*half;
    wall((a+edge)/2,0,.045,Math.abs(a-edge),museum?rise:H,.09,null);
    ground.glazingLines.push([a,0,edge,0]);
  }
  if(!museum){
    slab(0,0,D/2,R-L,D);
    wall(0,H-.14,D/2,R-L,.14,D,paper);
    for(const x of [L,R])wall(x,0,D/2,.12,H,D,'#ddd1b8');
    wall(0,0,D,R-L,H,.14,paper);
    for(const x of [-2.23,2.23])for(const z of [3,7,10])pendant(ground,x,z,2.4);
    if(barber){
      const leather='#442f2a',steel='#abb3b1';
      ground.rooms.push({id:'wait',name:t('dog.wait','Waiting area'),x:L,z:0,w:R-L,d:3.3,kind:'room'},
        {id:'cut',name:t('dog.cut','Barber stations'),x:L,z:3.3,w:R-L,d:D-3.3,kind:'room'});
      placard(0,2.9,D-.09,5.8,.86,'BLENDSVILLE',ink);
      desk(ground,0,10.17,3.4,ink);
      exhibit(ground,0,9.6,entry.shopName,t('dog.chair','The foot pedal raises the chair. The barber can swivel it from the station toward the light.'));
      for(const s of [-1,1]){
        const bench=s*3.28;
        wall(bench,0,1.34,2.64,.48,.69,leather);
        box(bench,.77,1.06,2.64,.59,.106,leather);
        seats.push({x:-1.34,z:bench,y:0,yaw:-Math.PI/2,width:2.55,height:.48});
        for(let j=0;j<19;j++)box(s*5.126,.1+j*.182,6,.04,.175,11.6,j%3?'#a05b45':'#935642');
        for(const z of [4.15,6.7,9.25]){
          wall(s*4.7,0,z,.72,.95,1.98,ink);
          box(s*4.7,1,z,.78,.1,2.04,oak);
          box(s*5.04,1.99,z,.09,1.75,1.63,brass);
          box(s*4.98,1.99,z,.06,1.64,1.52,'#a0b3b7');
          for(const q of [-1,1]){
            box(s*4.86,2,z+.87*q,.14,1.49,.054,paper);
            cyl(s*4.64,1.05,z+.6*q,.21,.076,q<0?ink:red);
            cyl(s*4.64,1.26,z+.6*q,.067,.041,brass);
          }
          const a=s*2.99;
          cyl(a,0,z,.075,.43,steel);cyl(a,.075,z,.38,.116,ink);
          wall(a,.45,z,.67,.15,.71,leather);
          box(a-.31*s,.91,z,.15,.69,.68,leather);
          box(a-.33*s,1.32,z,.16,.17,.38,leather);
          for(const q of [-1,1])box(a,.78,z+q*.37,.62,.085,.09,steel);
          wall(a+.46*s,.16,z,.33,.056,.52,steel);
          seats.push({x:-z,z:a,y:0,yaw:s>0?0:Math.PI,width:.59,height:.6});
        }
      }
    }else{
      const title=wine?t('dog.board','Grazing boards'):t('dog.juice','Juice counter');
      ground.rooms.push({id:'front',name:entry.shopName,x:L,z:0,w:R-L,d:7.8,kind:'room'},
        {id:'rear',name:wine?t('dog.cellar','Wine racks'):t('dog.kitchen','Catering kitchen'),x:L,z:7.8,w:R-L,d:D-7.8,kind:'room'});
      desk(ground,0,7,5.8,wine?'#693646':'#456a54');
      exhibit(ground,0,6.46,title,wine?t('dog.graze','The shop pairs artisan wines with boards of cheese, fruit and crudités.'):
        t('dog.plant','This café shares a home with the bakery and catering kitchen. Seasonal dishes and juices get their first tasting here.'));
      placard(0,2.74,D-.09,5,.88,entry.shopName,wine?'#693646':'#456a54');
      for(let i=-2;i<=2;i++){
        const x=1.08*i;
        box(x,1.04,7,.9,.068,.62,wine?oak:ink);
        for(let j=0;j<6;j++){
          const a=x+(j%3-1)*.24,z=6.87+Math.floor(j/3)*.25;
          const c=[red,brass,'#789859','#d39235','#9f4838'][i+2];
          if(wine)kit.bead(j%2?paper:c,-z,1.15,a,.104,.078,.111);
          else{cyl(a,1.08,z,.24,.089,c);cyl(a,1.32,z,.034,.094,paper)}
        }
      }
      if(wine){
        for(const x of [-2.1,2.1])for(const z of [3.05,10.8])shelves(ground,x,z,3,'wine');
      }else{
        table(ground,-2.46,3,2);table(ground,2.46,3,2);
        for(const x of [-2.9,2.9]){
          wall(x,0,10.8,2.25,2.25,1,ink);
          for(let j=0;j<3;j++){
            box(x,.46+.66*j,10.28,1.98,.47,.07,'#805236');
            box(x,.64+.66*j,10.16,1.86,.044,.09,paper);
          }
        }
        desk(ground,0,9.45,3.2,slate);
      }
    }
  }
  let lift,circulation,active;
  if(museum){
    const stairs=t('third.stairs','Stairs'),elevator=t('third.lift','Elevator');
    const reading=t('dog.reading','Reading Room'),stacks=t('dog.stacks','Archive stacks'),gallery=t('dog.gallery','Gallery');
    const floorNames=[t('third.lobby','Lobby'),t('dog.print','Print workshop'),t('dog.studio','Design studio'),reading];
    const room=(f,id,name,x,z,w,d)=>f.rooms.push({id,name,x,z,w,d,kind:'room'});
    for(const [i,f] of plans.entries()){
      const y=f.y,last=i===3,h=last?H-y:rise;
      // L-shaped footprint. The turn into the rear wing stays open.
      const patch=(a,b,c,d)=>slab((a+b)/2,y,(c+d)/2,b-a,d-c);
      patch(L,R,0,9);patch(L,-3.6,9,15);patch(3,R,9,15);
      patch(0,3,11.55,15);patch(L,R,15,D);patch(-67.4,L,27,D);
      if(!i)patch(-3.6,0,9,15);
      if(i){wall(10,y,.05,36,h,.1,null);f.glazingLines.push([L,0,R,0])}
      wall(L,y,13.5,.16,h,27,paper);wall(R,y,D/2,.16,h,D,null);
      wall(-67.4,y,44,.16,h,34,null);
      wall(-37.7,y,27,59.4,h,.16,null);
      wall(-19.7,y,D,95.4,h,.16,null);
      f.glazingLines.push([R,0,R,D],[R,D,-67.4,D],[-67.4,D,-67.4,27],[-67.4,27,L,27]);
      f.doors.push([1.5,9,1.56,0]);
      const stair={kind:'stairs',name:stairs,id:archive+'/stairs',x:-1.8,z:9,to:[ids[i-1],ids[i+1]].filter(Boolean),flights:[]};
      f.features.push(stair,{kind:'lift',name:elevator,id:archive+'/lift',x:1.5,z:9,liftDir:-1,shaftClear:true,to:ids.filter(id=>id!==f.id)});
      room(f,'stairs',stairs,-3.6,9,3.6,6);
      for(const x of [-3.6,0])wall(x,y,12,.11,h,6,slate);
      wall(-1.8,y,15,3.6,h,.1,slate);
      wall(-1.8,y,11.1,.1,h,4.2,ink);
      if(!i||last)wall(last?-2.7:-.9,y,9,1.8,1.05,.1,ink);
      if(!last){
        const mid=y+rise/2;
        turns.push(mid);slab(-1.8,mid,14.1,3.6,1.8);
        stair.flights.push({to:ids[i+1],runs:[[-2.7,9,-2.7,13.2,1.8,rise/2],[-.9,13.2,-.9,9,1.8,rise/2]]});
        for(const x of [-3.46,-.14])kit.rod(brass,[-9,y+.93+(x<-1?0:rise),x],[-13.2,mid+.93,x],.046);
      }
      placard(1.5,y+3.13,8.88,3.65,.59,last?'4R   Letterform Archive':i?f.id+'   '+floorNames[i]:'4R   ↑   Letterform Archive',ink);
      // Repeated structural bays, open sightlines down the service aisle.
      for(const z of [6,18,30,42,54]){
        const a=z>27?-67.4:L;
        box((a+R)/2,y+h-.22,z,R-a,.43,.36,paper);
        for(let x=24;x>a+2;x-=12){
          if(x===0&&(z===6||z===30))continue;
          wall(x,y,z,.44,h,.44,paper);
          box(x,y+h-.55,z,1.14,.35,1.14,paper);
        }
      }
      for(const x of [-19,-6,6,18])for(const z of [4,12,22,33,45,55]){
        if(x===-19&&z<27)continue;
        pendant(f,x,z,3.6);
      }
      room(f,'front',last?gallery:floorNames[i],L,0,36,26.95);
      room(f,'work',last?reading:floorNames[i],-27,27,55,34);
      room(f,'rear',last?stacks:t('third.storage','Storage'),-67.4,27,40.4,34);
      for(const x of [-61,-52,-43,-34]){
        for(const z of [33,41,49,57]){
          wall(x,y,z,6.3,2.52,1.2,slate);
          for(let j=0;j<4;j++){
            box(x,y+.47+.59*j,z,6.35,.055,1.35,oak);
            for(const s of [-2,0,2])box(x+s,y+.74+.59*j,z,1.92,.45,1.25,j%2?paper:'#bcae93');
          }
        }
      }
      for(const x of [6.8,17.5])for(const z of [12,21]){
        if(last)table(f,x,z,3);
        else{
          desk(f,x,z,5.1,i===1?red:ink);
          for(const a of [-1.6,0,1.6]){
            if(i===1){
              box(x+a,y+1.39,z,.94,.78,.57,ink);
              cyl(x+a,y+1.78,z,.3,.24,slate);
              box(x+a,y+1.25,z-.32,.64,.17,.24,paper);
            }else{
              box(x+a,y+1.25,z,.08,.5,.1,ink);
              box(x+a,y+1.55,z,.98,.63,.1,slate);
              box(x+a,y+1.55,z-.06,.91,.57,.03,'#bcd7d5');
            }
          }
        }
      }
      for(const x of [-18,-7,6,17])for(const z of [35,46,56]){
        if(last&&z===35)table(f,x,z,3);
        else if(last)shelves(f,x,z,5,'books');
        else if(i===2){
          desk(f,x,z,4.6,slate);
          for(let j=0;j<4;j++)box(x-1.2+.8*j,y+1.02,z,.69,.024,.55,[red,brass,paper,slate][j]);
        }
        else wall(x,y,z,4,1.18,2.5,i===1?slate:oak);
      }
      if(last){
        desk(f,-4.8,5,4,red);
        exhibit(f,-4.8,4.48,reading,t('dog.pencil','Use a pencil in the galleries. Look closely at how a letter changes when it moves from a page to a street sign.'));
        // Original typographic studies, not reproductions of exhibits.
        const labels=['Aa','Rr','&','Gg','Tt','Qq'];
        for(const [j,letter] of labels.entries()){
          const x=6+j*3.44;
          wall(x,y,7,2.83,3.27,.18,paper);
          placard(x,y+1.75,6.885,2.4,2.56,letter,[red,ink,slate][j%3]);
        }
        for(const z of [32,39,46,53])shelves(f,-25,z,3.6,'books');
        const muni=t('dog.muni','Muni Around the City');
        wall(0,y,29,12,3.63,.2,paper);
        placard(0,y+2.96,28.87,9,.85,muni,ink);
        for(let j=0;j<6;j++){
          const x=-4.5+j*1.8;
          box(x,y+1.62,28.85,1.5,1.46,.08,[red,slate,brass][j%3]);
          for(let n=0;n<5;n++)box(x,y+1.26+n*.17,28.79,1.1-.12*((n+j)%4),.056,.05,paper);
        }
        exhibit(f,0,28.2,muni,t('dog.transit','Compare the colors, lettering and spacing on a transit pass with the signs on Third Street. Which details can you read from across the road?'));
      }else if(!i){
        desk(f,-4.7,4.5,4.3,ink);
        exhibit(f,-4.7,3.98,'2325 Third',t('dog.visit','For Letterform Archive, take the elevator to 4R. The gallery is beside the landing, with the Reading Room beyond.'));
      }
    }
    circulation=buildCirculation(plans,{slab:(x,y,z,w,d)=>box(x,y-.08,z,w,.16,d,slate),wall});
    const shaft=new T.Group();shaft.rotation.y=-Math.PI/2;parent.add(shaft);
    lift=installLifts({T,root:shaft,base:0,plans,wall,box,zone(){},liftBanks:[{
      id:archive+'/lift',name:elevator,xs:[1.5],z:9,dir:-1,levels:ids}]});
  }
  kit.mesh(parent).userData.detailTier=1;
  const fixtures=lamps.mesh(parent);
  fixtures.material.emissive.set('#fff4d7');fixtures.material.emissiveIntensity=.72;
  Object.assign(fixtures.userData,{components:lights,lightSource:true,detailTier:1});
  const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),boxes.length);
  const transform=new T.Matrix4(),color=new T.Color();
  boxes.forEach(([x,y,z,w,h,d,c],index)=>{
    batch.setMatrixAt(index,transform.makeScale(w,h,d).setPosition(x,y,z));
    batch.setColorAt(index,color.set(c));
  });
  boxes.length=0;batch.receiveShadow=true;batch.userData.detailTier=1;parent.add(batch);
  const closest=y=>plans.reduce((a,b)=>Math.abs(y-b.y)<Math.abs(y-a.y)?b:a);
  return {blocks,seats,menus,lift,officeLevels:Object.fromEntries(plans.map(f=>[f.id,f.y])),
    visit(base,floor,contact){
      const bind=lift?.prepareBind((x,z)=>contact(-z,1.28,x,.12,2.56,1.57),base);
      function mapAt(u,v,h=base){
        const f=lift?.ridingFrom(v,-u)??closest(h-base);
        const room=f.rooms.find(q=>v>=q.x&&v<=q.x+q.w&&-u>=q.z&&-u<=q.z+q.d)?.name??entry.shopName;
        return {name:entry.shopName,plans,id:f.id,x:v,z:-u,room,outline:true,circulation,liftStops:lift?.stops};
      }
      return {dimensions:{depth:D,half:museum?67.4:R,ceiling:H},totalHeight:H,seats,
        contains:(u,v)=>u>=-D&&v<=R&&v>=(museum&&u<=-27?-67.4:L),sillDistance:Math.abs,
        mapAt,roomName:(u,v,h)=>entry.shopName+' · '+mapAt(u,v,h).room,
        floorAt(u,v,h=base){
          if(!museum)return floor;
          const y=h-base,z=-u,car=lift.surface(v,z,undefined,y);
          if(car!=null)return floor+car;
          if(v>=-3.6&&v<=0&&z>=13.2&&z<=15){
            const turn=turns.find(q=>Math.abs(q-y)<1.5);
            if(turn!=null)return floor+turn;
          }
          return floor+(circulation.surface(v,z,y)??plans[Math.min(3,Math.max(0,Math.floor((y+.18)/rise)))].y);
        },
        track(u,v,h,inside){
          if(!lift)return;
          if(active!==bind){bind();active=bind}
          lift.tick(v,-u,h-base,inside);
        }};
    }};
}
