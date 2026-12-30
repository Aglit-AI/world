// Shibuya Station A8. OSM 155538676, 1681068414, 1335178881,
// 664820364 and 664869089. © OpenStreetMap contributors, ODbL.
// https://commons.wikimedia.org/wiki/File:Tokyu-Metoro_Shibuya-STA_Hachiko.jpg
// https://123a.jp/archives/18806
// https://eki-kara-access.tokyo/shibuya-eki-hachikou-entrance-ikikata/
// The step count, lift, lower return and lane widths are estimates.
// The two mapped underground step nodes only span a short cross-link.
// Shibuchika's A8 junction. Way 664528851 constrains the through path.
// https://shibuchika.jp/wp-content/uploads/2021/07/map_ol.svg
// The diagram is schematic. Keep both street continuations partial.
import {G} from '../../../../core.js';
import {t as translate} from '../../../../i18n.js';
import {shibuyaAsphalt} from '../shibuyaCrossings.js';
import {handmade,preserved} from '../handmade.js';
import {bindVisitSlab} from '../terrain.js';
import {box as solid} from '../../../../mechanics/climb/solids.js';

const id='shibuya-station-a8',name='Shibuya Station · Shibuchika';
const origin=[35.659133,139.700761];
const survey=[[-.194,3.78],[-.095,17.023],[13.702,17.329],[14.008,3.532]];
const edge=.86,tread=.304,rise=.157,landing=1.235,steps=13;
const half=steps*tread,run=half*2+landing,drop=steps*2*rise;
const left=.684,divider=9.176,right=13.478,end=13.482;
const routes=[[left,divider-.145],[divider+.145,11.36],[11.54,right]];

// Local coordinates, increasing depth toward East Street. Each rectangle
// owns its slab, ceiling, floor-map room and below-grade walking queries.
const lower=[
  ['A8 passage',3.4,11.7,end,20.65],
  ['中央通り · Central Street',-8.4,11.7,20.65,28.31],
  ['東通り · East Street',3.4,11.7,28.31,30.63]
];
// East Street turns under the crossing toward the A7 concourse.
// Fit the center through the transfer node on 664528851. The storefront
// sequence follows units 3–7 on the association plan, dimensions estimated.
// https://www.tokyu-jumbo.co.jp/shibuya_chikagai/s_business/shibuchika.html
// https://shop.meganesuper.co.jp/shops/detail/181/
const turn=Math.atan2(12.43-7.55,43.49-30.63),C=Math.cos(turn),S=Math.sin(turn);
const halfStreet=4.15*C,stop=16.2;
const bend=(x,t)=>[7.55+C*x+S*t,30.63-S*x+C*t];
const start=x=>x*S/C;
const shopDepth=2.83;
const shops=[
  [7,'ペットグッズさとう',-1,1.65,7.41],
  [6,'メガネスーパーコンタクト',-1,7.41,10.36],
  [5,'シブヤアクセサリー',-1,10.36,13.27],
  [4,'自販機・証明写真',-1,13.27,16.2],
  [3,'ダイワンテレコム',1,6.16,10.83]
];
const cornersOf=(l,r,a,b)=>[[l,a],[r,a],[r,b],[l,b]];
const streetRooms=[
  ['東通り · East Street',[[-halfStreet,start(-halfStreet)],[halfStreet,start(halfStreet)],[halfStreet,stop],[-halfStreet,stop]]],
  ...shops.map(([,name,side,a,b])=>[name,cornersOf(side*halfStreet,side*(halfStreet+shopDepth),a,b)])
];
function arcadeRoom(u,d){
  if(d<=30.63)return lower.findIndex(([,l,r,a,b])=>d>=a&&d<=b&&u>=l&&u<=r);
  const x=C*(u-7.55)-S*(d-30.63),t=S*(u-7.55)+C*(d-30.63);
  if(t>stop)return -1;
  if(Math.abs(x)<=halfStreet)return lower.length;
  if(Math.abs(x)>halfStreet+shopDepth)return -1;
  const k=shops.findIndex(([,,side,a,b])=>x*side>0&&t>=a&&t<=b);
  return k<0?-1:lower.length+1+k;
}
function mapRing(points){
  return points.map(([x,t])=>{const [u,d]=bend(x,t);return [u,-d]});
}

function inRing(ring,x,z){
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [u,v]=ring[i],[p,q]=ring[j];
    if((v>z)!==(q>z)&&x<u+(z-v)*(p-u)/(q-v))inside=!inside;
  }
  return inside;
}

// Footway strokes are painted after the mapped plaza holes. Clear only
// the stair run in the matching plaza, preserving any other finish pass.
function stairOpening(data,outline,x,z,yaw,l,r,near,far,square=false){
  const seen=new Set(),c=Math.cos(yaw),s=Math.sin(yaw);
  for(const cell of data.cells.values())for(const {plaza} of cell.sites){
    if(!plaza||seen.has(plaza))continue;
    seen.add(plaza);
    if(!plaza.paths.some(path=>(path.length===4||path.length===5&&path[0][0]===path[4][0]&&path[0][1]===path[4][1])&&outline.every(([a,b])=>
      path.some(([u,v])=>Math.hypot(u-a,v-b)<.31))))continue;
    // The A8 cutout identifies Hachikō Square (155807236). Use the
    // pavement's even-odd rule and cell clips. Floor plans take priority.
    if(square){
      for(const part of data.cells.values())for(const site of part.sites){
        if(site.plaza!==plaza)continue;
        (part.outdoorAreas??=[]).push((a,b,feet,ground)=>{
          if(a<site.x0||a>=site.x1||b<site.z0||b>=site.z1)return;
          if(Math.abs(feet-ground(a,b))>=.85)return;
          let onSquare=false;
          for(const ring of plaza.paths)if(inRing(ring,a,b))onSquare=!onSquare;
          if(onSquare)return 'Hachikō Square';
        });
      }
    }
    const finish=plaza.finish;
    plaza.finish=function(ctx){
      finish?.call(this,ctx);
      ctx.save();
      ctx.transform(c,-s,-s,-c,x,z);
      ctx.clearRect(l-.08,near-.06,r-l+.16,far-near+.12);
      ctx.restore();
    };
  }
}

export function stationA8(data,frame){
  crossingSurface(data,frame);
  const [x,z]=frame.position(...origin),[i,j]=frame.position(35.6590209,139.7007825);
  const len=Math.hypot(i-x,j-z),c=(i-x)/len,s=(z-j)/len;
  const expected=survey.map(([u,v])=>[x+c*u-s*v,z-s*u-c*v]);
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length!==4||Math.hypot(h.x-x,h.z-z)>26)continue;
    const corners=expected.map(([a,b])=>h.rim[0].find(([p,q])=>Math.hypot(p-a,q-b)<.31));
    if(corners.every(Boolean))matches.push({h,corners});
  }
  if(matches.length!==1)return;
  const [{h,corners}]=matches;
  if(preserved(h)||h.campusArt||h.model||h.hidden||h.lift||h.planOnly||h.authored)return;
  const [[a,b],[p,q]]=[corners[3],corners[2]];
  const w=Math.hypot(p-a,q-b),co=(p-a)/w,si=(b-q)/w,yaw=Math.atan2(si,co);
  const world=(u,d)=>[a+co*u-si*d,b-si*u-co*d];
  const local=(x,z)=>[(x-a)*co-(z-b)*si,(a-x)*si+(b-z)*co];
  const [dx,dz]=world(10.35,0);
  const door={id:id+'-square',x:dx,z:dz,normal:yaw,primary:true,length:1.74,width:1.74};
  const [sx,sz]=world(4.821,0);
  const stairDoor={id:id+'-steps',x:sx,z:sz,normal:yaw,length:2.74,width:2.74};
  let datum,ground,offset;
  function downstairs(){
    const pos=G.player?.pos;
    return pos&&offset&&pos.y-offset.y<datum-2;
  }
  function level(u,d){
    if(d<=edge)return 0;
    if(d>=edge+run)return -drop;
    const t=d-edge-1e-9;
    if(u>divider)return -drop*Math.ceil(32*t/run)/32;
    if(t<=half)return -rise*Math.ceil(t/tread);
    if(t<=half+landing)return -rise*steps;
    return -rise*(steps+Math.ceil((t-half-landing)/tread));
  }
  const plans=['1F','B1'].map((label,k)=>({
    building:id,id:label,floorLabel:label,estimated:true,partial:true,revision:4,y:k?-drop:0,
    source:'https://www.shibuyaplusfun.com/news/detail/index_cd-000250.html',
    rooms:[{id:id+'-'+label,name:k?'A8 lower landing':'Hachikō Square entrance',kind:'hall',
      x:left,z:-end,w:right-left,d:end}],
    doors:k?[]:[[2.15,0,2.55,0],[4.821,0,2.74,0],[7.624,0,2.49,0],[10.35,0,1.74,0],[12.45,0,1.72,0]],windows:[],glazingLines:[],furniture:[],
    footprints:[divider,11.45].map((x,i)=>({kind:'partition',points:[
      [x-.08,-edge],[x+.08,-edge],[x+.08,-edge-run],[x-.08,-edge-run]]})),
    features:routes.map(([l,r],i)=>({id:id+'-run-'+i+'-'+label,name:i?'Escalator':'Steps',
      kind:'stairs',x:(l+r)/2,z:k?-edge-run:-edge,to:[k?'1F':'B1']}))
  }));
  for(const [i,[name,l,r,start,stop]] of lower.entries()){
    plans[1].rooms.push({id:id+'-b1-'+i,name,kind:'hall',x:l,z:-stop,w:r-l,d:stop-start});
  }
  for(const [i,[name,points]] of streetRooms.entries()){
    const ring=mapRing(points),xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
    const x=Math.min(...xs),z=Math.min(...zs);
    plans[1].rooms.push({id:id+'-east-'+i,name,kind:i?'room':'hall',
      x,z,w:Math.max(...xs)-x,d:Math.max(...zs)-z,visitRings:[ring]});
  }
  plans[1].source='https://shibuchika.jp/wp-content/uploads/2021/07/map_ol.svg';
  plans[0].features.push({id:door.id,name:'Hachikō Square',kind:'exit',outdoors:true,publicEntry:true,x:10.35,z:0,to:[]});
  stairOpening(data,corners,a,b,yaw,left,right,edge,end,true);
  const north=exitPair(data,world,yaw,plans,dx,dz);
  const art={id,entryId:door.id,door,approach:2.407,pitch:-.09,wall(){},splitContact(){return true},
    drawElevation(){return true},
    outdoorTitleAt(x,z,feet){
      if(datum==null||Math.abs(feet-datum)>=.85)return;
      const [u,d]=local(x,z);
      if(u>=left&&u<=right&&d>=-1.6&&d<edge)return name;
    },
    blockedAt(x,z){
      const [u,d]=local(x,z);
      if(u<0||u>w||d<0||d>14.18)return false;
      if(d>=end&&arcadeRoom(u,d)>=0&&downstairs())return false;
      if(d>end||u<left||u>right)return true;
      return d<edge+run&&Math.abs(u-divider)<.145||d<edge+run&&Math.abs(u-11.45)<.09;
    },
    walkAt(x,z){
      if(datum==null)return;
      const [u,d]=local(x,z);
      const n=north?.locate(u,d);
      if(n)return !n.hall||downstairs()?datum+n.h:undefined;
      if(d>end)return arcadeRoom(u,d)>=0&&downstairs()?datum-drop:undefined;
      if(u<left||u>right||d<0)return;
      return datum+level(u,d);
    },
    mapAt(x,z,height){
      if(datum==null)return;
      const [u,d]=local(x,z);
      const n=north?.locate(u,d);
      if(n){
        const t=height+ground(dx,dz)-datum;
        if(t<n.h-.54||t>n.h+2.52||n.hall&&t>=-2)return;
        return {name,plans,id:n.upper?'1F':'B1',room:n.room,x:u,z:-d,planAngle:-yaw,outline:true,obstacles:[]};
      }
      const room=d>end?arcadeRoom(u,d)+1:0;
      if(!room&&(u<left||u>right||d<0||d>end))return;
      const t=height+ground(dx,dz)-datum;
      if(room&&t>=-2)return;
      if(t<level(u,d)-.54||t>level(u,d)+2.52)return;
      const page=plans[t<-.5*drop?1:0];
      return {name,plans,id:page.id,room:page.rooms[room].name,x:u,z:-d,planAngle:-yaw,outline:true,obstacles:[]};
    },
    roof(b,cap,{quad}){
      const pts=corners.map(([x,z])=>[x,cap,z]);
      quad(...pts.reverse(),'#8c9497');
      return {clipped:true,height:()=>cap,contactBounds:{underside:cap-.335,top:cap}};
    },
    interior(b,kit){
      ground=kit.ground;
      offset=kit.offset;
      datum=(ground.pavingBase??ground)(dx,dz)+.093;
      bindVisitSlab(ground,kit.parent,[a,b,co,si],[[left-.051,right+.051,edge-.028,end+.043]]);
      b.doors.push({...door,y:datum},{...stairDoor,y:datum});
      plans[1].footprints.length=2;
      entrance(kit,world,yaw,datum,w,b.base+b.height-datum,plans[1],north);
    }
  };
  Object.assign(h,handmade,{name,buildingId:id,levels:1,height:3.8,pitched:false,shape:'flat',colour:'#afb4b6',campusArt:art});
}

// Batch the luminous undersides of each building's fixtures. The housings
// still receive shadows. No point lights bleed through the pavement above.
function diffusers(T,parent){
  const vertices=[];
  return {
    add(point,x,d,w,len,h){
      const corners=cornersOf(x-w/2,x+w/2,d-len/2,d+len/2).map(([u,v])=>point(u,v,h-.003));
      for(const i of [0,2,1,0,3,2])vertices.push(...corners[i]);
    },
    mount(){
      if(!vertices.length)return;
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      const mat=new T.MeshBasicMaterial({color:'#fff4d9',toneMapped:false});
      const mesh=new T.Mesh(geometry,mat);
      mesh.name='Shibuchika · ceiling lights';
      geometry.addEventListener('dispose',()=>mat.dispose());
      parent.add(mesh);
    }
  };
}

function entrance({T,box,tri,store,offset,parent},world,yaw,y,w,roof,plan,north){
  const lights=diffusers(T,parent);
  const pt=(u,d,t)=>{const [x,z]=world(u,d);return [x,y+t,z]};
  const ivory='#d8d5c9',steel='#969c9b',dark='#373e42',treadColor='#8b8780';
  function block(u,d,width,depth,lo,hi,color,material,treadSupport=false){
    const [x,h,z]=pt(u,d,(lo+hi)/2);
    box(x,h,z,width,hi-lo,depth,yaw,color);
    if(store&&offset&&material)store.add(solid(offset.x+x,offset.z+z,width/2,depth/2,yaw,
      offset.y+y+lo,offset.y+y+hi,'wall',treadSupport?{material,
        // Requires floor-only support predicate from collision owner.
        supportsFeet(px,pz){
          const dx=px-offset.x-x,dz=pz-offset.z-z;
          // Reject foot centers past the downhill edge of this tread.
          return dx*Math.sin(yaw)+dz*Math.cos(yaw)>=-depth/2-1e-9;
        }
      }:{material}));
  }
  function quad(a,b,c,d,tint){tri(a,b,c,tint);tri(a,c,d,tint)}
  function incline(u,width,a,b,lo,hi,thickness,tint){
    const row=(d,t)=>[pt(u-width/2,d,t),pt(u+width/2,d,t),pt(u+width/2,d,t+thickness),pt(u-width/2,d,t+thickness)];
    const l=row(a,lo),r=row(b,hi);
    for(let k=0;k<4;k++)quad(l[k],r[k],r[(k+1)%4],l[(k+1)%4],tint);
  }
  // Only the mouth and the bottom landing are common to all three runs.
  block((left+right)/2,edge/2,right-left,edge,-.31,0,'#a39b92','stone',true);
  block((left+right)/2,(end+edge+run)/2,right-left,end-edge-run,-drop-.24,-drop,'#9c9990','stone');
  block(left-.092,end/2,.184,end,-drop-.23,roof-.16,ivory,'stone');
  block(right+.094,end/2,.188,end,-drop-.23,roof-.16,ivory,'stone');
  block((left+right)/2,end+.096,right-left+.37,.192,-1.469,roof-.2,ivory,'stone');
  for(const [l,r] of [[left-.18,3.4],[11.7,right+.18]]){
    block((l+r)/2,end+.096,r-l,.192,-drop-.23,-1.469,dark,'stone');
  }
  block(w/2,6.873,w,13.746,roof-.347,roof,'#bfc2bd');
  block(w/2,7.541,right-left,11.643,2.423,roof-.328,'#c5c5be');
  for(let k=0;k<8;k++){
    const d=.658+1.494*k,h=k===0?roof-.359:2.404;
    for(let j=0;j<3;j++){
      block(2.357+4.42*j,d,3.355,.061,h-.019,h,'#fff3d3');
      lights.add(pt,2.357+4.42*j,d,3.34,.058,h-.019);
    }
  }
  for(const [i,[l,r]] of routes.entries()){
    const u=(l+r)/2,width=r-l;
    function step(d,depth,h,n){
      block(u,d+depth/2,width,depth,-drop-.151,h,i?'#50545a':n%2?treadColor:'#918d85','stone',true);
      block(u,d+.019,width-.029,.031,h,h+.003,i?'#dab440':'#524e49');
    }
    if(!i){
      for(let j=0;j<steps;j++){
        step(edge+j*tread,tread,-rise*(j+1),j);
        step(edge+half+landing+j*tread,tread,-rise*(steps+j+1),steps+j);
      }
      step(edge+half,landing,-steps*rise,steps);
    }else for(let j=0;j<32;j++)step(edge+j*run/32,run/32,-drop*(j+1)/32,j);
  }
  const breaks=[[edge,0],[edge+half,-rise*steps],[edge+half+landing,-rise*steps],[edge+run,-drop]];
  for(const u of [left+.138,3.471,6.321,divider-.251]){
    for(let j=1;j<breaks.length;j++){
      const [a,t]=breaks[j-1],[b,h]=breaks[j];
      for(const k of [.642,.908])incline(u,.048,a,b,t+k,h+k,.047,steel);
      const n=Math.ceil((b-a)/1.2);
      for(let m=0;m<n;m++){
        const f=m/n,d=a+(b-a)*f,lo=t+(h-t)*f;
        block(u,d,.041,.048,lo-.17,lo+.934,steel,'metal');
      }
      if(store&&offset){
        const [x,z]=world(u,(a+b)/2);
        store.add(solid(offset.x+x,offset.z+z,.025,(b-a)/2,yaw,offset.y+y+h-.167,
          offset.y+y+h+.955,'wall',{material:'metal',tilt:t-h,thick:1.122}));
      }
    }
  }
  for(const u of [divider,11.45,right-.072]){
    const width=u===divider?.289:.177;
    incline(u,width,edge,edge+run,-.23,-drop-.23,.712,steel);
    incline(u,width*.46,edge,edge+run,.482,.482-drop,.436,'#657775');
    incline(u,.093,edge,edge+run,.918,.918-drop,.068,'#272928');
    if(store&&offset){
      const [x,z]=world(u,edge+run/2);
      store.add(solid(x+offset.x,z+offset.z,width/2,run/2,yaw,
        offset.y+y-drop-.231,offset.y+y-drop+.986,'wall',{material:'metal',tilt:drop,thick:1.217}));
    }
  }

  block((left+right)/2,11.858,right-left,3.248,-1.469,2.431,ivory,'stone');
  // Yellow warning tiles and the turn to the east-west guide at node
  // 6222825032. Stop the spur at the actual tactile strip.
  function dots(u,d,h,width){
    block(u,d,width,.298,h,h+.011,'#d2a12c');
    for(let j=0;j<3;j++)for(let k=0;k<Math.floor(width/.092);k++){
      block(u-width/2+.046+k*.092,d+(j-1)*.091,.024,.024,h+.011,h+.017,'#e3b743');
    }
  }
  dots(5.012,.568,.002,8.052);
  dots(11.309,.547,.002,3.837);
  dots(7.052,edge+run+.45,-drop,11.99);
  for(const [u,w] of [[9.464,.307],[10.109,1.545]]){
    const length=w<1?2.65:.298,d=w<1?-1.062:.248;
    block(u,d,w,length,.002,.013,'#c49832');
    for(let j=-1;j<=1;j++)block(u+(w<1?j*.083:0),d+(w<1?0:j*.083),
      w<1?.031:w,w<1?length:.031,.013,.018,'#e6bc47');
  }
  // Raised paper advertising cases. Leave dated commercial images out.
  for(let i=0;i<3;i++){
    const u=2.124+i*3.128;
    block(u,5.695,2.02,.109,1.005,2.318,steel,'metal');
    block(u,5.636,1.93,.015,1.052,2.261,'#ecebe3');
  }
  block(4.895,5.886,8.388,.361,.581,2.434,ivory,'metal');
  // Upper soffit starts above head height at the stairs. The station
  // sign and display cases hang on the wall farther down the flight.
  block(4.67,.026,9.267,.187,2.676,roof-.058,dark);
  block(11.244,-.957,5.096,2.075,2.546,3.113,'#c7cbca');
  for(const u of [8.871,13.659])block(u,-1.822,.128,.13,-.185,2.582,'#c7ccca','metal');
  block(8.649,.468,5.51,.223,roof+.069,roof+.817,dark);
  for(const u of [6.21,11.07])block(u,.467,.066,.086,roof-.03,roof+.179,steel);
  function sign(text,u,d,t,w,h,bg,fg,turn=0){
    const canvas=document.createElement('canvas');
    canvas.width=1024;canvas.height=160;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=bg;ctx.fillRect(0,0,1024,160);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;
    ctx.font='bold 98px "Hiragino Kaku Gothic ProN",sans-serif';
    ctx.fillText(text,512,85,965);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const mat=t<1?new T.MeshBasicMaterial({map}):new T.MeshLambertMaterial({map});
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat);
    mesh.name=text;mesh.position.set(...pt(u,d,t));mesh.rotation.y=yaw+turn;
    mesh.geometry.addEventListener('dispose',()=>{map.dispose();mat.dispose()});
    parent.add(mesh);
  }
  sign('しぶちか   SHIBUCHIKA',4.67,-.071,3.183,7.693,.939,'#283039','#f0f0ea');
  sign('渋谷駅  Shibuya Sta.    TY   DT   Z   F',8.649,.351,roof+.435,5.332,.632,'#edece0','#272d31');
  sign('渋谷駅  Shibuya Sta.',4.86,5.689,.818,3.63,.399,'#272e30','#f6f4ee');

  // Ribbed metal soffit and inset strips at the shopping arcade entrance.
  // The ceiling stays below the pavement. Never punch through the crossing.
  const ceiling=-1.469;
  // The two irregular ceiling spans use triangles, so unlike the boxed
  // sections they need an explicit camera stop following the same outline.
  function ceilingStop(points){
    if(!store||!offset)return;
    const ring=points.map(p=>world(...p));
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
    const l=Math.min(...xs),r=Math.max(...xs),a=Math.min(...zs),b=Math.max(...zs);
    const base=offset.y+y+ceiling,ox=offset.x,oz=offset.z;
    store.add(solid(ox+(l+r)/2,oz+(a+b)/2,(r-l)/2,(b-a)/2,0,base-.06,base+.36,
      'wall',{material:'metal',footprint(x,z){
        return inRing(ring,x-ox,z-oz);
      }}));
  }
  for(const [,l,r,a,b] of lower){
    const u=(l+r)/2,d=(a+b)/2;
    block(u,d,r-l,b-a,-drop-.21,-drop,'#797879','stone');
    block(u,d,r-l,b-a,ceiling,ceiling+.36,'#555550','metal');
    for(let x=l+.075;x<r;x+=.15)block(x,d,.042,b-a,ceiling-.06,ceiling,steel);
    for(let x=l+1.13;x<r;x+=2.36){
      block(x,d,.115,b-a-.061,ceiling-.082,ceiling-.059,'#fffbe6');
      lights.add(pt,x,d,.11,b-a-.07,ceiling-.082);
    }
    for(let j=0;j<Math.floor((b-a)/.75);j++){
      const length=1.83,span=r-l-length;
      block(l+length/2+(j*3.17)%span,a+.375+j*.75,length,.738,-drop,-drop+.003,'#706f70');
    }
  }
  function panels(x,d,width,depth,n,cap=false){
    block(x,d,width,depth,-drop-.09,ceiling,cap?'#50545a':'#28292c','metal');
    const along=width>depth,L=along?width:depth;
    for(let k=0;k<n;k++){
      const p=L*((k+.5)/n-.5);
      block(x+(along?p:0),d+(along?0:p),along?L/n-.016:width+.014,
        along?depth+.014:L/n-.016,-drop+.114,ceiling-.116,cap?'#868788':'#414346');
    }
  }
  panels(3.313,(end+20.65)/2,.174,20.65-end,7);
  panels(11.787,(end+30.63)/2,.174,30.63-end,16);
  panels(-2.5,20.563,11.8,.174,11);
  panels(-2.5,28.397,11.8,.174,11);
  panels(3.313,29.47,.174,2.32,2);
  // Temporary limit before the west shops.
  panels(-8.487,24.48,.174,7.66,8,true);
  for(const u of [3.56,11.54]){
    block(u,end+.23,.305,.408,-drop,ceiling,steel,'metal');
    block(u,end+.23,.321,.425,-drop,-drop+.091,dark);
  }
  function strip(x,d,w,s){
    block(x,d,w,s,-drop+.004,-drop+.014,'#c89c24');
    for(const t of [-.083,0,.083]){
      block(x+(w<s?t:0),d+(w<s?0:t),w<s?.027:w,w<s?s:.027,-drop+.014,-drop+.02,'#f4c347');
    }
  }
  strip(7.88,17.518,.3,13.624);
  dots(7.88,24.48,.004-drop,.302);
  strip(-.335,24.48,16.13,.3);
  strip(7.88,27.63,.3,6);
  block(7.55,14.18,4.66,.123,ceiling-.475,ceiling,dark,'metal');
  sign('しぶちか   中央通り   Central St.',7.55,14.114,ceiling-.296,4.54,.328,'#212930','#fcfaf2');
  sign('出口  A8   ハチ公広場   Hachikō Square',7.55,14.246,ceiling-.296,4.54,.328,'#f3bf24','#17191a',Math.PI);
  sign('←   出口 A8',3.435,15.42,-drop+1.52,1.96,.368,'#f6c829','#17191a',Math.PI/2);

  // Meet the straight approach on a horizontal seam with a trapezoidal infill.
  const theta=yaw-turn,H=halfStreet,D=shopDepth;
  const vertex=(x,t,h)=>pt(...bend(x,t),h-drop);
  function fit(x,t,w,len,lo,hi,tint,material,kind){
    const [a,h,b]=vertex(x,t,(lo+hi)/2);
    box(a,h,b,w,hi-lo,len,theta,tint);
    if(!material)return;
    if(store&&offset)store.add(solid(a+offset.x,b+offset.z,w/2,len/2,theta,
      offset.y+y-drop+lo,offset.y+y-drop+hi,'wall',{material}));
    if(kind)plan.footprints.push({kind,points:mapRing(cornersOf(x-w/2,x+w/2,t-len/2,t+len/2))});
  }
  function band(l,r,t,h,color,reverse=false){
    const p=[vertex(l,start(l),h),vertex(r,start(r),h),vertex(r,t,h),vertex(l,t,h)];
    quad(...(reverse?p.reverse():p),color);
  }
  const top=drop+ceiling,join=1.58;
  ceilingStop([bend(-H,start(-H)),bend(H,start(H)),bend(H,join),bend(-H,join)]);
  band(-H,H,join,0,'#797879');
  band(-H,H,join,top,'#555550',true);
  fit(0,(stop+join)/2,H*2,stop-join,-.19,0,'#797879','stone');
  fit(0,(stop+join)/2,H*2,stop-join,top,top+.36,'#555550','metal');
  for(let x=-H+.08;x<H;x+=.15){
    const a=start(x)+.015;
    fit(x,(stop+a)/2,.043,stop-a,top-.06,top,steel);
  }
  for(const x of [-2.7,0,2.7]){
    const a=start(x)+.04;
    fit(x,(stop+a)/2,.119,stop-a,top-.083,top-.06,'#fffbe6');
    lights.add(vertex,x,(stop+a)/2,.114,stop-a-.01,top-.083);
  }
  const guide=.33*C;
  band(guide-.15,guide+.15,stop,.013,'#cc9d2b');
  for(const x of [guide-.083,guide,guide+.083])band(x-.016,x+.016,stop,.019,'#f1c54c');
  for(let j=0;j<17;j++){
    fit(-2.91+(j*2.37)%5.8,2+j*.83,1.52,.817,0,.003,'#6e7072');
  }
  for(const [side,a,b] of [[-1,start(-H),1.65],[1,start(H),6.16],[1,10.83,stop]]){
    fit(side*(H+.061),(a+b)/2,.122,b-a,-.07,top,dark,'metal','partition');
    for(let k=a+.46;k<b;k+=.92)fit(side*(H-.003),k,.014,.028,0,top,steel);
  }
  if(north){
    const ring=north.hall,h=drop+ceiling;
    ceilingStop(ring);
    const center=[13.6,52.25];
    const vertex=(p,t)=>pt(...p,t-drop);
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length];
      tri(vertex(center,0),vertex(a,0),vertex(b,0),'#838484');
      tri(vertex(center,h),vertex(b,h),vertex(a,h),'#c7c5ba');
      if(i===0||i===3||i===5)continue;
      const [u,d]=a,du=b[0]-u,dd=b[1]-d,len=Math.hypot(du,dd);
      const angle=yaw+Math.atan2(dd,du);
      const [x,z]=world(u+du/2+.06*dd/len,d+dd/2-.06*du/len);
      box(x,y-drop+h/2,z,len+.055,h,.12,angle,'#787f82');
      if(store&&offset)store.add(solid(offset.x+x,offset.z+z,(len+.055)/2,.06,angle,
        offset.y+y-drop-.12,offset.y+y+ceiling,'wall',{material:'metal'}));
      for(const k of [.13,1.05,2.2])box(x,y-drop+k,z,len,.047,.135,angle,steel);
    }
    for(const [u,d,w] of [[13.94,48.41,5.2],[13.56,50.52,7.29],[13.41,52.62,8.57],
      [13.37,54.78,6.62],[13.19,56.66,5.53],[11.83,58.36,2.14]]){
      block(u,d,w,.117,ceiling-.035,ceiling,'#fff5de');
      lights.add(pt,u,d,w-.01,.112,ceiling-.035);
    }
    function path(a,b){
      const du=b[0]-a[0],dd=b[1]-a[1],len=Math.hypot(du,dd);
      const [x,z]=world((a[0]+b[0])/2,(a[1]+b[1])/2);
      box(x,y-drop+.008,z,len,.012,.301,yaw+Math.atan2(dd,du),'#d9ab37');
    }
    const pivot=[13.41,54.52];
    path(bend(guide,stop),pivot);
    for(const i of [3,5]){
      const [x,d]=ring[i],[u,v]=ring[i+1];
      path(pivot,[(x+u)/2,(d+v)/2]);
    }
    dots(...pivot,-drop+.015,.61);
  }else{
    fit(0,stop+.06,2*H,.12,-.07,top,'#797b7a','metal','partition');
    for(let j=1;j<9;j++)fit(0,stop-.006,2*H,.019,j*.27,j*.27+.021,steel);
  }
  fit(0,4,4.32,.11,2.13,top,dark,'metal');
  for(const side of [-1,1]){
    const [u,d]=bend(0,4+side*.061);
    sign(side<0?'東通り   East Street':'出口 A8   ハチ公広場',u,d,-drop+2.31,4.2,.321,
      side<0?'#202c36':'#f8c73c',side<0?'#f5f4ec':'#22231f',-turn+(side>0?Math.PI:0));
  }

  // Store-local coordinates run inward from the open shopfront. Keep the
  // sales floor clear between the entrance and the counter.
  for(const [unit,label,side,a,b] of shops){
    const mid=(a+b)/2,L=b-a;
    const shop=(x,t,w,len,lo,hi,tint,mat,kind)=>fit(side*(H+x),a+t,w,len,lo,hi,tint,mat,kind);
    const fixture=(x,t,w,len,h,color)=>shop(x,t,w,len,0,h,color,'wood','furniture');
    const trim=unit===6?'#213e70':unit===7?'#a66538':unit===5?'#74475d':'#4d555b';
    shop(D/2,L/2,D,L,-.153,0,unit===7?'#c3a68c':'#ddd4c5','stone');
    shop(D/2,L/2,D,L,top-.065,top+.13,'#d8d7d0','metal');
    shop(D+.055,L/2,.11,L,0,top,ivory,'stone','partition');
    for(const t of [0,L]){
      if(t===0&&unit!==7&&unit!==3)continue;
      shop(D/2,t,D,.095,0,top,ivory,'metal','partition');
      shop(.075,t,.15,.145,0,top,steel,'metal');
    }
    shop(.074,L/2,.14,L,2.174,top,trim,'metal');
    const [u,d]=bend(side*(H-.006),mid);
    sign(label,u,d,2.352-drop,Math.min(L-.23,3.1),.31,trim,'#fff8ef',-turn-side*Math.PI/2);
    for(const x of [.63,1.99]){
      shop(x,L/2,.084,L-.19,top-.105,top-.062,'#fff6d9');
      lights.add(vertex,side*(H+x),mid,.08,L-.2,top-.105);
    }
    function shelves(t0,n,rows,colors){
      const width=(L-t0-.13)/n;
      shop(D-.07,(t0+L-.13)/2,.138,L-t0-.13,.32,1.969,ivory);
      fixture(D-.228,(t0+L-.13)/2,.434,L-t0-.13,.32,trim);
      for(let j=0;j<rows;j++){
        const h=.32+j*(1.65/rows);
        shop(D-.227,(t0+L-.13)/2,.452,L-t0-.13,h,h+.029,steel);
        for(let k=0;k<n;k++){
          const tint=colors[(k+Math.floor(j/2))%colors.length];
          shop(D-.25,t0+(k+.5)*width,.288,width-.019,h+.03,h+1.54/rows,tint);
        }
      }
    }
    if(unit===6){
      shelves(.115,10,7,['#294e89','#4074a3','#e4e7e3','#6cb6bb','#e8dfcf']);
      fixture(1.98,L/2,.604,L-.19,1.015,'#f4ede0');
      fixture(.293,L-.927,.526,1.65,.274,trim);
      for(let j=0;j<4;j++){
        const h=.274+j*.264,x=.294+j*.059;
        shop(x,L-.927,.508,1.65,h,h+.038,ivory);
        for(let k=0;k<6;k++)shop(x,L-1.61+k*.272,.369,.259,h+.04,h+.252,
          ['#d99f9d','#ece2ce','#c1c8c9','#6498b7'][(j+k)%4]);
      }
      shop(.364,L-.927,.397,1.65,.27,1.31,trim,'metal','furniture');
      shop(1.865,.691,.146,.49,1.014,1.342,'#2c3641');
    }else if(unit===7){
      shelves(.16,15,5,['#f3d795','#955a44','#c1cd9d','#b97443','#f4eadd']);
      fixture(1.679,.893,.58,1.53,.966,trim);
      fixture(.496,L-1.24,.648,2.14,.546,'#97683e');
      for(let k=0;k<7;k++){
        const t=L-2.116+k*.29;
        shop(.493,t,.35,.259,.547,.883+(k%3)*.056,k%2?'#ca9257':'#84976b');
        shop(.304,t,.029,.172,.59,.738,'#f8e8c6');
      }
    }else if(unit===5){
      shelves(.146,9,4,['#523e38','#382e2a','#a7876c','#30272a']);
      for(const t of [.35,L-.35]){
        fixture(1.083,t,1.81,.437,.802,trim);
        for(let k=0;k<6;k++){
          shop(.34+k*.296,t,.191,.286,.802,.878,'#dbc7bc');
          shop(.34+k*.296,t,.148,.064,.878,.991,k%2?'#3d3237':'#bc8482');
        }
      }
    }else if(unit===4){
      fixture(1.628,.72,1.51,1.188,2.09,'#e4e1d9');
      shop(.86,.72,.034,1.015,.11,1.89,'#364861');
      shop(.83,.302,.04,.128,.847,1.313,steel);
      fixture(1.43,2.081,.854,1.08,1.897,'#dad6cb');
      for(let j=0;j<3;j++)for(let k=0;k<5;k++){
        shop(.98,1.692+k*.19,.064,.163,.91+.264*j,1.112+.264*j,k%2?'#52828e':'#bc6048');
      }
      shop(.992,2.081,.062,.713,.192,.45,dark);
    }else{
      shelves(.16,12,4,['#62717b','#d2dad8','#ece5d0','#454c58']);
      fixture(1.619,L/2,.689,L-.38,.971,'#cbc9c2');
      for(const t of [.87,2.94]){
        shop(1.613,t,.248,.341,.97,1.018,dark);
        shop(1.611,t,.081,.463,1.018,1.354,'#303943');
      }
    }
  }
  lights.mount();
}

// North-east pair, OSM ways 142438895 and 142438894, entrance nodes
// 1558819056 and 1558819055. The surface paths point to opposite mouths.
// https://www.ekimeguri.com/lines/private-kanto/metro-hanzomon/1.html
// https://shibuchika.jp/wp-content/uploads/2021/07/map_ol.svg
// Only replace the matching pair on the same tile. Derive stair bearings
// from the two short edges, independently of the A8 entrance orientation.
const pair=[
  ['A7a',[5.803,66.981],[10.0335,60.31],1.376,
    [[7.168,67.723],[11.398,61.052],[8.669,59.568],[4.438,66.239]]],
  ['A7b',[26.5455,53.418],[18.0765,55.67],1.316,
    [[18.614,57.299],[27.04,54.808],[26.051,52.028],[17.539,54.041]]]
];
function exitPair(data,world,yaw,plans,dx,dz){
  const exits=[];
  for(const [label,[u,d],[p,q],r,outline] of pair){
    const ring=outline.map(v=>world(...v)),hits=[];
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length!==4||Math.hypot(h.x-ring[0][0],h.z-ring[0][1])>13)continue;
      if(ring.every(([x,z])=>h.rim[0].some(([i,j])=>Math.hypot(x-i,z-j)<.29)))hits.push(h);
    }
    const [h]=hits;
    if(hits.length!==1||preserved(h)||h.campusArt||h.model||h.hidden||h.lift||h.planOnly||h.authored)return;
    const L=Math.hypot(p-u,q-d),c=(q-d)/L,s=(p-u)/L;
    const point=(x,t)=>[u+c*x+s*t,d-s*x+c*t];
    const local=(a,b)=>[c*(a-u)-s*(b-d),s*(a-u)+c*(b-d)];
    const angle=yaw-Math.atan2(s,c),[x,z]=world(u,d);
    const door={id:id+'-'+label,x,z,normal:angle,primary:true,length:2*r-.22,width:2*r-.22};
    const count=label==='A7a'?24:26,lip=.736,run=L-lip-.22,pitch=run/count;
    const stair={label,r,L,point,local,angle,door,lip,pitch,count,h,ring,
      delta:0,level(t){
        const n=Math.max(0,Math.min(count,Math.ceil((t-lip)/pitch)));
        return this.delta-(drop+this.delta)*n/count;
      }};
    exits.push(stair);
  }
  const [a,b]=exits;
  // Counterclockwise in (east,depth) from East Street, with the two
  // stair widths left open. B2 and west-side branches remain unsurveyed.
  const hall=[bend(-halfStreet,stop),bend(halfStreet,stop),[19.68,49.92],
    b.point(-b.r,b.L),b.point(b.r,b.L),a.point(-a.r,a.L),a.point(a.r,a.L),[7.32,52.94]];
  function region(page,key,name,points,kind){
    const ring=points.map(([x,d])=>[x,-d]),xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
    const x=Math.min(...xs),z=Math.min(...zs);
    page.rooms.push({id:id+'-'+key+'-'+page.id,name,kind,x,z,w:Math.max(...xs)-x,d:Math.max(...zs)-z,visitRings:[ring]});
  }
  region(plans[1],'A7','A7 · East Street',hall,'hall');
  for(const e of exits){
    const {label,r,L,point,angle,door,h,ring}=e;
    stairOpening(data,ring,door.x,door.z,angle,-r,r,e.lip,L);
    // Public landings on ways 1335178876 and 1083392180. Use the
    // matched shelter's axes, not the POI points partway down the stairs.
    let grade;
    const c=Math.cos(angle),s=Math.sin(angle);
    const stationTitle='Shibuya Station · '+label;
    for(const [k,page] of plans.entries()){
      region(page,label,label,cornersOf(-r,r,0,L).map(p=>point(...p)),'stairs');
      const [x,d]=point(0,k?L-.22:e.lip);
      page.features.push({id:door.id+'-'+page.id,name:label,kind:'stairs',x,z:-d,to:[k?'1F':'B1']});
    }
    const [x,d]=point(0,0);
    plans[0].features.push({id:door.id,name:label,kind:'exit',outdoors:true,publicEntry:true,x,z:-d,to:[]});
    const art={id:door.id,entryId:door.id,door,approach:1.35,pitch:-.16,wall(){},splitContact(){return true},
      drawElevation(){return true},
      outdoorTitleAt(x,z,feet){
        if(!grade)return;
        const dx=x-door.x,dz=z-door.z;
        const t=-dx*s-dz*c,l=Math.abs(dx*c-dz*s);
        // Include the landing and narrow strip alongside the glass.
        // Keep the road, stairwell and B1 under their own controllers.
        if(t< -1.8||t>L||l>r+1.25||t>e.lip&&l<r)return;
        if(Math.abs(feet-grade(x,z))<.85)return stationTitle;
      },
      blockedAt(x,z){
        const t=-(x-door.x)*Math.sin(angle)-(z-door.z)*Math.cos(angle);
        const l=Math.abs((x-door.x)*Math.cos(angle)-(z-door.z)*Math.sin(angle));
        return t>=0&&t<=L&&l>r&&l<r+.2;
      },
      roof(b,cap,{quad}){
        quad(...ring.map(([x,z])=>[x,cap,z]).reverse(),'#9ca1a2');
        return {clipped:true,height:()=>cap,contactBounds:{underside:cap-.35,top:cap}};
      },
      interior(b,kit){
        const base=kit.ground.pavingBase??kit.ground;
        const datum=base(dx,dz)+.093;
        grade=base;
        e.delta=base(door.x,door.z)+.125-datum;
        b.doors.push({...door,y:datum+e.delta});
        drawExit(kit,e,datum,b.base+b.height-datum);
      }
    };
    Object.assign(h,handmade,{name:stationTitle,buildingId:door.id,levels:1,height:3.23,
      pitched:false,shape:'flat',colour:'#a6aaab',campusArt:art});
  }
  function locate(u,d){
    if(d<44||d>69||u<3||u>28)return;
    for(const e of exits){
      const [x,t]=e.local(u,d);
      if(t>=0&&t<=e.L+.002&&Math.abs(x)<=e.r)return {room:e.label,h:e.level(t),upper:t<e.L*.5};
    }
    let inside=false;
    for(let i=0,j=hall.length-1;i<hall.length;j=i++){
      const [x,y]=hall[i],[a,b]=hall[j];
      if((y>d)!==(b>d)&&u<(a-x)*(d-y)/(b-y)+x)inside=!inside;
    }
    if(inside)return {room:'A7 · East Street',h:-drop,hall:true};
  }
  return {hall,locate};
}

function drawExit({T,box,tri,store,offset,parent,ground},e,datum,roof){
  const {door,angle,r,L,lip,count,pitch,delta:y,label}=e;
  const c=Math.cos(angle),s=Math.sin(angle);
  const v=(x,t,h)=>[door.x+c*x-s*t,datum+h,door.z-s*x-c*t];
  const steel='#a5acaf',tile='#dbd8ce',dark='#353c41',panel='#27303b';
  const glass=new T.MeshLambertMaterial({color:'#b4d3dc',side:T.DoubleSide,transparent:true,opacity:.15,depthWrite:false});
  let first=true;
  function part(x,t,w,len,lo,hi,color,material){
    const [a,h,b]=v(x,t,(lo+hi)/2);
    if(color===glass){
      const pane=new T.Mesh(new T.BoxGeometry(w,hi-lo,len),glass);
      pane.rotation.y=angle;pane.position.set(a,h,b);pane.userData.glass=true;
      if(first){pane.geometry.addEventListener('dispose',()=>glass.dispose());first=false}
      parent.add(pane);
    }else box(a,h,b,w,hi-lo,len,angle,color);
    if(material&&store&&offset)store.add(solid(a+offset.x,b+offset.z,w/2,len/2,angle,
      datum+offset.y+lo,datum+offset.y+hi,'wall',{material}));
  }
  bindVisitSlab(ground,parent,[door.x,door.z,c,s],[[-r-.026,r+.026,lip-.018,L+.018]]);
  part(0,lip/2,2*r,lip,y-.32,y,'#9c9b94','stone');
  part(0,.48,2*r-.18,.301,y,y+.012,'#d7b05c');
  for(let i=0;i<3;i++)for(let x=-r+.15;x<r-.13;x+=.097)
    part(x,.38+i*.098,.031,.031,y+.012,y+.018,'#e6c16b');
  for(let i=0;i<count;i++){
    const t=lip+i*pitch,h=e.level(t+pitch/2);
    part(0,t+pitch/2,2*r,pitch,-drop-.18,h,i%2?'#908c85':'#97928a','stone');
    part(0,t+.022,2*r-.02,.033,h,h+.004,'#484744');
  }
  part(0,L-.11,2*r,.22,-drop-.18,-drop,'#878886','stone');
  const bottom=-drop+2.59;
  part(0,L-.078,2*r,.156,bottom,y+.86,dark,'stone');
  part(0,L-.078,2*r,.056,y+.86,roof-.42,glass,'glass');
  part(0,L/2,2*r+.41,L+.16,roof-.43,roof-.005,steel,'metal');
  for(const side of [-1,1]){
    const x=side*(r+.092);
    part(x,L/2,.184,L,-drop-.18,y+.806,dark,'stone');
    part(x+.092*side,L/2,.019,L,y-.25,y+.687,tile);
    for(let t=.19;t<L;t+=.218)part(x+.103*side,t,.006,.008,y-.08,y+.69,'#929394');
    for(const h of [.132,.35,.568])part(x+.103*side,L/2,.007,L,y+h,y+h+.009,'#858889');
    part(x,L/2,.223,L,y+.686,y+.819,steel);
    part(x,L*.56,.022,L*.88,y+.817,roof-.424,glass,'glass');
    for(let j=0;j<5;j++){
      const t=.12*L+j*(.88*L-.08)/4;
      part(x,t,j===0?.141:.064,j===0?.15:.061,y+.816,roof-.42,steel,'metal');
    }
    part(x,.095,.226,.19,y-.12,y+.87,steel);
    part(x,.093,.231,.196,y+.59,y+.69,'#d6b431');
    const u=side*(r-.092);
    for(const k of [.69,.918]){
      const line=(t,h)=>[v(u-.024,t,h+k),v(u+.024,t,h+k),v(u+.024,t,h+k+.046),v(u-.024,t,h+k+.046)];
      const a=line(lip,y),b=line(L-.22,-drop);
      for(let j=0;j<4;j++){
        const l=(j+1)%4;
        tri(a[j],a[l],b[l],steel);tri(a[j],b[l],b[j],steel);
      }
      part(u,lip/2,.048,lip,y+k,y+k+.046,steel);
    }
    for(let i=0;i<count;i+=4){
      const h=e.level(lip+(i+.5)*pitch);
      part(side*(r-.046),lip+(i+.5)*pitch,.092,.045,h+.72,h+.78,steel);
    }
  }
  const lights=diffusers(T,parent);
  for(let i=0;i<5;i++){
    part(0,.64+1.54*i,1.47,.124,roof-.453,roof-.43,'#fff3d8');
    lights.add(v,0,.64+1.54*i,1.46,.119,roof-.453);
  }
  lights.mount();
  part(0,-.075,2*r+.38,.192,roof-.546,roof-.004,panel,'metal');
  part(0,L-.189,2*r,.08,bottom,bottom+.44,panel);
  part(0,L-.55,.936,.618,roof,roof+1.02,steel);
  for(let i=0;i<6;i++)part(0,L-.863,.769,.019,roof+.62+i*.055,roof+.649+i*.055,dark);
  const sign=(text,t,h,w,reverse)=>{
    const canvas=document.createElement('canvas');canvas.width=896;canvas.height=136;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=panel;ctx.fillRect(0,0,896,136);
    ctx.fillStyle='#fcfaf1';ctx.font='bold 77px sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
    ctx.fillText(text,448,68,848);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const mat=h<1?new T.MeshBasicMaterial({map}):new T.MeshLambertMaterial({map});
    const mesh=new T.Mesh(new T.PlaneGeometry(w,.372),mat);
    mesh.position.set(...v(0,t,h));mesh.rotation.y=angle+(reverse?Math.PI:0);
    mesh.name=text;mesh.geometry.addEventListener('dispose',()=>{map.dispose();mat.dispose()});parent.add(mesh);
  };
  sign('渋谷駅  '+label+'    しぶちか    TY  F  DT  Z',-.175,roof-.266,2*r+.26,false);
  sign('しぶちか   SHIBUCHIKA',L-.235,bottom+.221,2*r-.09,false);
  sign('出口   '+label,L+.007,bottom+.217,2*r-.08,true);
}

function crossingSurface(data,frame){
  const {ring,left,right,top,bottom,contains,x,z}=shibuyaAsphalt(frame);
  // The same surface owns grass clearance and the street-level banner.
  // The station and its tenants retain their own names on lower floors.
  if(data.mask){
    const prior=data.mask.paving;
    data.mask.paving=(a,b)=>contains(a,b)||prior?.call(data.mask,a,b);
  }
  const apronEdge=[[9.71,10.74],[10.91,10.3],[12.67,10.21],[16.42,10.54],[20.17,10.89],
    [29,11.69],[29,36],[-.21,30.11],[.53,27.5],[1.97,22.56],[3.02,18.98],[4.06,16.06],
    [5,14.37],[6.3,12.92],[7.59,11.73]];
  function title(a,b,feet,ground){
    // North apron of Hachikō Square (155807236), between its curved
    // kerb and the station forecourt. Avoid promoting B1 shop 11164484235
    // at street level while preserving Hachikō, the booth and A8.
    const u=a-x,v=b-z;
    const apron=v>10&&v<36&&u>-.22&&u<29&&inRing(apronEdge,u,v);
    if((contains(a,b)||apron)&&Math.abs(feet-ground(a,b))<.85)
      return translate('atlas.shibuya','Tokyo · Shibuya Crossing').split(' · ').at(-1);
  }
  // Fill the existing terrain-following canvas after sidewalk strokes.
  // The striping and detectable warnings are applied in the paint shader.
  const plaza={paths:[ring],surface:'asphalt',finish(ctx){
    ctx.beginPath();ctx.moveTo(...ring[0]);
    for(let i=1;i<ring.length;i++)ctx.lineTo(...ring[i]);
    ctx.closePath();ctx.fillStyle='#555b68';ctx.fill();
  }};
  for(let i=Math.floor(left/128);i<=Math.floor((x+29)/128);i++)
  for(let j=Math.floor(top/128);j<=Math.floor((z+36)/128);j++){
    const key=i+','+j;
    if(!data.cells.has(key))data.cells.set(key,{houses:[],roads:[],rails:[],trees:[],sites:[]});
    const part=data.cells.get(key);
    (part.outdoorAreas??=[]).push(title);
    if(128*j>=bottom||128*(i+1)<=left||128*i>=right)continue;
    part.sites.push({kind:'plaza',plaza,x0:Math.max(left,128*i),z0:Math.max(top,128*j),
      x1:Math.min(right,128*(i+1)),z1:Math.min(bottom,128*(j+1))});
  }
}
