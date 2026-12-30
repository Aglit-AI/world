import {industrialNorth} from './dogpatchNorth.js';
import * as T from 'three';
import {box as contact} from '../mechanics/climb/solids.js';
import {thirdStops} from './muniStops.js';
import {officePair} from './officeLobby.js';
import {finishBatch} from './sfOfficePanes.js';
import {surface} from '../worlds/earth/regions/us/berkeley/campusMasonry.js';
// 1395 22nd St, one complex. © OpenStreetMap contributors ODbL, way
// 1034697188, entrance 9531523644 and stand nodes 14135813039/14135848380.
// Min Design, Bruce Damonte views 02/03: https://mindesignco.com/project/22nd-street-building/
// https://www.fletcher.studio/the-landing (stair and hillside planting)
// https://www.realtor.com/rentals/details/1395-22nd-St_San-Francisco_CA_94107_M91913-70036
// Esri World Imagery used for visual context only. Preserve the map perimeter.
// Internal steps in massing, heights, offsets, foliage and rear bays estimated.
const white='#e5e7e6',steel='#515965',dark='#252e36',wood='#ad642e',yellow='#e7b958';
const lights=['#527080','#39586b','#749498','#47697c'];
export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6333)return;
  // Informational signs on the sidewalk side of Third, off the tracks.
  for(const [i,lat,lon] of [[1,37.768182,-122.3890658],[2,37.7642384,-122.3886908],[3,37.7603846,-122.3884068]]){
    const [x,z]=frame.position(lat,lon);
    data.cells.get(key(x,z))?.sites.push({kind:'monument',x:x-1.05,z:z+(i===1?.65:0),i,draw:thirdMarker});
  }
  bakehouse(data,frame);
  industrialNorth(data,frame);
  dogpatch(data,frame,key);
  const [a,c]=frame.position(37.7575,-122.3948);
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.campusArt||h.model||h.authored||h.lift||h.part||h.profile||h.tiered||
        h.rim?.length!==1||h.size<6800||h.size>11500||Math.hypot(h.x-a,h.z-c)>155)continue;
    const r=h.rim[0];
    const corner=(x,z)=>r.findIndex(([u,v])=>Math.hypot(u-a-x,v-c-z)<1.05);
    const start=corner(-19.6,-11.9);
    if(start<0||corner(143.2,153.4)<0||corner(-64,6.1)<0||corner(81.9,130.3)<0)continue;
    const ring=r.slice(start).concat(r.slice(0,start));
    const idx=(x,z)=>ring.findIndex(([u,v])=>Math.hypot(u-a-x,v-c-z)<1.05);
    const cuts=[idx(-4.5,-11.9),idx(2.6,-1.9),idx(-1.7,9.9),idx(81.9,130.3),
      idx(77.6,158.6),idx(57.3,131.2),idx(-41.4,-10)];
    if(cuts.some((v,k)=>v<0||k&&v<=cuts[k-1])||cuts[1]!==cuts[0]+1||
      cuts[2]!==cuts[1]+2||cuts[3]!==cuts[2]+1)continue;
    matches.push({h,cell,ring,cuts});
  }
  if(matches.length!==1)return;
  const {h,cell,ring:r,cuts:[front,screen,neck,far,bend,foot,back]}=matches[0];
  const name='The Landing',p=(x,z)=>[a+x,c+z],anchor={x:a+.3,z:c-5.1};
  const shoulder=p(-13.6,18.2),tail=p(70,138.5),hinge=p(-29,-4);
  const area=q=>Math.abs(q.reduce((s,[x,z],k)=>{
    const [u,v]=q[(k+1)%q.length];return s+(x-a)*(v-c)-(z-c)*(u-a);
  },0))/2;
  // Use the street datum for the apartments, the downhill street for the
  // lower Pennsylvania wing. Shared cut vertices keep the roof decks closed.
  function volume(kind,q,height,levels,colour,tile,datum=anchor){
    const x=q.reduce((s,t)=>s+t[0],0)/q.length,z=q.reduce((s,t)=>s+t[1],0)/q.length;
    const target=data.cells.get(key(x,z))||cell;
    const spec={x,z,anchor:datum,size:area(q),rim:[q],levels,height,colour,tile,
      tiered:true,unknown:false,pitched:false,shape:'flat',campusArt:{wall,kind}};
    if(kind==='lobby'){
      if(target!==cell){cell.houses.splice(cell.houses.indexOf(h),1);target.houses.push(h)}
      Object.assign(h,spec,{name,fittings:null});
      Object.assign(h.campusArt,{...landingEntry(q,front,anchor),front,screen,entryId:'sf-landing-1395',approach:18,pitch:-.23});
    }else target.houses.push({...spec,part:'band'});
  }
  volume('lobby',[...r.slice(0,neck+1),shoulder,hinge],15.4,4,white,'#c6c9c6');
  volume('east',[r[neck],r[far],tail,shoulder],17.9,5,steel,'#cdceca');
  volume('pdr',[...r.slice(far,bend+1),tail],12,3,'#8b8d8a','#80916c',{x:a+142,z:c+141});
  volume('court',[r[bend],r[foot],r[back],...r.slice(back+1),r[0],hinge,shoulder,tail],
    4.4,1,'#787b78','#938d81');
  volume('west',r.slice(foot,back+1),26.4,8,'#ced3d6','#d1d3d2');
  const owner=data.cells.get(key(a,c))||cell;
  owner.sites.push({kind:'monument',x:a,z:c,draw:approach,
    ring:[[-8,-16],[1,-16],[13,-6],[10,2],[3,-2],[-5,-11]].map(([x,z])=>p(x,z))});
  if(!data.names.some(([n,x,z])=>n===name&&Math.hypot(x-a,z-c)<180))
    data.names.push([name,anchor.x,anchor.z,true,'building',undefined,[r]]);
}

// https://www.openstreetmap.org/node/9531523644 (2022, high: main entrance)
// https://www.openstreetmap.org/way/1034697188 (2026 inspection, high: frontage)
// https://mindesignco.com/project/22nd-street-building/ Damonte 03 (2024 upload,
// medium: glazed pair, transom and screen). https://www.fletcher.studio/the-landing
// (2020 site plan upload, medium: hillside circulation). No surveyed section:
// clear size, opening motion, finishes and shallow public vestibule are estimates.
function landingEntry(ring,i,anchor){
  const [x,z]=ring[i],[u,v]=ring[i+1],l=Math.hypot(u-x,v-z);
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx);
  const s=(anchor.x-x)*dx+(anchor.z-z)*dz,half=.96,height=2.82,depth=3.2;
  const at=(t,d=0)=>[x+t*dx-d*dz,z+t*dz+d*dx];
  [anchor.x,anchor.z]=at(s);
  const left=s-half,right=s+half;
  return {
    splitContact(n,contact){
      if(n!==i)return false;
      contact(x,z,...at(left));
      contact(...at(right),u,v);
      return true;
    },
    interior(b,{store,offset,solid}){
      if(!store||!offset)return;
      const y=offset.y+b.base;
      function add(t,d,w,h,bottom,top,kind='wall'){
        const [a,c]=at(t,d);
        store.add(solid(offset.x+a,offset.z+c,w/2,h/2,yaw,y+bottom,y+top,kind));
      }
      add(s,0,2*half,.24,height,b.height);
      add(l/2,depth/2,l,depth,-.18,0,'floor');
      add(l/2,depth,l,.16,-.18,4.26);
      for(const t of [0,l])add(t,depth/2,.16,depth,-.18,4.26);
    },
    drawElevation(b,ctx){
      if(ctx.i!==i)return false;
      const {box,base,top,T,parent,night}=ctx;
      function bar(t,y,d,w,h,thick,color){
        const [a,c]=at(t,d);
        box(a,base+y,c,w,h,thick,yaw,color);
      }
      // Only the upper floors and foundation have continuous backing.
      bar(l/2,-4.59,.09,l,8.82,.18,steel);
      bar(l/2,(top-base+4.26)/2,.09,l,top-base-4.26,.18,white);
      bar(l/2,2.13,depth,l,4.26,.16,'#978575');
      bar(l/2,4.2,depth/2,l,.12,depth,'#ddd8cc');
      for(const t of [0,l])bar(t,2.13,depth/2,.16,4.26,depth,steel);
      for(const [a,c] of [[0,left],[right,l]]){
        bar((a+c)/2,-.25,0,c-a,.58,.16,steel);
        const n=Math.max(1,Math.round((c-a)/1.72));
        for(let k=0;k<n;k++)bar(a+(c-a)*(a===right?k+1:k)/n,2.13,0,.078,4.26,.15,steel);
      }
      bar(l/2,height+.05,0,l,.10,.15,steel);
      for(const side of [-1,1])bar(s+side*(half+.045),2.13,0,.09,4.26,.17,'#adb1ae');
      const room=new T.Group();
      room.position.set(x,base,z);
      room.rotation.y=yaw;
      parent.add(room);
      const glass=new T.MeshStandardMaterial({color:0x86a8ae,transparent:true,opacity:.26,
        roughness:.22,depthWrite:false,side:T.DoubleSide});
      function pane(node,t,y,d,w,h){
        const mesh=new T.Mesh(new T.PlaneGeometry(w,h),glass);
        mesh.position.set(t,y,d);
        node.add(mesh);
        return mesh;
      }
      pane(room,left/2,1.43,0,left,2.78);
      pane(room,(right+l)/2,1.43,0,l-right,2.78);
      pane(room,l/2,3.59,0,l,1.34);
      // Matte aggregate lives in the tread material, never in a second surface.
      const grain=new Uint8Array(64*64*4);
      for(let k=0;k<grain.length;k+=4){
        const tone=224+((Math.imul(k>>2,2654435761)>>>24)%26);
        grain.set([tone,tone,tone,255],k);
      }
      const finish=new T.DataTexture(grain,64,64);
      finish.wrapS=finish.wrapT=T.RepeatWrapping;
      finish.repeat.set(l,depth);
      finish.generateMipmaps=true;
      finish.minFilter=T.LinearMipmapLinearFilter;
      finish.needsUpdate=true;
      const floor=new T.Mesh(new T.BoxGeometry(l,.18,depth),
        new T.MeshStandardMaterial({map:finish,color:0xb6afa3,roughness:.94}));
      floor.position.set(l/2,-.09,depth/2);
      room.add(floor);
      const metal=new T.MeshStandardMaterial({color:0xb8bdbb,roughness:.45});
      const eyes=new T.Vector3();
      for(const side of [-1,1]){
        const leaf=new T.Group();
        leaf.position.set(s+side*half,0,.12);
        room.add(leaf);
        pane(leaf,-side*half/2,height/2,0,half-.10,height-.16);
        function rail(t,y,w,h,d=.06){
          const piece=new T.Mesh(new T.BoxGeometry(w,h,d),metal);
          piece.position.set(-side*t,y,0);
          leaf.add(piece);
        }
        for(const t of [.025,half-.025])rail(t,height/2,.05,height);
        for(const y of [.04,height-.04])rail(half/2,y,half-.10,.08);
        rail(half-.13,1.16,.036,.58,.17);
        // Both leaves fold inward. Derive travel from the camera on either side.
        leaf.children[1].onBeforeRender=(renderer,scene,camera)=>{
          if(!camera.isPerspectiveCamera)return;
          room.worldToLocal(camera.getWorldPosition(eyes));
          const distance=Math.hypot(eyes.x-s,eyes.z);
          leaf.rotation.y=side*Math.PI/2*(1-T.MathUtils.smoothstep(distance,1.65,3.1));
          leaf.updateMatrixWorld(true);
        };
      }
      if(night){
        const light=new T.PointLight(0xffe2bb,7,5);
        light.position.set(s,3.65,1.55);
        room.add(light);
      }
      wall(b,{...ctx,wall:top});
      return true;
    }
  };
}

function wall(b,{i,x,z,u,v,l,base,wall:cap,box,quad,signs}){
  const {kind,front,screen}=b.campusArt;
  if(l<1.5||kind==='court')return;
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx);
  const at=(s,y,d)=>[x+s*dx+d*dz,base+y,z+s*dz-d*dx];
  const bar=(s,y,d,w,h,t,color)=>box(...at(s,y,d),w,h,t,yaw,color);
  function sheet(a,c,y,h,d,color){
    quad(at(a,y+h,d),at(c,y+h,d),at(c,y,d),at(a,y,d),color);
  }
  function pane(a,c,y,h,tone,split){
    sheet(a,c,y,h,.089,dark);
    sheet(a+.072,c-.072,y+.075,h-.15,.105,tone);
    if(split)sheet(c-.46,c-.4,y,h,.124,dark);
  }
  const H=cap-base;
  if(kind==='lobby'&&(i===front||i===screen)){
    const entry=i===front;
    if(entry){
      const {x:a,z:c}=b.anchor;
      b.doors.push({x:a,z:c,normal:Math.atan2(dz,-dx),length:1.92,primary:true});
      signs.push({name:'1395',engraved:true,theme:{tint:dark},plaque:base+3.56,
        letterHeight:.28,projection:.18,front:{a,c,nx:dz,nz:-dx,l:1.78}});
    }else{
      sheet(.03,l-.03,-.32,4.68,.035,dark);
      for(let j=0;j<31;j++)sheet(.06+j*(l-.12)/31,.12+j*(l-.12)/31,0,4.22,.066,steel);
      for(let j=1;j<4;j++)bar(j*l/4,2.12,.083,.092,4.25,.12,'#727881');
    }
    // Folded white ribbons. The upper return projects over the screen.
    const panel=(a,c,y,t)=>pane(a*l,c*l,y,2.01,t,true);
    sheet(.01,l-.01,5.54,2.02,.035,steel);
    if(entry){
      panel(.015,.254,5.55,lights[1]);panel(.298,.454,5.55,lights[0]);
      panel(.595,.751,5.55,lights[0]);panel(.842,.99,5.55,lights[2]);
    }else{
      sheet(.09,l-.09,5.54,2.01,.065,wood);
      panel(.28,.86,5.55,lights[1]);
    }
    const bottom=entry?8.74:8.38,top=entry?10.24:10.87;
    quad(at(0,top,.045),at(l,top+.71,.045),at(l,bottom-.36,.045),at(0,bottom,.045),steel);
    if(entry){
      panel(.06,.35,8.57,lights[1]);panel(.55,.63,8.52,lights[0]);
      sheet(.72*l,.85*l,8.4,2.33,.07,wood);
      panel(.855,.994,8.34,lights[0]);
    }else{
      bar(l/2,9.89,.27,l,4.12,.54,white);
      for(const t of [.24,.74]){
        bar(t*l,9.53,.61,l*.42,2.27,.22,dark);
        sheet((t-.19)*l,(t+.19)*l,8.51,2.04,.73,lights[0]);
      }
    }
    if(entry){
      sheet(.02,l-.02,12.04,1.94,.035,steel);
      panel(.01,.24,12,lights[2]);sheet(l*.31,l*.43,12.05,1.92,.065,wood);
      panel(.59,.71,12,lights[1]);panel(.79,.954,12,lights[0]);
    }
    return;
  }
  if(l<3.6)return;
  // Suppress internal party faces. Use single faces for the long runs.
  if((kind==='lobby'&&i>screen+1)||(kind==='pdr'&&i>=b.rim[0].length-2))return;
  const west=kind==='west',east=kind==='east',industrial=kind==='pdr';
  const floors=b.levels,step=H/floors;
  const n=Math.max(1,Math.round(l/(industrial?5.8:west?4.05:4.6))),w=(l-.48)/n;
  bar(l/2,H-.12,.026,l,.24,.22,white);
  for(let row=0;row<floors;row++){
    const y=row*step;
    if((east&&i===2||west&&i===b.rim[0].length-1)&&row===0)continue;
    if(!west&&!industrial)sheet(.05,l-.05,y+.74,1.97,.018,steel);
    for(let j=0;j<n;j++){
      const m=.24+(j+.5)*w;
      if(industrial){
        if(!row)continue;
        sheet(m-w*.43,m+w*.43,y+1.05,1.72,.065,'#4a5a62');
        sheet(m-.045,m+.045,y+1.05,1.72,.082,'#9aa19f');
        continue;
      }
      const tone=lights[(j*3+row+i)%4];
      if(west){
        const narrow=(j+Math.floor(row/3))%4!==1;
        const span=narrow?.76:Math.min(2.25,w-.65);
        sheet(m-span/2,m+span/2,y+.85,1.84,.05,tone);
        if(narrow&&w>3.4&&j%3===0)sheet(m-1.57,m-.97,y+.85,1.84,.05,lights[1]);
        if(!narrow)sheet(m-span/2,m+span/2,y+.85,.08,.09,white);
      }else{
        const accent=east&&j%5===1;
        const left=m-.43*w;
        if(accent)sheet(left,left+w*.28,y+.74,1.97,.063,yellow);
        pane(left+(accent?w*.28:0),m+w*.37,y+.74,1.97,tone,true);
        if(east&&l>35&&j%6===3&&row>0){
          bar(m,y+.22,.51,3.16,.16,1.05,white);
          bar(m,y+1.15,.98,3.15,.072,.08,dark);
          for(const side of [-1,1])bar(m+1.5*side,y+.71,.98,.064,.93,.07,dark);
        }
      }
    }
  }
}

function approach({x,z},ground,{box,quad,tri}){
  const p=(a,c,y=0)=>[x+a,ground(x+a,z+c)+y,z+c];
  const steel='#657179';
  // Each mapped six-bike group has three hoops. Keep the approach open.
  for(const [a,c,ax,az] of [[-6.7,-15.8,1.05,0],[10.5,-4.1,.79,.82]]){
    for(const j of [-1,0,1]){
      const [u,y,v]=p(a+j*ax,c+j*az);
      const point=(k,r)=>[u+r*Math.cos(k)*.95,y+.45+r*Math.sin(k),v-r*Math.cos(k)*.31];
      for(let n=0;n<14;n++){
        const k=n*Math.PI/7,t=(n+1)*Math.PI/7;
        quad(point(k,.41),point(k,.46),point(t,.46),point(t,.41),steel);
      }
    }
  }
  for(const [a,c,w] of [[4.75,-3.35,1.3],[5.97,-1.72,1.3],[-1.8,-10.4,2.7]]){
    const [u,y,v]=p(a,c);
    box(u,y+.16,v,w,.49,.62,-.96,'#97775e');
    box(u,y+.413,v,w-.08,.035,.55,-.96,'#463f32');
    for(let j=0;j<Math.round(3*w);j++){
      const t=(j+.5)/Math.round(3*w)-.5;
      const X=u+t*w*.57,Z=v+t*w*.82;
      for(let k=0;k<6;k++){
        const q=k*Math.PI/3;
        tri([X-.084,y+.43,Z-.055],[X+.084,y+.43,Z+.055],
          [X+.29*Math.cos(q),y+.83+.12*Math.sin(j+k),Z+.29*Math.sin(q)],k%2?'#787e43':'#536743');
      }
    }
  }
  // Mapped public stair flights 1384297918/13/15/20/22/23/14.
  // https://www.openstreetmap.org/way/1384297918 (2026, high: 8 steps,
  // uphill and handrail). Width and concrete skirts estimated. Retain terrain grade.
  for(const [a,c,b,d,count] of [[-7.9,-13.3,-10.5,-13,8],[-12.8,-12.9,-15.8,-12.7,9],
    [-17.6,-12.7,-20.6,-12.6,9],[-30.2,-12.5,-33.9,-12.4,11],
    [-40.6,-11.4,-47.8,-8.5,21],[-49.5,-8.3,-57.2,-8.7,21],[-58.7,-7.7,-61.1,.5,23]]){
    const l=Math.hypot(b-a,d-c),dx=(b-a)/l,dz=(d-c)/l;
    const point=(k,s,h)=>p(a+dx*l*k/count-dz*s,c+dz*l*k/count+dx*s,h);
    for(let k=0;k<count;k++){
      quad(point(k,-.81,.09),point(k,.81,.09),point(k+1,.81,.09),point(k+1,-.81,.09),
        k%2?'#bfbcb2':'#aba99d');
      for(const side of [-.81,.81]){
        const j=side<0?k:k+1,m=side<0?k+1:k;
        quad(point(j,side,.09),point(m,side,.09),point(m,side,-.14),point(j,side,-.14),'#938f84');
      }
      if(k%4===0)box(...point(k,.76,.48),.06,1.10,.06,0,steel);
    }
    box(...point(count,.76,.48),.06,1.10,.06,0,steel);
    for(let k=0;k<count;k+=4){
      const j=Math.min(count,k+4);
      quad(point(k,.76,.98),point(j,.76,.98),point(j,.76,1.06),point(k,.76,1.06),steel);
    }
  }
}


// East of the tracks. © OpenStreetMap contributors (ODbL), z14/2621/6333.
// Each row identifies an oriented facade, a remote corner and a door fraction.
// Art estimates include all offsets, unseen sides, roof pitch and street props.
// https://s.hdnux.com/photos/01/27/15/21/22860883/4/ratio3x2_720.jpg
// https://s.hdnux.com/photos/41/45/23/8803527/4/640x0.jpg
// https://www.piccinocoffeebar.com/contact
// https://img.hoodline.com/uploads/story/image/22547/BayTrail7.jpg
// https://cdn.wherevi.com/11247-wvphoto-1.jpg
// https://endlesspens.com/cdn/shop/files/Rickshaw_1.jpg?v=1765515033&width=600
// https://res.cloudinary.com/the-infatuation/image/upload/c_fill%2Cw_640%2Car_4%3A3%2Cg_center%2Cf_auto/images/canon-0037_pqema9
const patchFronts=[
  [274362603,'Piccino',-6.8,-5.6,1.7,-6.1,3.6,13.7,.86,7.25,'#f1d179'],
  [274362632,'Piccino Coffee Bar',1.7,-6.1,9.3,-6.6,10.7,10.9,.70,7.25,'#f5ce68'],
  [274411950,'Dogpatch Saloon',131.5,-37.3,130.1,-35.4,118.8,-66.5,.56,7,'#e9e0c6'],
  [274411957,"Marcella’s Lasagneria",75.8,-32.6,73.5,-62.8,90.5,-33.5,.16,7,'#dadbd7'],
  [274397298,'Rickshaw Bagworks',-41.7,-21.7,-61.1,-20.3,-63.4,-51,.33,7,'#796f64'],
  [274397294,'CoffeeShop',-31.3,-21.7,-35.1,-22.6,-40.3,-44.4,.47,8,'#d4d1ca']
];
function dogpatch(data,frame,key){
  const [a,c]=frame.position(37.7577,-122.39),found=new Map();
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.authored||h.model||h.campusArt||h.lift||h.part||h.profile||h.tiered||
       h.residence||h.rim?.length!==1||Math.abs(h.x-a)>165||Math.abs(h.z-c)>85)continue;
    const r=h.rim[0];
    const near=([x,z],u,v)=>Math.hypot(x-a-u,z-c-v)<.55;
    for(const row of patchFronts){
      const [id,,x,z,u,v,t,w]=row;
      const edge=r.findIndex((p,i)=>near(p,x,z)&&near(r[(i+1)%r.length],u,v));
      if(edge<0||!r.some(p=>near(p,t,w)))continue;
      found.set(id,found.has(id)?null:{h,edge,cell,row});
    }
  }
  for(const hit of found.values()){
    if(!hit)continue;
    const {h,edge,cell,row}=hit;
    const [id,name]=row,[fraction,height,colour]=row.slice(8);
    const r=h.rim[0],[x,z]=r[edge],[u,v]=r[(edge+1)%r.length];
    const anchor={x:x+(u-x)*fraction,z:z+(v-z)*fraction};
    const art={wall:patchWall,id,edge,fraction,entryId:'sf-dogpatch-'+id,approach:10,pitch:-.19};
    if(id===274362603||id===274362632){
      art.rise=id===274362603?2.65:1.8;
      art.roof=patchGable;
      art.skyline=(b,y,tri)=>patchGable(b,y,{tri});
    }
    Object.assign(h,{name,height,colour,anchor,levels:id===274397298?1:2,unknown:false,
      tiered:true,shape:'flat',pitched:false,fittings:null,tile:'#787572',campusArt:art});
    if(!data.names.some(([n,X,Z])=>n===name&&Math.hypot(X-x,Z-z)<35))
      data.names.push([name,anchor.x,anchor.z,true,'building',undefined,h.rim]);
    if(id===274411957||id===274397294||id===274362603){
      const l=Math.hypot(u-x,v-z);
      cell.sites.push({kind:'monument',x:anchor.x,z:anchor.z,dx:(u-x)/l,dz:(v-z)/l,id,draw:patchFurniture});
    }
  }
  esprit(data,frame,key);
}

// Two independent ridges and gable windows, joined only at the eave.
function patchGable(b,y,{tri}){
  const {edge,rise}=b.campusArt,r=b.rim[0],[x,z]=r[edge],[u,v]=r[(edge+1)%r.length];
  const w=Math.hypot(u-x,v-z),dx=(u-x)/w,dz=(v-z)/w;
  const depth=Math.max(...r.map(([a,c])=>(c-z)*dx-(a-x)*dz));
  const p=(s,h,d)=>[x+s*dx-d*dz,y+h,z+s*dz+d*dx];
  const face=(a,c,d,e,t)=>{tri(a,c,d,t,true);tri(a,d,e,t,true)};
  for(const t of [0,depth])tri(p(0,0,t),p(w/2,rise,t),p(w,0,t),b.colour);
  for(const s of [0,w]){
    const a=Math.min(s,w/2),c=Math.max(s,w/2);
    face(p(a,a===s?0:rise,-.24),p(a,a===s?0:rise,depth),
      p(c,c===s?0:rise,depth),p(c,c===s?0:rise,-.24),'#6e6854');
  }
  const cx=x+dx*w/2-dz*depth/2,cz=z+dz*w/2+dx*depth/2;
  return {x:cx,z:cz,w:w/2,d:depth/2,yaw:-Math.atan2(dz,dx),top:y+rise,
    height:(a,c)=>y+rise*Math.max(0,1-2*Math.abs((a-cx)*dx+(c-cz)*dz)/w)};
}

function patchWall(b,{i,x,z,u,v,l,base,box,quad,signs}){
  const {edge,id,fraction,rise}=b.campusArt,front=i===edge;
  const n=(i-edge+b.rim[0].length)%b.rim[0].length;
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx),m=l/2,h=b.height;
  const at=(s,y,d)=>[x+s*dx+d*dz,base+y,z+s*dz-d*dx];
  const trim=(s,y,d,w,H,t,c)=>box(...at(s,y,d),w,H,t,yaw,c);
  function sheet(a,c,y,H,d,t){
    quad(at(a,y+H,d),at(c,y+H,d),at(c,y,d),at(a,y,d),t);
  }
  function sash(s,y,w,H,d,t){
    sheet(s-w/2,s+w/2,y,H,d,t);
    sheet(s-w/2+.09,s+w/2-.09,y+.09,H-.18,d+.022,'#41525a');
    trim(s,y+H*.52,d+.05,w,.062,.07,t);
    trim(s,y-.03,d+.03,w+.1,.11,.18,t);
  }
  const door=fraction*l,cream='#fff2cb',olive='#939450',wine='#703736';
  function entrance(w,t){
    sheet(door-w/2,door+w/2,-.12,2.73,.13,t);
    sheet(door-w/2+.1,door+w/2-.1,.47,1.96,.15,'#242f31');
    trim(door+w*.3,1.13,.21,.042,.46,.055,cream);
    b.doors.push({...b.anchor,normal:Math.atan2(dz,-dx),length:w,primary:true});
  }
  if(rise&&front){
    const west=id===274362603;
    for(let k=0;k<16;k++)sheet(.02,l-.02,.17+k*.203,.017,.02,'#cdab55');
    trim(m,3.61,.19,l,.28,.43,olive);
    trim(m,h-.06,.14,l+.1,.19,.41,olive);
    for(const f of west?[.203,.77]:[.276,.755]){
      const s=f*l,w=west?2.91:2.76;
      trim(s,5.28,.31,w,3.22,.64,b.colour);
      sash(s,4.5,1.26,2.18,.65,white);
      for(const side of [-1,1]){
        const a=s+side*.68,c=s+side*(w/2-.05);
        quad(at(a,6.66,.71),at(c,6.66,.64),at(c,4.53,.64),at(a,4.53,.71),'#485460');
        trim(c,5.62,.67,.09,2.31,.12,olive);
      }
      trim(s,4.32,.36,w+.12,.13,.77,olive);
      sheet(s-.65,s+.65,3.86,.3,.66,cream);
    }
    for(const a of west?[-.42,.42]:[0])sash(m+a,h+.18,.66,1.04,.046,olive);
    const w=west?2.02:1.14;
    entrance(w,'#88573b');
    trim(door,1.28,.18,.075,2.5,.1,wood);
    for(const sign of [-1,1]){
      const s=door+sign*(w/2+.08);
      trim(s,1.31,.13,.14,2.67,.22,olive);
      quad(at(s-.08,2.6,.22),at(s+.08,2.6,.22),at(s-sign*.34+.08,3.06,.22),
        at(s-sign*.34-.08,3.06,.22),olive);
    }
    trim(door,3.06,.1,w-.4,.14,.24,olive);
    if(west){
      sash(l*.36,.71,1.56,2.24,.06,olive);
      sash(l*.105,.71,1.25,2.24,.06,olive);
      sheet(l*.51,l*.63,0,2.85,.065,olive);
      sash(l*.57,1.02,.78,1.54,.09,cream);
    }else for(const f of [.163,.415,.905])sash(l*f,.66,1.14,2.12,.055,olive);
    return;
  }
  if(id===274411950&&n<=4){
    // The two polygonal bays already project in the tile. Follow each face.
    sheet(0,l,-1.4,4.93,.025,'#474956');
    trim(m,h-.15,.19,l+.11,.31,.45,wine);
    trim(m,3.51,.15,l+.05,.25,.36,cream);
    const count=Math.ceil(l/.29);
    for(let k=0;k<count;k++)trim((k+.5)*l/count,h+.015,.19,l/count-.021,.18,.49,'#b2583d');
    if(l>1.05){
      const w=Math.min(1.08,l-.25);
      if(n===3)for(const s of [.26,.74])sash(s*l,4.3,w,1.77,.04,wine);
      else sash(m,4.3,w,1.77,.04,wine);
    }
    if(front){
      entrance(1.19,'#342f32');
      trim(.19,3.96,.81,.14,.92,1.59,wine);
      trim(.19,4.16,.82,.16,.34,1.45,cream);
    }else if(n===2){
      sash(m,.7,l-.16,2.16,.09,'#5f4a3e');
      trim(m,1.78,.17,.085,2.16,.09,wood);
    }else if(n===3){
      sheet(l*.64,l*.95,.02,2.62,.07,'#25252c');
      const [a,,c]=at(m,0,0);
      signs.push({name:'DOGPATCH SALOON',engraved:true,theme:{tint:'#292127'},
        plaque:base+3.15,projection:.25,letterHeight:.28,front:{a,c,nx:dz,nz:-dx,l:l-.12}});
    }
    trim(m,3.15,.122,l,.48,.19,'#292127');
    return;
  }
  if(id===274397298&&front){
    // Workshop mesh in front of dark transomed steel glazing.
    sheet(.06,l-.06,-.45,6.68,.034,'#4c4741');
    for(let k=0;k<11;k++){
      const t=(k+.5)*l/11,w=l/11-.12;
      if(Math.abs(t-door)>.84)sash(t,.31,w,2.3,.065,'#3a3531');
      sheet(t-w/2,t+w/2,2.8,2.62,.075,'#41494c');
      for(let j=-3;j<=3;j++)trim(t+j*w/8,4.09,.105,.03,2.61,.043,'#332f2c');
    }
    entrance(1.37,'#393834');
    for(const y of [2.7,3.2,5.5])trim(m,y,.145,l,.09,.11,'#292629');
    trim(door,3.92,.18,4,.86,.19,'#eee3ca');
    signs.push({name:'RICKSHAW',engraved:true,theme:{tint:'#e8dbbf'},plaque:base+3.92,
      projection:.29,letterHeight:.44,front:{a:b.anchor.x,c:b.anchor.z,nx:dz,nz:-dx,l:3.82}});
    return;
  }
  if(id===274411957&&front){
    trim(m,4.45,.09,l,.31,.32,'#65615e');
    for(let k=0;k<7;k++)sheet(.04,l-.04,.55*k,.02,.017,'#aba49a');
    for(const s of [1.99,7.98]){
      sash(s,.58,3.52,3.34,.044,'#413c37');
      trim(s,2.28,.123,.082,3.37,.08,'#443f39');
      for(let k=0;k<9;k++)sheet(s-1.6,s+1.6,2.26+k*.088,.046,.136,'#a07d54');
    }
    entrance(1.18,'#4e4438');
    sheet(door-.6,door+.6,2.64,1.24,.091,'#453e36');
    signs.push({name:'1099',engraved:true,theme:{tint:'#453e36'},plaque:base+3.62,
      projection:.12,letterHeight:.26,front:{a:b.anchor.x,c:b.anchor.z,nx:dz,nz:-dx,l:1.14}});
    return;
  }
  if(id===274397294){
    if(l<.7)return;
    sheet(0,l,-.58,4.56,.026,'#f2efe5');
    trim(m,3.96,.1,l,.2,.27,white);
    if(front){
      for(const s of [.26,.74])sash(s*l,4.66,1.18,2.28,.05,dark);
      entrance(1.62,white);
      trim(door,2.73,.15,2,.18,.31,white);
    }else if(l>1.2){
      sash(m,4.64,Math.min(1.26,l-.25),2.25,.061,dark);
      if(l>2.54){
        sash(m,.85,2.05,1.96,.07,white);
        trim(m,2.66,.31,2.16,.065,.62,'#a7a59d');
      }
    }
    return;
  }
  if(l>3.6)trim(m,h-.14,.09,l,.24,.27,rise?olive:'#68615c');
}

function patchFurniture({x,z,dx,dz,id},ground,{box,tri}){
  const yaw=-Math.atan2(dz,dx);
  function place(a,d){
    const u=x+a*dx+d*dz,v=z+a*dz-d*dx;
    return [u,ground(u,v),v];
  }
  const item=(a,d,y,w,h,t,c)=>{
    const [u,g,v]=place(a,d);
    box(u,g+y,v,w,h,t,yaw,c);
  };
  if(id===274362603){
    for(const a of [-5.01,-1.69]){
      item(a,.41,.25,.52,.53,.51,'#614835');
      const [u,y,v]=place(a,.41);
      for(let j=0;j<9;j++){
        const t=j*2.4;
        tri([u-.095,y+.51,v],[u+.095,y+.51,v],[u+.42*Math.cos(t),y+.94+j*.025,v+.42*Math.sin(t)],'#60714a');
      }
    }
    return;
  }
  const cafe=id===274397294,tone=cafe?'#e9e4d9':'#be825a';
  for(const a of cafe?[-2.36,2.21]:[-2.26]){
    item(a,.92,.37,.065,.74,.065,dark);
    const [u,y,v]=place(a,.92);
    const edge=j=>[u+.365*Math.cos(j*Math.PI/6),y+.76,v+.365*Math.sin(j*Math.PI/6)];
    for(let k=0;k<12;k++)tri([u,y+.76,v],edge(k+1),edge(k),tone);
    for(const side of [-1,1]){
      const seat=a+side*.62;
      item(seat,.92,.46,.39,.056,.4,white);
      item(seat+side*.18,.92,.78,.043,.32,.41,white);
      for(const s of [-1,1])item(seat+side*.15,.92+s*.16,.34,.047,.66,.045,steel);
    }
  }
}

// OSM 27239372, 19th to 20th. Renovation documented at
// https://www.sfrecpark.org/1136/Esprit-Park-Renovation-Project
// https://sfrecpark.org/ImageRepository/Document?documentId=16437
// https://sfrecpark.org/Facilities/Facility/Details/Esprit-Park-165
// The central path and grove are estimated from the park plan. Leave mapped
// paths, mapped trees, fitness stations and the enclosing streets alone.
const crossPark=[[-30,-5],[-23,-5],[-15,-6],[-8,-6],[0,-4],[7,-.5],[15,2],[21,3],[28,3]];
function esprit(data,frame,key){
  const [x,z]=frame.position(37.761,-122.391);
  if(!data.names.some(([n,a,b])=>n==='Esprit Park'&&Math.hypot(a-x,b-z)<12))return;
  const home=data.cells.get(key(x,z))||data.cells.get(key(x+27,z+3));
  if(!home||home.sites.some(s=>s.draw===parkWalk))return;
  const side=d=>crossPark.map(([u,v])=>[x+u,z+v+d]);
  home.sites.push({x,z,kind:'monument',draw:parkWalk,ring:[...side(-1.75),...side(1.75).reverse()]});
  for(const part of data.cells.values()){
    if(!part.trees.some(([a,b])=>Math.abs(a-x)<26&&Math.abs(b-z)<51))continue;
    part.trees=part.trees.filter(([a,b,k])=>{
      if(k==='mapped')return true;
      const u=a-x-.075*(b-z),v=b-z;
      return !((u/21)**2+((v+28)/21)**2<1||(u/21)**2+((v-21)/21)**2<1||
        Math.abs(u)<27&&Math.abs(v-Math.min(3,Math.max(-6,u*.34-3)))<2);
    });
  }
  for(const [a,b,h] of [[-24,-41,19],[-27,-24,23],[-21,-13,18],[-14,-11,21],[-7,-12,16],
    [-23,8,19],[-20,19,16],[-18,34,18],[18,35,15],[19,-37,17],[10,-52,20]]){
    const s=x+a,t=z+b,part=data.cells.get(key(s,t));
    if(part&&!part.trees.some(([p,q])=>Math.hypot(p-s,q-t)<4))
      part.trees.push([s,t,'park',{kind:'redwood',height:h}]);
  }
}
function parkWalk({x,z},ground,{box,quad}){
  const point=([a,b],d)=>[x+a,ground(x+a,z+b+d)+.062,z+b+d];
  for(let j=1;j<crossPark.length;j++){
    const a=crossPark[j-1],b=crossPark[j];
    quad(point(a,-1.48),point(a,1.48),point(b,1.48),point(b,-1.48),'#d4c5aa');
  }
  for(const [u,v,yaw,picnic] of [[-10,50,.08,true],[-5,53,.08,true],[1,50,.08,true],
    [-16,-3,.1,false],[12,-1.5,-.32,false],[5,-49,.08,false]]){
    const y=ground(x+u,z+v);
    const board=(s,t,H,w,h,d,c)=>box(x+u+s*Math.cos(yaw)+t*Math.sin(yaw),
      y+H,z+v+t*Math.cos(yaw)-s*Math.sin(yaw),w,h,d,yaw,c);
    if(picnic)board(0,0,.76,1.92,.09,.74,'#996347');
    for(const t of picnic?[-.75,.75]:[0]){
      for(const j of [-1,0,1])board(0,t+j*.145,.45,1.94,.081,.13,'#ad7453');
      for(const s of [-.68,.68]){
        board(s,t,.19,.115,.51,.27,steel);
        if(picnic)board(s,t*.28,.36,.14,.76,.12,steel);
      }
    }
  }
}

// Neighbor Bakehouse, 2343 Third. Match the short west storefront of
// the shared building only. The rest of this block has other tenants.
// https://www.theinfatuation.com/san-francisco/reviews/neighbor-bakehouse
function bakehouse(data,frame){
  const [a,b]=frame.position(37.759657,-122.3881);
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.lift||h.part||h.authored||h.campusArt||h.model||h.rim.length!==1)continue;
    const r=h.rim[0];
    const edge=r.findIndex(([x,z],i)=>{
      const [u,v]=r[(i+1)%r.length];
      return Math.hypot(x-a+10.2,z-b-10.1)<.85&&Math.hypot(u-a+10.7,v-b-2.6)<.85;
    });
    if(edge<0)continue;
    const [x,z]=r[edge],[u,v]=r[(edge+1)%r.length];
    const anchor={x:(x+u)/2,z:(z+v)/2};
    const name='Neighbor Bakehouse',entryId='sf-neighbor-bakehouse';
    Object.assign(h,{name,anchor,levels:1,shape:'flat',height:5,pitched:false,tiered:true,unknown:false,
      colour:'#d3cab7',campusArt:{edge,entryId,approach:3,streetEdges:new Set([edge]),drawElevation:bakeryFront,wall(){}}});
    if(!data.names.some(([n])=>n===name))data.names.push([name,anchor.x,anchor.z,true]);
    return;
  }
}
function bakeryFront(b,kit){
  if(kit.i!==b.campusArt.edge)return false;
  const {x,z,u,v,l,base,top,quad,signs,parent}=kit,dx=(u-x)/l,dz=(v-z)/l;
  const {p,band}=surface(x,z,dx,dz,kit),m=l/2,ink='#283633',cream='#efe3cc';
  const sill=base+.075,head=sill+3.105;
  const glass=finishBatch(kit,b.campusArt.entryId);
  for(const [lo,hi] of [[0,m-.96],[m+.96,l]]){
    const a=(lo+hi)/2;
    band(a,sill+.27,0,hi-lo,.54,.18,ink);
    glass.face(lo,p(lo,sill+.54,0),p(lo,head,0),p(hi,head,0),p(hi,sill+.54,0));
    for(const t of [lo,a,hi])band(t,(sill+head)/2,.015,.085,head-sill,.13,ink);
  }
  glass.mount();
  quad(p(0,base-8,0),p(0,sill,0),p(l,sill,0),p(l,base-8,0),ink);
  band(m,(head+top)/2,0,l,top-head,.2,cream);
  band(m,head+.13,.52,l,.14,1.14,ink);
  band(m,head+.03,1.05,l,.13,.085,'#c99254');
  const entry={...b.anchor,normal:Math.atan2(dz,-dx),id:b.campusArt.entryId,shopName:b.name,
    primary:true,unit:true,bakery:true,left:-m+.09,right:m-.09,depth:8.45,tint:ink};
  b.doors.push(officePair(parent,entry,sill,true));
  signs.push({name:b.name,theme:{tint:ink},plaque:head+.87,
    front:{a:entry.x,c:entry.z,nx:dz,nz:-dx,l:5.9}});
  return true;
}

function thirdMarker({x,z,i},ground,{box,parent},store,offset){
  const y=ground(x,z);
  if(!Number.isFinite(y))return;
  const paint='#344449',yaw=Math.PI/2-.075;
  box(x,y+1.54,z,.106,3.08,.106,yaw,paint);
  box(x,y+.18,z,.25,.36,.25,yaw,paint);
  box(x,y+2.54,z,1.44,1.04,.1,yaw,paint);
  if(store&&offset){
    store.add(contact(x+offset.x,z+offset.z,.13,.13,yaw,offset.y+y,offset.y+y+2.03,'smooth'));
    store.add(contact(x+offset.x,z+offset.z,.72,.06,yaw,offset.y+y+2.02,offset.y+y+3.06,'smooth'));
  }
  if(!parent||typeof document==='undefined')return;
  const canvas=document.createElement('canvas');canvas.width=560;canvas.height=400;
  const g=canvas.getContext('2d');
  g.fillStyle='#f6f4ec';g.fillRect(0,0,560,400);
  g.fillStyle='#a32d32';g.fillRect(0,0,560,92);
  g.fillStyle='white';g.font='bold 58px sans-serif';g.fillText('T   Third Street',22,66);
  g.fillStyle='#19292e';g.font='bold 44px sans-serif';g.fillText(thirdStops[i][2],20,158,520);
  g.font='32px sans-serif';
  for(const [j,dir] of [[-1,'Chinatown'],[1,'Sunnydale']]){
    const v=j<0?228:332;
    g.fillStyle='#913538';g.fillText(dir,20,v);
    g.fillStyle='#19292e';g.fillText(thirdStops[i+j][2],20,v+39,520);
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshBasicMaterial({map});
  mat.addEventListener('dispose',()=>map.dispose());
  const panel=new T.Mesh(new T.PlaneGeometry(1.39,1),mat);
  panel.rotation.y=yaw;panel.position.set(x+.056,y+2.54,z+.004);parent.add(panel);
}
