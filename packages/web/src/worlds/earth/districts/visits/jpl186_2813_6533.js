// Building 186. OpenFreeMap / OpenStreetMap contributors, 14/2813/6533.
import {handmade} from '../handmade.js';
import {bindVisitSlab} from '../terrain.js';
import {t} from '../../../../i18n.js';

export function apply(data,frame,key,i,j){
  if(i!==2813||j!==6533)return;
  const u=frame.span/4096,X=(i+2918.5/4096-frame.ox)*frame.span,Z=(j+3922/4096-frame.oz)*frame.span;
  const outline=[[2918,3883],[3010,3883],[3010,3960],[2967,3960],[2967,3997],[2926,3997],[2926,3961],[2919,3961]];
  for(const cell of data.cells.values())for(const b of cell.houses){
    const r=b.rim?.[0];
    if(r?.length!==8||b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.tiered||b.residence)continue;
    const first=r.findIndex(([x,z])=>Math.hypot(x-X+.5*u,z-Z+39*u)<.12);
    if(first<0||!outline.every(([a,c],n)=>{
      const [x,z]=r[(first+n)%8];
      return Math.hypot(x-X-(a-2918.5)*u,z-Z-(c-3922)*u)<.12;
    }))continue;
    install(b,(first+7)%8,X,Z,u);
    return;
  }
}

function install(b,edge,X,Z,u){
  const id='jpl186',name='JPL · von Kármán Visitor Center',H=5.8;
  const door={id:id+'-west',x:X,z:Z,length:3.2,normal:-Math.PI/2,primary:true,glazedEntry:true,thresholdDepth:.35};
  const rooms=[
    {id:'gallery',name:t('jpl.gallery','Space exploration gallery'),kind:'gallery',x:0,z:-39*u,w:91.5*u,d:77*u},
    {id:'hall',name:t('jpl.hall','von Kármán Auditorium'),kind:'hall',x:7.5*u,z:38*u,w:41*u,d:37*u}
  ];
  const bands=rooms.map(q=>[q.x,q.x+q.w,q.z,q.z+q.d]);
  const inside=(x,z)=>bands.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d);
  const footprints=[],obstacles=[],pieces=[];
  const plans=[{building:id,id:'1',floorLabel:'1',revision:1,y:0,partial:true,estimated:true,
    rooms,footprints,doors:[[0,0,0,3.2],[28*u,38*u,4,0]],links:[],windows:[],furniture:[],
    features:[{id:door.id,kind:'exit',name:t('jpl.door','Main entrance'),x:0,z:0,publicEntry:true,outdoors:true,to:[]}]}];
  function piece(x,y,z,w,h,d,color,solid=false){
    pieces.push({x,y,z,w,h,d,color,solid});
    if(!solid||y-h/2>2)return;
    obstacles.push([x,y-h/2,z,w,h,d]);
    footprints.push({kind:h>3?'partition':'furniture',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,c])=>[x+a*w/2,z+c*d/2])});
  }
  const navy='#183049',sand='#e4cfac',gold='#d79951',white='#f1ede2',iron='#343e49';
  const mid=28*u,seam=38*u;
  for(const s of [-1,1]){
    const width=20.5*u-2;
    piece(mid+s*(2+width/2),H/2,seam,width,H,.2,navy,true);
    piece(.12,1.6,s*1.69,.26,3.2,.18,iron,true);
    for(let row=0;row<6;row++)for(let seat=0;seat<7;seat++){
      const x=mid+s*(1.6+seat*.99),z=seam+3+row*1.5;
      piece(x,.25,z,.85,.5,.65,'#315475',true);
      piece(x,.71,z-.31,.85,.75,.13,navy,true);
    }
  }
  piece(mid,.23,73*u,16,.46,3.5,iron,true);
  piece(mid,3.1,74*u,11,4.2,.14,white,true);
  piece(-1.55,3.54,0,4,.25,9,navy,true);
  piece(-3.56,3.51,0,.04,.18,9,gold);
  piece(0,(H+3.2)/2,0,.24,H-3.2,3.3,navy,true);
  // Six-wheel rover display on an ochre plinth with a camera mast and solar wings.
  piece(12,.24,0,5,.48,5,'#bb643d',true);
  piece(12,1.33,0,2.45,.74,1.54,white);
  piece(11.12,2,0,.12,1.55,.12,iron);
  piece(11.12,2.77,0,.39,.36,.95,white);
  for(const s of [-1,1]){
    piece(10.91,2.76,s*.22,.07,.21,.21,navy);
    piece(12,1.07,s*.95,2.9,.12,.15,iron);
    for(let k=-3;k<=3;k++)piece(12+k*.35,1.75,s*1.38,.32,.07,1.16,'#244778');
  }
  // Planet models are spaced for viewing, with a central aisle to the auditorium.
  for(let k=0;k<8;k++){
    const x=6+k*4.5;
    piece(x,.52,-10,2,1.04,2,navy,true);
    piece(x,1.06,-10,2,.04,2,gold);
  }
  let floor,ground,origin,last=0,open=0;
  const leaves=[-1,1].map(s=>({s,z:s*.8}));
  function tickEntry(a,c){
    const now=performance.now(),step=Math.min(.1,(now-last)/1000)*2.3;
    last=now;
    const near=Math.abs(a-X)<4&&Math.abs(c-Z)<3.5;
    open=Math.max(0,Math.min(1,open+(near?step:-step)));
    for(const l of leaves){
      l.z=l.s*(.8+open*1.64);
      if(l.mesh)l.mesh.position.z=l.z;
      if(l.hit)l.hit.z=origin.z+Z+l.z;
    }
  }
  function interior(h,{ground:g,offset,solid,store}){
    ground=g;floor=g(X,Z)+.06;
    if(!store)return;
    origin=offset;
    const put=(x,y,z,w,h,d,type='wall')=>store.add(solid(X+x+offset.x,Z+z+offset.z,w/2,d/2,0,
      offset.y+floor+y-h/2,offset.y+floor+y+h/2,type,{noGrip:true}));
    for(const p of pieces)if(p.solid)put(p.x,p.y,p.z,p.w,p.h,p.d);
    for(const [a,b,c,d] of bands){
      put((a+b)/2,-.11,(c+d)/2,b-a,.22,d-c,'smooth');
      put((a+b)/2,H+.1,(c+d)/2,b-a,.2,d-c);
    }
    for(const l of leaves)l.hit=put(-.11,1.6,l.z,.09,3.2,1.6,'smooth');
  }
  const ends=[b.rim[0][edge],[X+u*1.6/78,Z+1.6],[X-u*1.6/78,Z-1.6],b.rim[0][(edge+1)%8]];
  function drawElevation(h,{i,parent,T,quad,box,top}){
    if(i!==edge||floor==null)return false;
    for(const n of [0,1,2]){
      const [a,c]=ends[n],[d,e]=ends[n+1],low=n===1?floor+3.2:floor-5;
      quad([a,top,c],[d,top,e],[d,low,e],[a,low,c],sand);
    }
    b.doors.push({...door,y:floor});
    const root=new T.Group();root.position.set(X,floor,Z);parent.add(root);
    const release=bindVisitSlab(ground,parent,[X,Z,1,0],bands.map(([a,b,c,d])=>[a,b,-d,-c]));
    for(const [a,b,c,d] of bands){
      box(X+(a+b)/2,floor-.11,Z+(c+d)/2,b-a,.22,d-c,0,c<0?'#cdcac3':'#796450');
      box(X+(a+b)/2,floor+H+.1,Z+(c+d)/2,b-a,.2,d-c,0,white);
    }
    for(const p of pieces)box(X+p.x,floor+p.y,Z+p.z,p.w,p.h,p.d,0,p.color);
    function mesh(group,geo,color,x,y,z,glass=false){
      const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,transparent:glass,opacity:glass?.32:1,depthWrite:!glass}));
      m.position.set(x,y,z);m.userData.glass=glass;m.userData.lightSource=false;group.add(m);return m;
    }
    for(const l of leaves){
      const group=l.mesh=new T.Group();group.position.set(-.11,0,l.z);root.add(group);
      mesh(group,new T.BoxGeometry(.04,3.2,1.6),'#77bad3',0,1.6,0,true);
      for(const s of [-1,1])mesh(group,new T.BoxGeometry(.08,3.2,.06),iron,0,1.6,s*.77);
      mesh(group,new T.BoxGeometry(.09,.12,1.6),gold,0,1.1,0);
    }
    for(const s of [-1,1])for(const dx of [-1.32,0,1.32]){
      mesh(root,new T.CylinderGeometry(.44,.44,.38,24),iron,12+dx,.92,s*1.14).rotation.x=Math.PI/2;
    }
    ['#a7a098','#ebb76f','#428ac3','#c96138','#d7996b','#ebce97','#7bd4db','#405fb6'].forEach((color,k)=>{
      const radius=[.21,.37,.39,.28,.97,.78,.61,.58][k];
      const orb=mesh(root,new T.SphereGeometry(radius,32,20),color,6+k*4.5,1.08+radius,-10);
      if(k===5)mesh(orb,new T.TorusGeometry(1.09,.08,8,48),sand,0,0,0).rotation.x=1.2;
      if(!k)orb.geometry.addEventListener('dispose',()=>release?.());
    });
    return true;
  }
  const art={id,door,entryId:door.id,approach:7.6,pitch:-.09,interior,drawElevation,tickEntry,
    streetEdges:new Set([edge]),wall(){},roof(){return null},
    splitContact(i,wall){
      if(i!==edge)return false;
      wall(...ends[0],...ends[1]);wall(...ends[2],...ends[3]);return true;
    },
    blockedAt(a,c){
      const x=a-X,z=c-Z;
      return leaves.some(l=>Math.abs(x+.11)<.36&&Math.abs(z-l.z)<1.1)||
        obstacles.some(([px,,pz,w,,d])=>Math.abs(x-px)<w/2+.3&&Math.abs(z-pz)<d/2+.3);
    },
    walkAt(a,c){if(inside(a-X,c-Z))return floor},
    mapAt(a,c,h){
      const x=a-X,z=c-Z;
      if(floor==null||!inside(x,z)||Math.abs(h+ground(X,Z)-floor)>1.4)return;
      return {id:'1',name,room:rooms[z>=seam?1:0].name,x,z,plans,planAngle:0,obstacles,outline:true};
    }};
  Object.assign(b,handmade,{name,anchor:door,campusArt:art,height:H+.45,levels:1,shape:'flat',pitched:false,
    unknown:false,colour:sand,tile:iron});
}
