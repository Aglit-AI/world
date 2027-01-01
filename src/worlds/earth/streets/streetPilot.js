// Street elevations only. Coordinates from OpenStreetMap contributors (ODbL).
// Heights, relief, door offsets and artwork are estimates. No image textures.
// https://commons.wikimedia.org/?curid=46559257
// https://www.dospara.co.jp/shop/galleria-lounge.html
// https://flash-agt.com/shoplist/shop-akihabara/ (approach frames 6 and 7)
import {surface} from '../regions/us/berkeley/campusMasonry.js';
import {box as fasciaContact} from '../../../climb/solids.js';
import {bindVisitSlab} from '../../../berkeley/terrain.js';
import {G} from '../../../core.js';
import {addBench} from '../../../benches.js';
import {placeLanguage} from '../../../i18n.js';
import {LANTERN} from '../../../anime/look/palette.js';
import {winding} from '../../../berkeley/shops.js';

// Ordered street corners, plus an independent rear corner for identity.
// The vector decoder drops way IDs and may merge collinear wall segments.
// Sumitomo Fudosan Akihabara, 3-12-8 Sotokanda. Two entrances are
// aligned to mapped paths, with estimated offsets and mullion spacing.
// https://office.sumitomo-rd.co.jp/building/detail/chiyoda/akihabara
// Footprint and height from OSM way 47072151. Retain the northwest notch.
function sumitomo47072151(){
  const nw=[35.700141,139.7706402], ne=[35.7001106,139.7711142],
    e=[35.6998497,139.7710888], s=[35.699829,139.7710365],
    sw=[35.6998578,139.7705875], w=[35.7000828,139.7706094];
  const iron='#222931', seam='#293a40', trim='#78888a', lobby='#213137';
  return {way:47072151,levels:19,height:98.95,colour:'#343d43',
    rear:[35.7000812,139.7706344],door:.737,trim,doorPaint:'#30494f',
    fronts:[[ne,e],[e,s],[s,sw],[nw,ne],[sw,w]],
    paint({block:B,l,H,face,door}){
      const east=face===0, cut=face===1, south=face===2;
      const bays=[9,2,13,8,5][face], m=l/2, top=H-3.2;
      const d=cut ? .055 : .34;
      const pane=['#36505a','#637b7c','#405b63','#374a53','#384950'][face];
      // Recessed lobby and chamfer, two projecting curtain walls.
      B(m,6,.04,l-.06,12,.07,lobby);
      B(m,(12+top)/2,d,l-.06,top-12,.08,pane);
      B(m,top+1.6,d,l-.06,3.2,.09,cut?iron:seam);
      B(m,H-.11,d+.07,l-.02,.22,.12,trim);
      for(let j=0;j<=17;j++)
        B(m,12+j*(top-12)/17,d+.06,l-.04,.21,.055,seam);
      for(let j=1;j<bays;j++)
        B(l*j/bays,(H+12)/2,d+.104,.075,H-12,.05,seam);
      if(east||south){
        const x=east?l-.38:.38;
        B(x,H/2,.29,.7,H,.58,iron);
        if(east) B(1.55,H/2,.27,3,H,.55,iron);
        B(m,11.75,.28,l-.1,.48,.57,iron);
        B(m,5.7,.12,l-.1,.24,.12,seam);
        for(let j=1;j<bays;j++){
          const a=l*j/bays;
          if(east&&(Math.abs(a-door)<1.6||Math.abs(a-l*.315)<1.6))continue;
          B(a,5.76,.14,.18,11.52,.25,iron);
        }
      }
      if(cut){
        B(m,4.55,.69,l-.28,.24,1.42,trim);
        B(m,4.36,1.35,l-.3,.15,.09,iron);
        B(m,2.12,.13,.15,4.24,.15,iron);
      }
      if(!east)return;
      for(const a of [door,l*.315]){
        B(a,3.36,.56,3.38,.22,1.2,iron);
        B(a,3.26,1.14,3.36,.1,.08,trim);
        B(a,2.96,.16,3.1,.44,.11,'#405359');
        for(const side of [-1,1])B(a+side*1.48,1.45,.17,.15,2.9,.18,trim);
      }
      // streetWall adds the usable entrance. The second pair is visual.
      const a=l*.315;
      B(a,1.39,.23,2.38,2.78,.1,iron);
      for(const side of [-1,1])B(a+side*.55,1.35,.3,1.02,2.56,.07,'#354f56');
    }
  };
}

// Belle Salle Akihabara, OSM 47072151. 1F public open-event configuration.
// https://www.bellesalle.co.jp/wp-content/uploads/akihabara_plane_1f.pdf p1
// https://www.kencorp.co.jp/images/office/building/159487/bldg_159487_p1.jpg
// https://static.bizpa.net/images/d9f2af86eb279fee5ad09646cfcb34d3cb44421a8c9115eb1d2c29e7d0d6cb0a.jpg?width=700
// Measured returns 9.52 and 7.77 m. Soffit height, finishes and joints estimated.
function belleSalle(b,openEdges){
  const art=b.campusArt,spans=[...art.faces.values()].filter(Boolean);
  const [east,cut,south]=[0,1,2].map(f=>spans.find(s=>s.face===f));
  if(!east||!cut||!south||east.c!==cut.a||cut.c!==south.a)return;
  if([...openEdges].some(i=>!art.faces.has(i)||art.faces.get(i)?.face>2))return;
  // West along the building, north back into the site from the virtual corner.
  const len=([x,z],[a,c])=>Math.hypot(a-x,c-z);
  const l=len(east.a,east.c),wx=(east.a[1]-east.c[1])/l,wz=(east.c[0]-east.a[0])/l;
  const west=([x,z])=>(x-east.c[0])*wx+(z-east.c[1])*wz;
  const north=([x,z])=>(z-south.a[1])*wx-(x-south.a[0])*wz;
  const bevel=west(south.a),rise=north(east.c),end=west(south.c),head=north(east.a);
  if(!(bevel>2&&bevel<7&&rise>1&&rise<5&&end>37&&end<49&&head>26&&head<36))return;
  const point=(a,n)=>[east.c[0]+wx*a-wz*(n-rise),east.c[1]+wz*a+wx*(n-rise)];
  const yaw=-Math.atan2(wz,wx),height=6.25,deep=9.52,side=7.77,stop=20.21+3.17;
  // Southeast directory, not a door. Location and dimensions estimated
  // from the chamfer, the first column and opposite-side street view.
  // https://www.bellesalle.co.jp/shisetsu/tokyo/bs_akihabara/
  // https://static.bizpa.net/images/d9f2af86eb279fee5ad09646cfcb34d3cb44421a8c9115eb1d2c29e7d0d6cb0a.jpg?width=700
  // https://www.kencorp.co.jp/images/office/building/159487/bldg_159487_p1.jpg
  // https://www.jalan.net/jalan/img/8/spot/0228/KXL/guide000000228236_1.jpg
  // Undated photographs checked 2026-12-28. No live Street View survey.
  const width=1.46,thick=.2,tall=2.48,foot=.12;
  const [sx,sz]=point(bevel*.5+.46,rise*.5+.46);
  const angle=Math.atan2(south.a[1]-east.c[1],east.c[0]-south.a[0]);
  const cos=Math.cos(angle),sin=Math.sin(angle);
  function directory({T,parent,base}){
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=832;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#101634';ctx.fillRect(0,0,512,444);
    ctx.fillStyle='#080b16';ctx.fillRect(0,444,512,388);
    ctx.fillStyle='#596274';ctx.fillRect(0,442,512,2);
    ctx.fillStyle='#f6f6ef';
    ctx.font='bold 61px "Hiragino Sans","Yu Gothic",sans-serif';
    ctx.fillText('ベルサール',28,92);
    ctx.fillText('秋葉原',28,168);
    ctx.font='bold 26px "Hiragino Sans","Yu Gothic",sans-serif';
    ctx.fillText('イベントホール・貸会議室',84,354,401);
    ctx.fillText('住友不動産ベルサール',84,392,401);
    ctx.fillStyle='#d4ab41';
    ctx.beginPath();ctx.moveTo(49,345);ctx.lineTo(71,367);
    ctx.lineTo(49,389);ctx.lineTo(27,367);ctx.fill();
    const print=new T.CanvasTexture(canvas);
    print.colorSpace=T.SRGBColorSpace;
    const face=new T.MeshBasicMaterial({map:print});
    const casing=new T.MeshStandardMaterial({color:0x151926,roughness:.54});
    // Use the outward box face itself for lettering. No second skin.
    const body=new T.Mesh(new T.BoxGeometry(width,tall-foot,thick),
      [casing,casing,casing,casing,face,casing]);
    body.rotation.y=angle;
    body.position.set(sx,base+.05+(foot+tall)/2,sz);
    body.geometry.addEventListener('dispose',()=>print.dispose());
    parent.add(body);
  }
  const columns=[[4.14,4.45],[4.14,11.65]];
  for(let j=0;j<6;j++)columns.push([10.6+j*(end-11.55)/5,.86]);
  const inApron=(a,n)=>a>=0&&n>=0&&a<=end&&n<=stop&&
    a/bevel+n/rise>=1&&(a<side||n<deep);
  // A documented open-day configuration, not a permanent office entry.
  // https://www.bellesalle.co.jp/shisetsu/examples/entertainment/case1155/
  // https://www.bellesalle.co.jp/download/bs_akihabara/ (no 1F chair stock)
  // Conservative rectangle inside the hall. Operable east bays parked
  // against their returns. No public route into the loading or lift core.
  const id='bellesalle-47072151',entryId=id+'-east';
  const title=(en,ja,es,zh)=>placeLanguage==='ja'?ja:placeLanguage==='es'?es:placeLanguage==='zh'?zh:en;
  const name=title('Belle Salle Akihabara','ベルサール秋葉原','Belle Salle Akihabara','秋叶原贝尔萨露');
  const room=title('Event hall','イベントホール','Sala de eventos','活动大厅');
  const westEnd=side+28.69,northEnd=deep+17.04,mid=(deep+stop)/2,clear=4.8;
  const near=mid-clear/2,far=mid+clear/2;
  if(westEnd+.25>=end||northEnd+.25>=head)return;
  const [dx,dz]=point(side,mid);
  const gate={id:entryId,x:dx,z:dz,normal:yaw-Math.PI/2,length:clear,primary:true};
  // The existing construction axes point west and north. Display east to
  // the right and south down in both maps, with a single 180-degree turn.
  const bounds=[],obstacles=[],footprints=[];
  const plan={building:id,id:'1',floorLabel:'1F',revision:2,y:0,partial:true,estimated:true,
    source:'https://www.bellesalle.co.jp/wp-content/uploads/akihabara_plane_1f.pdf',
    trainingEligible:false,rooms:[{id:'hall',kind:'hall',name:room,x:0,z:0,w:westEnd-side,d:northEnd-deep}],
    features:[{id:entryId,kind:'exit',name:title('Chuo-dori','中央通り','Chuo-dori','中央通'),
      x:westEnd-side,z:northEnd-mid,outdoors:true,publicEntry:true,to:[]}],
    doors:[[westEnd-side,northEnd-mid,0,clear]],windows:[],screens:[],furniture:[],cuts:[],stairs:[],lifts:[],
    obstacles,footprints};
  const plans=[plan],fixtures=[];
  for(const a of [side+5,side+14.35,westEnd-5])for(const n of [deep+4,northEnd-4])fixtures.push([a,n]);
  let floor,datum;
  const hall=(a,n)=>a>=side&&a<=westEnd&&n>=deep&&n<=northEnd;
  const occupied=(a,n,solids=bounds)=>solids.some(([x,,z,w,,d])=>Math.abs(x-a)<w/2&&Math.abs(z-n)<d/2);
  function contact(a,n,w,d,h=height-.05){
    bounds.push([a,0,n,w,h,d]);
    obstacles.push([westEnd-a,0,northEnd-n,w,h,d]);
    const l=Math.max(side,a-w/2),r=Math.min(westEnd,a+w/2),f=Math.max(deep,n-d/2),t=Math.min(northEnd,n+d/2);
    if(l<r&&f<t)footprints.push({kind:'partition',points:[[l,f],[r,f],[r,t],[l,t]].map(([x,z])=>[westEnd-x,northEnd-z])});
  }
  contact(side,(deep+near)/2,.17,near-deep);
  contact(side,(far+northEnd)/2,.17,northEnd-far);
  contact((side+westEnd)/2,deep,westEnd-side,.17);
  contact(westEnd,(deep+northEnd)/2,.2,northEnd-deep);
  contact((side+westEnd)/2,northEnd,westEnd-side,.2);
  for(const n of [near-.24,far+.24])contact(side+.69,n,1.2,.48,2.82);
  const partitions=bounds.slice();
  // Operator 1F school layout, two chairs per hired desk, reduced density.
  // https://www.bellesalle.co.jp/wp-content/uploads/akihabara_h_1f_s2.jpg
  // Leave the entire 4.8 m gateway projected through the room.
  const desks=[],chairs=[];
  function fitting(list,a,n,w,h,d){
    list.push([a,n,w,h,d]);
    bounds.push([a,0,n,w,h,d]);
    obstacles.push([westEnd-a,0,northEnd-n,w,h,d]);
    plan.furniture.push([westEnd-a,northEnd-n,w,d]);
  }
  for(const a of [14,17.4,20.8,24.2,27.6])for(const n of [11.55,13.2,19.75,21.48,23.21]){
    fitting(desks,a,n,.54,.74,1.6);
    for(const s of [-.4,.4])fitting(chairs,a-.72,n+s,.53,.86,.46);
  }
  fitting(desks,32,20.2,.54,.74,1.6);
  const approach=[];
  function slope(a,n){
    for(const [l,r,p,q] of approach)if(n>=l&&n<=r){
      const f=(n-l)/(r-l),t=-a/1.8;
      return floor+(p-floor)*Math.max(0,t-f)+(q-floor)*Math.min(t,f);
    }
  }
  b.name=name;
  Object.assign(art,{id,name,door:gate,entryId,plans,edgeHall:true,approach:5.6,pitch:-.09,
    components:[{id:'east',glass:true,lightSource:false},...fixtures.map(([a,n],i)=>{
      const [x,z]=point(a,n);
      return {id:'strip'+i,glass:false,lightSource:true,light:{position:[x,height-.16,z],
        color:'#fff4df',kind:'lamp',floorId:'1',control:'always',groupId:id}};
    })],
    // The striped forecourt belongs to this mounted venue, not to a
    // nearby shop pin. Never claim the public sidewalk or upper floors.
    outdoorTitleAt(x,z,feet){
      if(floor==null||!Number.isFinite(feet)||feet<floor-.35||feet>floor+1.4||
         Math.abs(x-dx)>60||Math.abs(z-dz)>60)return;
      const a=west([x,z]),n=north([x,z]);
      if(inApron(a,n)&&!hall(a,n))return name;
    },
    walkAt(x,z){
      if(floor==null)return;
      const a=west([x,z]),n=north([x,z]);
      if(a<0&&a>=-1.8)return slope(a,n);
      if(hall(a,n)||inApron(a,n))return floor;
    },
    mapAt(x,z,y){
      if(floor==null||!Number.isFinite(y)||Math.abs(y+datum-floor)>1.45)return;
      const a=west([x,z]),n=north([x,z]);
      if(a<=side||!hall(a,n)||occupied(a,n,partitions))return;
      return {id:'1',building:id,name,plans,room,x:westEnd-a,z:northEnd-n,obstacles,planAngle:Math.PI-yaw,
        partial:true,trainingEligible:false,outline:true};
    }});
  art.blockedAt=(x,z)=>{
    if(Math.abs(x-east.c[0])>65||Math.abs(z-east.c[1])>65)return false;
    if(Math.abs((x-sx)*cos-(z-sz)*sin)<=width/2&&
       Math.abs((x-sx)*sin+(z-sz)*cos)<=thick/2)return true;
    const p=[x,z],a=west(p),n=north(p);
    if(occupied(a,n))return true;
    if(hall(a,n))return false;
    if(inApron(a,n))return columns.some(([u,v])=>Math.abs(a-u)<.75&&Math.abs(n-v)<.75);
    let hit=false;
    const ring=b.rim[0];
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [u,v]=ring[i],[s,t]=ring[j];
      if((v>z)!==(t>z)&&x<u+(s-u)*(z-v)/(t-v))hit=!hit;
    }
    return hit;
  };
  art.splitContact=i=>openEdges.has(i);
  art.interior=(house,{box,store,offset,solid,parent,T,ground,tri})=>{
    const base=house.base;
    function block(a,n,y,w,d,h,c,role){
      const [x,z]=point(a,n);
      box(x,base+y,z,w,h,d,yaw,c,role);
    }
    function hit(a,n,w,d,lo,hi,kind="wall"){
      if(!store)return;
      const [x,z]=point(a,n);
      store.add(solid(x+offset.x,z+offset.z,w/2,d/2,yaw,offset.y+base+lo,offset.y+base+hi,kind));
    }
    // Construct the directory and its contact together, even on split elevations.
    if(parent&&T)directory({T,parent,base});
    box(sx,base+.05+foot/2,sz,width,foot,thick,angle,'#8b8b88');
    if(store)store.add(solid(offset.x+sx,offset.z+sz,width/2,thick/2,angle,
      offset.y+base+.05,offset.y+base+.05+tall,'smooth',{noGrip:true}));
    // Retain the complete upper envelope above the piloti, including split edges.
    if(store)for(const i of openEdges){
      const r=house.rim[0],p=r[i],q=r[(i+1)%r.length];
      store.add(solid(offset.x+(p[0]+q[0])/2,offset.z+(p[1]+q[1])/2,len(p,q)/2,.12,
        -Math.atan2(q[1]-p[1],q[0]-p[0]),offset.y+base+height,offset.y+house.eave));
    }
    const iron='#272a30',edge='#53585c';
    // A single family of stripes wraps both street faces. Trim each strip to
    // the bevel and use identical extents for its floor, soffit and contacts.
    const tones=['#cecac1','#969594','#dad6ce','#6a6b70','#aeada8','#e1dfda','#85858a'];
    function strip(start,finish,count){
      const pitch=(finish-start)/count;
      for(let j=0;j<count;j++){
        const a=start+(j+.5)*pitch,n0=Math.max(0,rise*(1-a/bevel)),n1=a<side?stop:deep;
        const mid=(n0+n1)/2,d=n1-n0;
        block(a,mid,-.105,pitch,d,.31,tones[(j+count)%tones.length]);
        block(a,mid,height+.12,pitch,d,.24,'#999389');
        if(j%3===0)block(a,mid,height-.012,.038,d,.024,iron);
        hit(a,mid,pitch,d,-.26,.05,'roof');
        hit(a,mid,pitch,d,height,height+.24);
      }
    }
    strip(0,side,22);
    strip(side,end,Math.round((end-side)/.36));
    for(const [a,n] of columns){
      block(a,n,(height+.05)/2,1.5,1.5,height-.05,iron);
      block(a,n,.15,1.52,1.52,.2,edge);
      hit(a,n,1.5,1.5,.05,height);
    }
    floor=base+.05;datum=ground(dx,dz);
    house.doors.push({...gate,y:floor});
    const [ox,oz]=point(0,0);
    bindVisitSlab(ground,parent,[ox,oz,wx,-wz],[[0,side,-stop,-rise],[side,westEnd,-northEnd,-deep]]);
    // A continuous sill across the street face of the piloti, exact
    // piecewise triangle samples for collision and walking in either direction.
    approach.length=0;
    const corner=(a,n,h)=>{const [x,z]=point(a,n);return [x,h,z];};
    for(let i=0;i<16;i++){
      const l=mid-3.2+i*.4,r=mid-3.2+(i+1)*.4;
      const p=ground(...point(-1.8,l))+.025,q=ground(...point(-1.8,r))+.025;
      approach.push([l,r,p,q]);
      const A=corner(0,l,floor),B=corner(-1.8,l,p),C=corner(-1.8,r,q),D=corner(0,r,floor);
      tri(A,B,C,tones[i%7]);tri(A,C,D,tones[i%7]);
      const [x,z]=point(-.9,(l+r)/2);
      if(store)store.add(solid(x+offset.x,z+offset.z,.9,.2,yaw,offset.y+Math.min(floor,p,q)-.15,
        offset.y+Math.max(floor,p,q),'roof',{sampleTop:(u,v)=>{
          const t=[u-offset.x,v-offset.z];return offset.y+(slope(west(t),north(t))??floor);
        }}));
    }
    const A=(side+westEnd)/2,N=(deep+northEnd)/2,W=westEnd-side,D=northEnd-deep;
    block(A,N,-.105,W,D,.31,'#595b60');
    hit(A,N,W,D,-.26,.05,'roof');
    block(A,N,height+.12,W,D,.24,'#37383d');
    hit(A,N,W,D,height,height+.24);
    // Black modular wall returns and exposed dark ceiling. Replace the
    // solid backing with flush panels. No second coplanar surface.
    for(let i=0;i<12;i++)block(westEnd,deep+(i+.5)*D/12,3.15,.2,D/12,6.2,i%2?'#2c3036':'#35383d');
    for(let i=0;i<20;i++)block(side+(i+.5)*W/20,northEnd,3.15,W/20,.2,6.2,i%2?'#34383d':'#292d32');
    for(let i=1;i<6;i++)block(A,deep+i*D/6,height-.15,W,.09,.08,iron);
    // Temporary presentation surface on the west return. Mounted above head height.
    block(westEnd-.13,mid,4.05,.06,6.8,3.92,iron);
    block(westEnd-.17,mid,4.05,.02,6.48,3.64,'#dedfdc');
    for(const [a,n,w,h,d] of desks){
      block(a,n,.05+h-.022,w,d,.044,'#dcdad3');
      block(a+.22,n,.57,.038,d-.12,.27,'#565c63');
      for(const s of [-.68,.68]){
        block(a,n+s,.43,.056,.055,.65,edge);
        block(a,n+s,.078,.5,.055,.056,iron);
      }
    }
    const seatMatrix=new T.Matrix4(),seatScale=new T.Vector3(.46/2.78,.46/.52,1);
    for(const [a,n,w,h,d] of chairs){
      block(a,n,.47,.45,d,.08,'#343d4b');
      block(a-.23,n,.69,.07,d,.44,'#384252');
      for(const s of [-.17,.17])block(a,n+s,.24,.32,.037,.38,iron);
      if(!store)continue;
      const [x,z]=point(a,n);
      // +a is west. Limit Sit to the chair side of the desk and use
      // the indoor return-to-approach path in benches.js on stand.
      addBench(parent,seatMatrix.makeRotationY(yaw+Math.PI/2).scale(seatScale)
        .setPosition(x,floor,z),offset,{get inside(){
          const p=G.player?.pos;
          if(!p)return false;
          const dx=p.x-offset.x-x,dz=p.z-offset.z-z;
          return Math.abs(dx)<1.6&&Math.abs(dz)<1.6&&dx*wx+dz*wz<.43;
        }});
    }
    for(const [a,,n,w,h,d] of bounds)hit(a,n,w,d,.05,.05+h,'smooth');
    const root=new T.Group();
    root.position.set(ox,base,oz);root.rotation.y=yaw;parent.add(root);
    const geo=new T.BoxGeometry(1,1,1);
    const glass=new T.MeshStandardMaterial({color:0x97c0ca,transparent:true,opacity:.26,
      depthWrite:false,roughness:.19,metalness:.16});
    function pane(a,n,y,w,d,h){
      const m=new T.Mesh(geo,glass);m.position.set(a,y,n);m.scale.set(w,h,d);root.add(m);
    }
    for(const [a,n] of fixtures){
      block(a,n,height-.095,3.6,.24,.13,LANTERN);
      const light=new T.PointLight(0xfff4df,68,12,2);
      light.position.set(a,height-.16,n);root.add(light);
    }
    for(let j=1;j<10;j++)block(side+W*j/10,N,height-.055,.055,D,.11,iron);
    for(const n of [near-.24,far+.24])for(const k of [-1,1]){
      const v=n+k*.115;
      pane(side+.69,v,1.46,1.12,.045,2.66);
      for(const a of [side+.11,side+1.27])block(a,v,1.46,.04,.09,2.82,edge);
      for(const y of [.09,2.83])block(side+.69,v,y,1.12,.09,.08,iron);
    }
    block(side,mid,2.94,.17,clear,.14,iron);
    pane(side,mid,4.63,.04,clear,3.24);
    hit(side,mid,.17,clear,2.87,height);
    const covers=G.sys.rainCovers??=new Map();
    covers.set(root,[{x:A,z:N,w:W,t:D,bottom:-.2,top:height+.24},
      {x:side/2,z:(rise+stop)/2,w:side,t:stop-rise,bottom:-.2,top:height+.24},
      {x:(side+end)/2,z:deep/2,w:end-side,t:deep,bottom:-.2,top:height+.24}]);
    parent.addEventListener('removed',function release(){
      parent.removeEventListener('removed',release);covers.delete(root);
      for(const m of root.children)if(m.isLight)m.dispose?.();
      glass.dispose();
    });
    // Keep the north return to the separately controlled building entrance.
    function screen(a,n,length,across,clearGlass=false){
      const bays=Math.round(length/1.24),step=length/bays;
      function member(u,y,w,h,d,c,role){
        block(a+(across?u:0),n+(across?0:u),y,across?w:d,across?d:w,h,c,role);
      }
      for(let j=0;j<bays;j++){
        const t=(j+.5)*step;
        if(clearGlass)pane(a+(across?t:0),n+(across?0:t),3.15,across?step-.075:.04,across?.04:step-.075,6.2);
        else member(t,3.15,step-.075,6.2,.08,j%3?'#334347':'#3c4b50','pane');
        member(j*step,3.15,.075,6.2,.17,edge);
      }
      member(length,3.15,.075,6.2,.17,edge);
      for(const y of [.13,2.87,6.16])member(length/2,y,length,.1,.16,iron);
      if(!clearGlass)hit(a+(across?length/2:0),n+(across?0:length/2),across?length:.17,across?.17:length,-2,height);
    }
    screen(side,deep,W,true,true);
    screen(westEnd,deep,end-westEnd,true);
    screen(side,deep,near-deep,false,true);
    screen(side,far,northEnd-far,false,true);
    screen(0,stop,side,true);
    screen(0,stop,head-stop,false);
  };
  art.drawElevation=(house,kit)=>{
    if(!openEdges.has(kit.i))return false;
    const span=art.faces.get(kit.i);
    if(!span)return true;
    // Keep the original curtain wall and parapet. Clip their low backing
    // and trim at the soffit instead of drawing across the new passages.
    const {a,c,face}=span,L=len(a,c);
    const {band}=surface(...a,(c[0]-a[0])/L,(c[1]-a[1])/L,kit);
    function upper(u,y,d,w,h,t,colour){
      const lo=Math.max(height,y-h/2),hi=y+h/2;
      if(hi>lo)band(u,kit.base+(lo+hi)/2,d,w,hi-lo,t,colour);
    }
    art.site.paint({block:upper,l:L,H:kit.top-kit.base,face,door:art.site.door*L});
    if(face===0){
      const u=(head-stop)/2;
      band(u,kit.base+3.36,.8,3.38,.22,1.6,'#272a30');
      for(const sign of [-1,1]){
        band(u+sign*1.43,kit.base+1.64,.12,.13,3.28,.2,'#687274');
        band(u+sign*.63,kit.base+1.39,.15,1.21,2.7,.08,'#354f56');
      }
    }
    return true;
  };
}

// Shimura Musen, Sotokanda 1-12-2, OSM way 80511955.
// http://www.shimura-musen.co.jp/ and https://akiba.or.jp/store/s023
// Estimated upper window spacing. Preserve the shared sidewalk and inner return.
function shimura80511955(){
  return {way:80511955,levels:6,height:20.4,colour:'#b29c84',
    rear:[35.6993767,139.7716277],door:.775,trim:'#53423c',doorPaint:'#293335',
    fronts:[
      [[35.6993386,139.7715410],[35.6994082,139.7715474]],
      [[35.6993963,139.7717466],[35.6993697,139.7717441]]
    ],paint:paintShimura};

  function paintShimura({block:b,l,H,face,door}){
    const west=face===0,m=l/2,bronze='#544841',sand='#d4ba91',
      ochre='#ca8a30',glass='#405158',steel='#999994',ink='#332e2e';
    // Both local axes run from viewer right to left. Positive depth faces out.
    const row=(y,d,h,t,c)=>b(m,y,d,l-.04,h,t,c);
    const pitch=(H-4.2)/5;
    for(let k=0;k<5;k++){
      const y=4.2+(k+.5)*pitch;
      if(west){
        row(y,.035,pitch-.02,.08,ochre);
        const span=l-.54,w=span/3;
        for(let j=0;j<3;j++){
          const x=.27+w*(j+.5);
          b(x,y,.099,w-.07,pitch*.61,.064,
            ['#414d50','#596668','#697271'][(k+j)%3]);
          b(x,y,.15,.046,pitch*.61,.05,steel);
        }
        row(y-pitch*.31,.139,.07,.16,bronze);
      }else{
        // Rear upper floors unseen. Retain plain host wall.
        if(k===0)row(4.25,.08,.1,.19,steel);
      }
    }
    // Front and back coping, inside the footprint with a small drip edge.
    row(H+.085,-.085,.17,.26,bronze);
    row(H+.19,-.085,.05,.31,steel);
    if(west){
      for(const x of [.12,l-.12])b(x,H/2,.116,.2,H,.18,ochre);
      const split=l*.59;
      b(split/2,1.49,.06,split-.34,2.98,.12,glass);
      for(let i=1;i<4;i++)b(.17+i*(split-.34)/4,1.48,.16,.055,2.96,.1,steel);
      b(split/2,3.53,.13,split-.24,1.06,.22,'#d6d5cc');
      b(split/2,3.01,.32,split-.24,.12,.55,'#a9a69a');
      b((split+l)/2,2.09,.065,l-split,4.18,.14,ochre);
      b(door,1.5,.163,2.18,3,.1,bronze);
      b((split+l)/2,3.58,.19,l-split-.14,1.02,.12,sand);
      b(door,2.96,.51,2.28,.16,.92,'#704c43');
      for(const s of [-1,1])b(door+s*.54,2.8,.67,.105,.16,.11,'#e6ce96');
      row(4.16,.25,.085,.49,'#356055');
      // Small freestanding menu on the north jamb, clear of the door.
      const x=l-.48;
      b(x,.65,.51,.53,.76,.08,ink);
      b(x,.65,.56,.45,.68,.03,sand);
      for(const s of [-1,1])b(x+s*.205,.16,.51,.04,.32,.06,ink);
    }else{
      row(2.06,.06,4.12,.13,sand);
      const x=.48*l,w=.61*l;
      b(x,1.37,.16,w+.16,2.74,.11,bronze);
      for(const s of [-1,1])b(x+s*w/4,1.21,.24,w/2-.05,2.32,.07,
        s<0?'#314144':'#c4c5bb');
      b(x,2.57,.24,w,.21,.07,'#d6d3c6');
      b(.081*l,1.63,.17,.13*l,.69,.06,ink);
      b(x,.065,.29,w+.13,.13,.56,steel);
    }
  }
}

function sotokanda89181572({block,l,H,door,face}){
  if(face!==0 || door==null)return;
  const m=l/2, pitch=(H-4.2)/4;
  const stone='#d2cdc1',jamb='#aaa69e',ink='#29292e',orange='#dd713f';
  // Storefront returns frame the inset door supplied by streetWall.
  block(m,H/2,.026,l,H,.066,stone);
  for(const side of [-1,1]){
    const end=side<0?0:l, start=door+side*.95;
    const width=Math.abs(end-start)-.24, x=start+side*width/2;
    block(x,1.39,.12,width,2.78,.12,ink);
    block(x,1.42,.192,width-.16,2.52,.044,'#394849');
    block(x,1.39,.24,.065,2.72,.08,ink);
    block(x,.14,.26,width,.26,.12,'#444146');
    block(end-side*.12,1.4,.19,.23,2.8,.35,jamb);
  }
  block(l*.19,1.49,.30,.77,1.04,.06,'#c3ae8e');
  block(l*.19,1.81,.35,.65,.19,.05,'#a65036');
  block(m,2.94,.53,l-.1,.15,1.02,ink);
  block(m,2.84,1.01,l-.1,.17,.08,'#39383c');
  // Two recessed groups on each floor. Narrower upper openings.
  for(let j=0;j<4;j++){
    const floor=4.2+j*pitch,y=floor+pitch*.58;
    const w=l*(j<2?.442:.405), h=pitch*.54;
    block(m,floor,.091,l-.04,.115,.12,jamb);
    for(const s of [-1,1]){
      const x=m+s*(w/2+.15);
      block(x,y,.082,w,h,.078,'#807f79');
      block(x,y,.133,w-.15,h-.14,.034,
        ['#576261','#47575c','#526069','#384b54'][j]);
      for(const k of [-1,1])block(x+k*w/6,y,.17,.046,h,.055,jamb);
      block(x,y-h/2,.18,w+.06,.085,.21,'#bbb7ad');
    }
  }
  // Abstract bowl and bars, no copied lettering.
  for(const y of [3.62,4.2+2*pitch+.04]){
    const w=l*.871,x=m+w*.33;
    block(m,y,.24,w,1.06,.26,ink);
    block(m,y-.43,.39,w-.21,.052,.055,orange);
    for(let k=0;k<3;k++){
      block(x,y+.19-k*.126,.4,.8-.2*k,.105,.07,orange);
      block(m+w*(.17-k*.11),y+.055,.4,.48,.43,.07,orange);
    }
    block(m-w*.285,y-.04,.4,w*.31,.155,.07,orange);
  }
  block(m,4.2+pitch,.24,l*.65,.65,.16,'#ba5637');
  for(const s of [-1,1])block(m+s*l*.14,4.2+pitch,.34,l*.19,.115,.06,'#e4d5b8');
  // Existing flat roof. Cap returns 32 cm behind its front edge.
  block(m,H-.22,.085,l,.37,.15,stone);
  block(m,H+.05,-.08,l,.12,.48,'#95938d');
}

// Kitabayashi Building, west elevation. OSM way 89181577, six-corner
// footprint. Upper graphics abstracted, divisions and door estimated.
// https://www.superpotato.com/shop/akihabara/
// Retain the existing street paving and rear step.
function kitabayashi89181577(){
  const ink='#292931', metal='#56545a', glass='#344952', trim='#827e78';
  const sw=[35.6993427,139.7706570], nw=[35.6994052,139.7706634];
  function paint({block,l,H,face,door}){
    if(face!==0 || door==null)return;
    // x from south jamb towards north. Keep stock door hardware clear.
    const b=(x,y,d,w,h,t,c)=>block(x*l,y,d,w*l,h,t,c);
    const sea='#3f989a', sun='#dcb654', red='#ae4844';
    b(.5,H/2,.025,.99,H,.05,ink);
    for(const x of [.031,.969])b(x,H/2,.105,.045,H,.15,metal);
    b(.648,1.39,.091,.635,2.74,.07,glass);
    for(const x of [.327,.535,.751,.951])b(x,1.38,.156,.014,2.76,.086,trim);
    b(.646,.21,.16,.623,.39,.08,metal);
    b(.649,2.93,.49,.676,.18,.96,sea);
    b(.649,2.715,.959,.676,.31,.07,'#327a80');
    b(.649,2.59,1.004,.665,.038,.032,'#a0c3b4');
    b(.156,3.12,.185,.245,.54,.19,sun);
    for(const x of [.103,.156,.209])b(x,3.12,.30,.031,.24,.05,red);
    // Shallow blue-grey panes, inset visually behind thick dark reveals.
    const bank=(y,h,n,c)=>{
      b(.5,y,.087,.852,h+.22,.064,metal);
      const pitch=.824/n;
      for(let i=0;i<n;i++)b(.088+pitch*(i+.5),y,.135,pitch-.014,h,.042,c);
      b(.5,y-h/2-.074,.17,.87,.104,.18,ink);
    };
    bank(4.56,1.88,6,'#526571');
    b(.407,4.56,.194,.36,1.53,.054,'#87959a');
    for(let i=0;i<4;i++)b(.28+.082*i,4.78,.237,.048,.36,.04,'#384969');
    // Abstract stepped print across two rows, no borrowed graphics.
    bank(8.29,2.47,6,glass);
    bank(11.16,2.47,6,'#303942');
    for(const [x,y,w,h,c] of [
      [.61,7.94,.53,1.65,sun],[.79,9.47,.17,1.37,sea],
      [.53,9.02,.17,1.53,red],[.317,10.33,.185,1.18,'#46698b'],
      [.67,10.71,.107,.63,sun],[.421,7.83,.128,.59,sea]
    ])b(x,y,y<7.9 ? .348 : c===red ? .287 : .226,w,h,.05,c);
    bank(H-1.65,1.29,6,'#424249');
    for(let i=0;i<6;i++)b(.157+i*.1372,H-1.65,.202,.109,.98,.05,i%2?sun:'#c69d49');
    b(.5,H-.135,.13,.998,.27,.29,metal);
  }
  return {way:89181577,corners:6,span:[6.6,7.3],levels:5,height:16.6,colour:'#494649',
    rear:[35.6993329,139.7708312],fronts:[[sw,nw]],door:.156,
    trim,doorPaint:'#30414b',paint};
}

// Tsukumo Reuse, west frontage from the September 2020 opening.
// https://akiba.keizai.biz/headline/4639/ and OSM way 1481439623.
// Mapped 5.05 m, decoded vector width 5.36 m. Allow ±0.35 m.
// Two sales floors documented. Overall height and upper glazing estimated.
function reuse1481439623() {
  const ink='#29363b', trim='#b6c2bc', aqua='#138f90', glass='#344b54';
  return {
    way:1481439623,corners:4,span:[4.7,5.4],witness:[35.6994478,139.7708041],
    fronts:[[[35.6994129,139.7706580],[35.6994582,139.7706630]]],
    rear:[35.6994026,139.7707990],door:.60,levels:2,height:7.6,
    colour:'#797e7c',trim,doorPaint:glass,
    paint({block:b,l,H,face,door}) {
      if(face!==0 || door==null) return;
      const m=l/2;
      b(m,2.43,.065,l,4.86,.13,ink);
      for(const [x,w] of [[.214*l,1.55],[.868*l,.62]]) {
        b(x,1.48,.15,w,2,.08,glass);
        b(x,.45,.21,w,.1,.2,trim);
        b(x,2.09,.21,w,.055,.07,ink);
        b(x,.91,.23,.68*w,.23,.04,'#998044');
      }
      for(const x of [.04*l,.96*l]) b(x,1.46,.24,.16,2.92,.24,'#53605d');
      b(m,3.12,.54,l-.04,.13,.96,aqua);
      b(m,2.99,.96,l-.04,.24,.09,'#126c71');
      b(m,3.18,.99,l-.05,.045,.06,trim);
      b(m,4.02,.18,l-.62,.94,.13,aqua);
      for(let j=-3;j<=3;j++)
        b(m+j*.45,4.02,.27,.32,j%2?.22:.34,.045,'#dae6d9');
      for(const x of [.27*l,.73*l]) {
        b(x,5.86,.06,1.84,1.7,.12,ink);
        b(x,5.86,.14,1.68,1.52,.06,glass);
        b(x,5.86,.2,.065,1.54,.08,trim);
        b(x,5.04,.18,1.88,.085,.32,'#99a29e');
      }
      b(m,H-.22,.09,l,.19,.24,ink);
      b(m,H+.055,-.21,l-.16,.11,.18,trim);
    }
  };
}

const akiba=[
  reuse1481439623(),
  kitabayashi89181577(),
  // Sotokanda 1-11-8, OSM way 89181572. Estimated dark sign-era elevation.
  // https://stores.yoshinoya.com/yoshinoya/spot/detail?code=ysn_061319
  // https://hitosara.com/0031117372/photo/gaikan/
  {
    way:89181572,levels:5,height:17.8,colour:'#c7c1b7',
    door:.54,trim:'#514f4b',doorPaint:'#435456',paint:sotokanda89181572,
    rear:[35.6993599,139.7710353],
    fronts:[[[35.6994197,139.7711553],[35.6993509,139.7711468]]]
  },
  shimura80511955(),
  sumitomo47072151(),
  // Sotokanda 1-11-7. Two street faces meet at a narrow corner.
  // https://shop.e-daikoku.com/info/spot/detail?code=0000000102
  // End the diagonal before the short return. Upper levels are estimated.
  {way:89181597,endTolerance:.28,fronts:[[[35.6995805,139.7711151],[35.6995217,139.7711677]],
      [[35.6995844,139.7710635],[35.6995805,139.7711151]]],rear:[35.6995254,139.7710568],
    levels:5,height:16.5,colour:'#948879',door:.36,trim:'#90462c',doorPaint:'#586362',
    paint({block:b,l,H,face}){
      const ink='#302d32',orange='#d46531',cream='#ead5aa',iron='#544e50';
      const m=l/2,w=l-.16;
      b(m,H-.13,.06,w,.26,.19,iron);
      b(m,H-.31,.05,w,.09,.15,cream);
      b(m,1.49,.055,w,2.98,.14,orange);
      if(face){
        b(m,1.46,.14,w*.78,2.62,.07,'#a34529');
        b(m,1.51,.19,w*.67,1.88,.06,'#c27a54');
        for(let j=0;j<4;j++){
          const h=(H-3.95)/4,y=3.45+(j+.5)*h;
          b(m,y,.04,w*.82,h*.68,.12,iron);
          for(const s of [-1,1])b(m+s*w*.19,y,.12,w*.35,h*.59,.055,j%2?'#42545a':'#495859');
          b(m,y-h*.36,.115,w*.86,.12,.24,'#b6a690');
        }
      }else{
        // Matte frosted sidelight, central pier and divided exchange counter.
        const x=.728*l,g=.25*l;
        b(l*.163,1.39,.14,.097*l,2.62,.08,'#75807b');
        b(l*.51,1.49,.145,.126*l,2.58,.09,'#ad4526');
        b(l*.51,1.8,.2,.093*l,.86,.055,cream);
        b(l*.51,1.8,.24,.059*l,.45,.045,ink);
        b(x,1.39,.15,g,2.51,.13,iron);
        for(const s of [-1,1]){
          b(x+s*g*.242,1.66,.225,g*.46,1.14,.05,'#38494b');
          b(x+s*g*.242,.63,.225,g*.46,.72,.05,'#586464');
        }
        b(x,1.055,.315,g+.07,.095,.33,'#bdafa0');
        b(x,.21,.24,g,.19,.13,'#b1a798');
        for(let i=-1;i<=1;i++)b(x+i*g*.32,2.43,.24,g*.29,.27,.045,i?cream:'#bd8553');
        const top=H-3.1;
        b(m,top+1.23,.03,.79*w,1.83,.1,ink);
        for(let i=-1;i<=1;i++)b(m+i*w*.25,top+1.23,.098,.231*w,1.62,.045,'#414e53');
        b(m,top+2.36,.22,w*.9,.17,.52,'#ac9e89');
        // Offset exchange symbols on stepped boards. No copied logos.
        for(const [lo,hi,d,c] of [[3.45,6.6,.21,orange],[6.86,10.02,.16,'#98566a'],[10.2,top,.16,'#536786']]){
          const y=(lo+hi)/2,h=hi-lo;
          b(m,y,d,w*.965,h,.18,ink);
          b(m,y,d+.116,w*.936,h-.17,.07,c);
          for(const s of [-1,1]){
            b(m+s*w*.158,y+s*.154*h,d+.17,w*.43,.108*h,.05,cream);
            b(m+s*w*.345,y+s*.099*h,d+.171,w*.055,.206*h,.05,cream);
          }
        }
        for(let i=-2;i<=2;i++){
          const a=m+i*w*.185;
          b(a,6.69,.38,.065,.11,.5,iron);
          b(a,6.58,.63,.23,.18,.23,ink);
        }
      }
      // Daikokuya corner, not the neighboring Comic ZIN pin. Short
      // head fascia under the sign boards, relief fitted to the jambs.
      // https://shichi.e-daikoku.com/images/shop/akihabara/route/jr5.jpg
      // https://www.e-daikoku.com/images/corporate-outline/shop-s_akihabara.jpg
      b(m,3.0275,.08,w,.335,.16,'#99462d');
      b(m,3.015,.178,w,.31,.036,orange);
      b(m,2.9,.203,w,.047,.014,cream);
    }},
  {way:89181593,levels:7,height:24.6,colour:'#52484b',door:.31,paint:mitsuwa,
    rear:[35.6995147,139.7708135],
    fronts:[[[35.6996121,139.7706754],[35.6996022,139.7708229]],
            [[35.699525,139.7706644],[35.6996121,139.7706754]]]},
  // Seven above-ground floors per Ken Corp, Sotokanda 1-11-6.
  // https://www.kencorp.co.jp/office/properties/131088/
  // Height is a roof estimate. Keep upper glazing clear of the lower signs.
  {way:89181596,levels:7,height:26.9,colour:'#b4aaa0',door:.64,paint:kogure,
    rear:[35.6993603,139.7710279],
    fronts:[[[35.6995895,139.7709874],[35.6995836,139.7710566]]]}
];

function dress(data,frame,sites){
  for(const site of sites){
    const rear=frame.position(...site.rear);
    const lines=site.fronts.map(pair=>pair.map(point=>frame.position(...point)));
    const [cx,cz]=lines[0][0];
    for(const cell of data.cells.values())for(const b of cell.houses){
      if(b.lift||b.part||b.model||b.authored||b.campusArt||b.residence||
        b.rim.length!==1||Math.hypot(b.x-cx,b.z-cz)>55)continue;
      const ring=b.rim[0],reverse=winding(ring)<0;
      const near=([x,z])=>ring.some(([u,v])=>Math.hypot(u-x,v-z)<1.35);
      if(site.corners&&ring.length!==site.corners)continue;
      if(site.witness&&!near(frame.position(...site.witness)))continue;
      if(!near(rear)||!lines.every(pair=>pair.every(near)))continue;
      const faces=new Map();
      const apronEdges=site.way===47072151?new Set():null;
      let anchor,entryEdge;
      for(const [face,[[x,z],[u,v]]] of lines.entries()){
        const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length;
        const along=([a,c])=>(a-x)*dx+(c-z)*dz;
        const offset=([a,c])=>Math.abs((a-x)*dz-(c-z)*dx);
        const edges=[];
        for(let i=0;i<ring.length;i++){
          let a=ring[i],c=ring[(i+1)%ring.length];
          if(reverse)[a,c]=[c,a];
          const start=along(a),end=along(c);
          if(offset(a)>1.15||offset(c)>1.15||start< -1.2||end>length+(site.endTolerance??1.2)||end<=start)continue;
          edges.push({i,a,c,start,end});
        }
        // A mapped address can split a straight wall right at the entrance.
        edges.sort((a,b)=>a.start-b.start);
        // A short bevel can pass both endpoint tolerances. Keep a genuine
        // split in a straight wall, but never pull the doorway across a
        // diagonal return when the shared corner is the closer endpoint.
        const bevel=e=>Math.abs((e.c[0]-e.a[0])*dz-(e.c[1]-e.a[1])*dx)>
          Math.max(.36,.42*(e.end-e.start));
        const first=edges[0],last=edges.at(-1);
        if(edges.length>1&&first.c===edges[1].a&&bevel(first)&&
          Math.hypot(first.c[0]-x,first.c[1]-z)<Math.hypot(first.a[0]-x,first.a[1]-z))edges.shift();
        if(edges.length>1&&last.a===edges.at(-2).c&&bevel(last)&&
          Math.hypot(last.a[0]-u,last.a[1]-v)<Math.hypot(last.c[0]-u,last.c[1]-v))edges.pop();
        if(!edges.length||edges[0].start>1.2||edges.at(-1).end<length-1.2||
          edges.some((e,j)=>j&&edges[j-1].c!==e.a))continue;
        const a=edges[0].a,c=edges.at(-1).c;
        const owner=face?edges[0]:edges.find(e=>e.end>=site.door*length);
        if(!owner)continue;
        if(apronEdges&&face<=2)for(const e of edges)apronEdges.add(e.i);
        for(const e of edges)faces.set(e.i,e===owner?{face,a,c}:null);
        if(!face){
          const t=site.door;
          anchor={x:a[0]+t*(c[0]-a[0]),z:a[1]+t*(c[1]-a[1])};
          entryEdge=owner.i;
        }
      }
      if(!anchor)continue;
      if(site.span){
        const {a,c}=faces.get(entryEdge);
        const span=Math.hypot(c[0]-a[0],c[1]-a[1]);
        if(span<site.span[0]||span>site.span[1])continue;
      }
      Object.assign(b,{levels:site.levels,height:site.height,colour:site.colour,
        shape:'flat',tile:'#68666a',tiered:true,pitched:false,unknown:false,anchor,entryEdge,
        campusArt:{wall:streetWall,site,faces,streetEdges:new Set(faces.keys())}});
      if(apronEdges)belleSalle(b,apronEdges);
    }
  }
}

function streetWall(b,kit){
  if(kit.courtyard)return;
  const {base,wall,i}=kit;
  const {site,faces}=b.campusArt;
  const span=faces.get(i);
  if(!span)return;
  const {face,a:[x,z],c:[u,v]}=span,l=Math.hypot(u-x,v-z);
  const dx=(u-x)/l,dz=(v-z)/l;
  const {band,p}=surface(x,z,dx,dz,kit);
  const block=(a,y,d,w,h,depth,c)=>band(a,base+y,d,w,h,depth,c);
  // Normal collision pass only, once per owned face. Keep the lower
  // 2.86 m open. The camera probes this same shallow fascia envelope.
  if(site.way===89181597&&kit.store&&kit.offset&&l>.16){
    const [fx,fy,fz]=p(l/2,base+2.86,.105),o=kit.offset;
    kit.store.add(fasciaContact(o.x+fx,o.z+fz,(l-.16)/2,.105,-Math.atan2(dz,dx),
      o.y+fy,o.y+fy+.335,'smooth',{noGrip:true}));
  }
  // dress() assigns exactly one owner to the first frontage. The generic
  // shell recomputes entryEdge for each ring and clears it for shops.
  const door=face===0?site.door*l:null;
  site.paint({block,l,hasTenant:!!b.outlets?.length,H:wall-base,face,door,site,p:(a,y,d)=>p(a,base+y,d),quad:kit.quad,tri:kit.tri});
  if(door===null)return;
  const trim=site.trim||'#a6a5a0';
  block(door,1.39,.23,1.84,2.78,.12,'#191f26');
  for(const s of [-1,1]){
    block(door+s*.43,1.31,.31,.79,2.48,.06,site.doorPaint||'#344951');
    block(door+s*.84,1.35,.36,.07,2.7,.16,trim);
    block(door+s*.11,1.21,.41,.04,.57,.08,trim);
  }
  block(door,.055,.44,1.86,.11,.62,'#878683');
  b.doors.push({...b.anchor,normal:Math.atan2(dz,-dx),length:1.7,primary:true});
}

// Original pixel motifs for the illuminated boards.
function emblem(block,x,y,d,s,c,rows){
  rows.forEach((row,j)=>{
    for(const run of row.matchAll(/#+/g))
      block(x+(run.index+(run[0].length-row.length)/2)*s,y+((rows.length-1)/2-j)*s,
        d,run[0].length*s,s,.04,c);
  });
}
const heart=['.##.##.','#######','#######','.#####.','..###..','...#...'];
function mitsuwa({block,l,H,face}){
  const pitch=(H-4)/6,ink='#302d35',pink='#e67ea4';
  block(l/2,H/2,.02,l,H,.08,ink);
  const bays=face?4:6;
  for(let j=0;j<6;j++){
    const y=4+j*pitch;
    for(let k=0;k<bays;k++){
      const w=l/bays,a=(k+.5)*w;
      block(a,y+pitch*.52,.09,w-.13,pitch*.65,.08,k%2?'#514e54':'#45424c');
      block(a,y+pitch*.77,.15,w-.15,.085,.12,'#92888a');
    }
    block(l/2,y,.16,l,.17,.28,'#68595d');
    if(j<4){
      const a=face?l-1.65:1.65;
      block(a,y+pitch*.43,.2,3,1.72,.13,'#fff2ed');
      emblem(block,a,y+pitch*.43,.31,.225,pink,heart);
    }
  }
  for(let i=0;i<bays;i++){
    const w=l/bays;
    block((i+.5)*w,1.54,.105,w-.12,3.05,.1,i%2?'#263240':'#384857');
  }
  block(l/2,3.51,.26,l,.86,.56,'#181c28');
  block(l/2,3.08,.5,l,.065,.08,'#66cff5');
  for(let i=0;i<5;i++)block(l*.69+i*.27,3.54,.57,.16,.22+.09*i,.05,'#e1f5fc');
  if(face)return;
  block(.46,9.8,.61,.27,13.6,1.15,pink);
  for(let j=0;j<6;j++)block(.46,4.4+2*j,1.21,.29,.66,.09,'#fff0df');
  block(l-.84,.62,.51,1.08,1.24,.59,ink);
  block(l-.84,.78,.82,.9,.74,.05,'#71adbd');
}

function kogure({block,l,H,site}){
  const cream='#e0d8c8',red='#b02939',upper=site.levels-1,pitch=(H-3.35)/upper;
  block(l/2,H/2,.035,l,H,.08,'#272728');
  for(const x of [.16,l-.16])block(x,H/2,.22,.31,H,.43,cream);
  for(let j=0;j<upper;j++){
    const y=3.35+j*pitch;
    for(let k=0;k<4;k++)block(.36+(k+.5)*(l-.72)/4,y+pitch*.55,.12,
      (l-.72)/4-.06,pitch*.76,.07,k%2?'#494849':'#3c4140');
    block(l/2,y,.19,l-.5,.22,.24,'#7c7368');
    if(j===0||j>4)continue;
    const a=l/2,mid=y+pitch*.48;
    block(a,mid,.32,l-.74,1.63,.25,[null,'#eeeae1','#913545','#30333c','#dab456'][j]);
    emblem(block,1.28,mid,.49,.14,j===1?red:cream,j===1?
      ['#####','#...#','#...#','#...#','#...#','#####']:heart);
    for(let k=0;k<6;k++)block(2.15+k*.54,mid,.49,.38,k%2?.52:.74,.05,j===1?red:cream);
  }
  block(l*.64,3.53,.43,l*.57,.94,.47,red);
  for(let i=0;i<7;i++)block(l*.41+i*.46,3.54,.7,.31,.36,.04,cream);
  block(1.03,1.45,.22,1.21,2.9,.23,'#48494b');
  for(let i=0;i<6;i++)block(1.03,.47+i*.39,.36,1.07,.31,.08,i%2?'#386ca2':'#c9d2ce');
  for(const a of [.51,1.55])block(a,.42,.8,.09,.84,.09,'#878987');
  block(1.03,.82,.8,1.11,.09,.09,'#afb5ad');
}

import {akihabaraCrossing} from '../../../berkeley/akihabaraCrossing.js';
export function akihabaraStorefronts(data,frame){
  dress(data,frame,akiba);
  akihabaraCrossing(data,frame);
}

// Door positions from address nodes at 48.871912,2.3331349 and 48.8717877,2.3333518
// Seven levels on both parcels. Bay counts and mansard profile inferred.
// https://commons.wikimedia.org/?curid=176088003 (Chabe01, looking SE)
// https://commons.wikimedia.org/?curid=107098418 (portal and transoms)
// https://commons.wikimedia.org/?curid=107098360 (Halévy return)
function halevy8({block:B,l,H,door:a,face,site,p,quad,tri}){
  if(face||a==null||l<15||H<22)return;
  const cream='#f0dfc5',shade='#ad9880',iron='#303035',glass='#48595e';
  const oak='#a56531',gold='#c38a4c',pitch=l/7,top=H-3.2;
  // The host wall closes the shell. Project the stonework beyond the attic.
  B(l/2,top/2,.065,l,top,.15,site.colour);
  for(const side of [-1,1]){
    const edge=a+side*1.74,w=side>0?l-edge:edge;
    const trim=side>0?'#d7a32c':'#493a35';
    B(edge+side*w/2,3.12,.17,w,6.24,.12,trim);
    for(let j=0;j<2;j++){
      const x=edge+side*(j+.5)*w/2;
      B(x,1.94,.25,w/2-.34,3.36,.07,glass);
      B(x,5.14,.25,w/2-.34,1.86,.07,'#82928f');
      B(x,3.1,.302,.085,5.92,.07,trim);
      B(x,3.92,.33,w/2,.43,.13,trim);
    }
    B(a+side*1.45,2.11,.285,.54,4.22,.27,cream);
    B(a+side*1.45,.32,.32,.57,.64,.3,shade);
    B(a+side*1.08,2.11,.205,.26,4.22,.095,oak);
    const x=a+side*.44;
    B(x,.57,.36,.61,.61,.045,'#77421f');
    B(x,2.94,.307,.82,.17,.085,gold);
    for(let i=0;i<8;i++){
      const eye=(k,r,d)=>p(x+r*Math.cos(k*Math.PI/4),2.22+r*Math.sin(k*Math.PI/4),d);
      tri(p(x,2.22,.386),eye(i+1,.095,.386),eye(i,.095,.386),iron);
      quad(eye(i,.095,.39),eye(i+1,.095,.39),eye(i+1,.144,.39),eye(i,.144,.39),gold);
    }
  }
  B(a,3.475,.207,1.94,1.49,.115,oak);
  B(a,4.05,.281,.08,2.63,.07,gold);
  const arc=(i,r,d)=>p(a+r*Math.cos(i*Math.PI/12),4.22+r*Math.sin(i*Math.PI/12),d);
  for(let i=0;i<12;i++){
    tri(p(a,4.22,.255),arc(i+1,1.21,.255),arc(i,1.21,.255),oak);
    for(const [r,t,d,c] of [[1.21,1.31,.42,shade],[1.31,1.72,.43,cream]])
      quad(arc(i,r,d),arc(i+1,r,d),arc(i+1,t,d),arc(i,t,d),c);
  }
  B(a+1.56,5.05,.215,.25,.3,.085,'#2c446b');
  for(const s of [-1,1])B(a+1.56+s*.054,5.05,.27,.025,.2,.022,cream);
  for(const v of [-.09,0,.09])B(a+1.56,5.05+v,.27,.111,.025,.022,cream);
  // Four ranks above the two-storey shopfront. Paired casements share a lintel.
  const step=(top-7.1)/4;
  for(let j=0;j<7;j++){
    const x=(j+.5)*pitch;
    for(let k=0;k<4;k++){
      const y=7.1+k*step,h=step*(k===3?.61:.72);
      B(x,y+h/2,.18,1.52,h,.12,k%2?glass:'#526065');
      B(x,y+h/2,.26,.086,h,.065,cream);
      B(x,y+.72*h,.264,1.53,.085,.06,cream);
      B(x,y+h+.115,.25,1.88,.21,.32,cream);
      B(x,y,.255,1.75,.14,.35,shade);
      if(k===1||k===2)B(x,y+.58,.36,1.54,.09,.1,iron);
    }
    B(x,H-1.8,.103,1.32,1.95,.15,shade);
    B(x,H-1.8,.199,1.07,1.73,.07,glass);
    B(x,H-.77,.195,1.54,.17,.37,cream);
  }
  for(const y of [7.02,7.02+3*step]){
    B(l/2,y-.13,.42,l,.23,.94,cream);
    for(const v of [.12,.89])B(l/2,y+v,.84,l,.071,.085,iron);
    for(let i=0;i<28;i++){
      const x=(i+.5)*l/28;
      B(x,y+.5,.84,.055,.81,.055,iron);
      if(y===7.02)B(x,y-.51,.34,.2,.55,.41,shade);
    }
  }
  B(l/2,top-.15,.31,l,.3,.69,cream);
  B(l/2,H-1.6,.018,l,3.2,.052,'#535966');
  B(l/2,H-.085,.08,l,.17,.21,'#797e83');
}

function halevy6({block:B,l:L,H,face,door:t,site,p,quad,tri}){
  if(face!==0||t==null||L<14||L>20||H<22)return;
  const iron='#303338',stone=site.colour,cream='#ecddc6',ash='#b5a48f';
  const pane='#48575c',slate='#545966',mid=L/2,E=H-3.15;
  // The mapped wall bows out 19 cm at the address.
  // Keep the streetWall double doors free up to 2.78 m.
  for(const [lo,hi,north] of [[0,t-1.48,false],[t+1.48,L,true]]){
    const w=(hi-lo)/2,frame=north?'#61524a':'#292d33';
    for(let j=0;j<2;j++){
      const x=lo+(j+.5)*w;
      B(x,3.15,.18,w-.18,6.3,.18,frame);
      B(x,1.91,.29,w-.4,3.25,.07,north?'#647271':'#475055');
      B(x,5.18,.29,w-.4,1.96,.07,north?'#78817d':pane);
      B(x,3.85,.36,w-.16,.45,.21,frame);
      B(x,.16,.34,w-.14,.32,.23,ash);
      for(const s of [-1,0,1])B(x+s*(w-.42)/4,5.18,.35,.052,2,.07,iron);
      B(x,1.91,.35,.064,3.28,.07,frame);
    }
  }
  for(const s of [-1,1])B(t+s*1.25,2.17,.29,.4,4.34,.34,cream);
  B(t,3.56,.26,2.1,1.56,.09,iron);
  B(t,3.51,.33,1.8,1.15,.06,pane);
  B(t,2.85,.39,2.2,.14,.2,ash);
  const arc=(k,r,d)=>p(t-r*Math.cos(k*Math.PI/10),4.34+r*Math.sin(k*Math.PI/10),d);
  for(let k=0;k<10;k++){
    quad(arc(k,1.05,.46),arc(k,1.45,.46),arc(k+1,1.45,.46),arc(k+1,1.05,.46),k===4||k===5?cream:stone);
    tri(arc(k,1.05,.32),arc(k+1,1.05,.32),p(t,4.34,.32),pane);
  }
  B(t,4.34,.39,2.12,.12,.19,iron);
  // Two continuous galleries with bracket rhythm and paired rails.
  for(const y of [6.95,E-3.52]){
    B(mid,y-.25,.34,L,.36,.56,ash);
    B(mid,y,.48,L,.16,.98,cream);
    for(const h of [.19,.98])B(mid,y+h,.91,L,.075,.08,iron);
    for(let k=0;k<25;k++){
      const x=(k+.5)*L/25;
      B(x,y+.56,.91,.055,.91,.065,iron);
      B(x,y-.46,.48,.22,.38,.5,stone);
    }
  }
  // Four upper rows above the shops and mezzanine. Five attic lights.
  B(mid,E-.12,.36,L,.24,.66,cream);
  B(mid,E+1.575,.17,L,3.15,.1,slate);
  B(mid,H-.09,.24,L,.18,.15,'#737782');
  for(let i=0;i<5;i++){
    const x=(i+.5)*L/5;
    for(let j=0;j<4;j++){
      const y=7.12+j*(E-3.52-6.95)/3,h=j===3?2.32:2.72;
      B(x,y+h/2,.23,1.76,h,.12,ash);
      B(x,y+h/2,.31,1.46,h-.2,.06,(i+2*j)%5?pane:'#605956');
      B(x,y+h/2,.37,.075,h-.18,.07,stone);
      B(x,y+h*.74,.37,1.46,.08,.07,stone);
      B(x,y+h+.09,.37,2.02,.18,.38,cream);
      B(x,y-.02,.38,1.94,.15,.4,stone);
      if(j===1||j===2)B(x,y+.52,.48,1.62,.23,.08,iron);
    }
    B(x,E+1.36,.31,1.6,2.16,.27,'#898984');
    B(x,E+1.36,.48,1.28,1.89,.09,pane);
    B(x,E+1.36,.55,.07,1.9,.07,cream);
    B(x,E+2.52,.41,1.82,.16,.55,ash);
  }
}

const opera=[
  // 6 rue Halévy, west frontage. Door estimated from the street address.
  // https://commons.wikimedia.org/wiki/File:Rue_Hal%C3%A9vy_-_Paris_IX_(FR75)_-_2021-06-28_-_3.jpg
  {
    way:69220973,levels:7,height:25.6,colour:'#deccb2',door:.52288,
    paint:halevy6,trim:'#aa905e',doorPaint:'#443931',
    rear:[48.8715273,2.3330917],
    fronts:[[[48.8714485,2.3326463],[48.8715966,2.3327094]]]
  },
  // 8 rue Halévy. Gallery, oak door and round lights. Keep the mapped courtyard.
  // https://commons.wikimedia.org/wiki/File:Paris_9e_Rue_Hal%C3%A9vy_8_Porte_865.jpg
  // https://commons.wikimedia.org/wiki/File:Paris_9e_Rue_Hal%C3%A9vy_8_Porte_866.jpg
  {way:69220693,levels:7,height:25.6,colour:'#dfd0b9',door:.510741,
    trim:'#926035',doorPaint:'#995b2d',paint:halevy8,
    rear:[48.8716513,2.3331450],
    fronts:[[[48.8715966,2.3327094],[48.8717501,2.3327752]]]},
  {way:69221036,levels:7,height:25.8,colour:'#dfcfb9',door:.411,paint:meyerbeer,
    trim:'#b89b63',doorPaint:'#513a2d',rear:[48.8717182,2.3329555],
    fronts:[[[48.8719788,2.3330184],[48.8718164,2.3333017]],
            [[48.8719473,2.3328593],[48.8719788,2.3330184]],
            [[48.8717501,2.3327752],[48.8719473,2.3328593]]]},
  {way:69220711,levels:7,height:25.5,colour:'#e7d8c2',door:.367,paint:meyerbeer,
    trim:'#ad956b',doorPaint:'#253b35',rear:[48.8715832,2.3331984],
    fronts:[[[48.8718164,2.3333017],[48.8717382,2.3334384]]]}
];

function meyerbeer({block,l,H,face,door,site,p,quad,tri}){
  const patio=site.way===69220711;
  const stone=site.colour,iron='#2e3036',glass='#455158',light='#f1e3cb',ash='#b5a690';
  const eaves=H-3.22;
  block(l/2,eaves/2,.015,l,eaves,.08,stone);
  for(let i=1;i<14;i++)block(l/2,.47*i,.066,l,.025,.026,ash);
  // Continuous cast iron gallery, dentil course and slate attic.
  for(const y of [6.95,eaves-.98]){
    block(l/2,y-.22,.23,l,.33,.49,ash);
    block(l/2,y,.42,l,.16,.88,light);
    for(let a=.27;a<l;a+=.53){
      block(a,y-.4,.32,.21,.32,.32,stone);
      block(a,y+.49,.8,.045,.93,.045,iron);
      block(a,y+.49,.8,.32,.09,.05,iron);
    }
    for(const h of [.16,.71,.98])block(l/2,y+h,.8,l,.067,.078,iron);
  }
  block(l/2,H-1.58,.08,l,3.16,.12,'#525765');
  block(l/2,H-.11,.15,l,.21,.29,'#767879');
  const count=Math.max(1,Math.round(l/3.22)),w=l/count;
  // Keep the upper window axes. Split only the shops around the actual
  // portal so an off-axis fanlight never intersects a glazed transom.
  function shops(lo,hi){
    const length=hi-lo;
    if(length<1.1)return;
    const n=Math.max(1,Math.round(length/3.22)),span=length/n;
    for(let k=0;k<n;k++){
      const a=lo+(k+.5)*span;
      block(a,3.12,.115,span-.33,6.24,.11,iron);
      block(a,1.84,.19,span-.55,3.43,.08,patio?'#35433c':'#565a59');
      for(let j=-1;j<=1;j++)block(a+j*(span-.5)/3,5.12,.2,(span-.5)/3-.085,1.93,.09,'#71807d');
      block(a,4.05,.25,span-.33,.19,.29,iron);
      block(a,.25,.28,span-.3,.5,.35,'#555453');
    }
  }
  if(door===null)shops(0,l);
  else{shops(0,door-1.5);shops(door+1.5,l)}
  for(let k=0;k<count;k++){
    const a=(k+.5)*w;
    for(let j=0;j<4;j++){
      const y=7.16+j*3.52,h=j===3?2.35:2.74;
      block(a,y+h/2,.1,1.62,h,.1,ash);
      for(const s of [-1,1]){
        block(a+s*.35,y+h/2,.17,.61,h-.19,.06,(k+j)%3?glass:'#655c54');
        block(a+s*.86,y+h/2,.21,.14,h+.08,.24,light);
      }
      block(a,y+h*.73,.23,1.41,.075,.1,stone);
      block(a,y+h+.12,.23,1.98,.19,.35,light);
      block(a,y-.035,.26,1.92,.12,.4,stone);
      if(j>0){
        block(a,y+.53,.5,1.59,.064,.09,iron);
        for(let q=-3;q<=3;q++)block(a+.22*q,y+.25,.5,.035,.55,.04,iron);
      }
    }
    block(a,H-1.78,.2,1.49,2.04,.31,'#94928b');
    block(a,H-1.78,.39,1.19,1.81,.1,glass);
    block(a,H-1.78,.46,.07,1.82,.09,light);
    block(a,H-.71,.35,1.74,.18,.58,'#a5a6a2');
  }
  if(door!==null){
    // A single fanlight above the timber leaves, with radial stone voussoirs.
    const r=1.14;
    block(door,1.97,.15,2*r,3.94,.1,iron);
    for(const s of [-1,1])block(door+s*1.31,2,.27,.33,4,.45,light);
    const arc=(i,r,d)=>p(door-r*Math.cos(i*Math.PI/12),3.94+r*Math.sin(i*Math.PI/12),d);
    for(let i=0;i<12;i++){
      quad(arc(i,r,.37),arc(i,r+.34,.37),arc(i+1,r+.34,.37),arc(i+1,r,.37),i%2?stone:light);
      tri(arc(i,r,.22),arc(i+1,r,.22),p(door,3.94,.22),glass);
    }
    block(door,3.95,.35,2.45,.13,.3,iron);
    block(door,3.34,.28,1.97,.94,.12,'#594332');
    // Enamel number tile. Keep the address readable without a font atlas.
    block(door+1.28,2.11,.53,.4,.49,.08,'#263e63');
    emblem(block,door+1.28,2.11,.6,.066,light,patio?
      ['###','#..','###','..#','###']:['###','..#','..#','.#.','.#.']);
  }
  if(!patio||face)return;
  const a=l-1.92;
  block(a,3.92,.76,3.46,.18,1.55,'#ded9be');
  block(a,3.73,1.47,3.46,.31,.09,'#314537');
  block(a,.39,.83,2.45,.78,.84,'#564a41');
  for(const s of [-1,1]){
    block(a+s*.68,1.25,.85,.12,1.71,.12,'#624d35');
    for(let i=0;i<3;i++)block(a+s*.68,1.66+i*.46,.85,1.12-i*.23,.56,.78-i*.12,
      ['#445434','#566d3e','#76834a'][i]);
  }
}

export function operaStorefronts(data,frame){dress(data,frame,opera)}
// Sources for each row: https://www.openstreetmap.org/way/{way} and mapped
// entrances, adjacent paths, shops and trees © OpenStreetMap contributors, ODbL.
// IGN Géoplateforme ORTHOIMAGERY.ORTHOPHOTOS, WMS EPSG:4326
// 48.85145,2.34765,48.8546,2.3524: roof groups, setbacks and street context.
// Construction-era aerial, not ground photography. No textures copied.
// Checked building-art.json and streetPilot.js. Preserve all dress exclusions.
// Clockwise x east/z south. Rear is a distant off-line vertex. Door fractions
// project entrance nodes onto primary span unless noted. Other doors omitted.
// Heights in m estimated from mapped storeys (~3.2 m plus taller base and
// attic allowance), unless levels also estimated. Zinc shades, trim, glazing,
// bay counts, signs and relief are artistic estimates, never survey/training data.
// Leave mapped paving, post boxes, racks and trees to host. No apron geometry.
const citeSites=(()=>{
  function elevation({block:b,l,H,face,door,site:s},style,bays){
    const ink=s.doorPaint, brass=s.trim, light='#f4e7d1', rail='#33383c';
    const n=face?Math.max(2,Math.round(l/3.2)):bays;
    const shop=['shop','market','cafe','double'].includes(style);
    const roof=style==='double'?4.5:style==='hall'?1.35:2.25;
    const base=3.65, step=(H-base-roof)/(s.levels-1);
    const strip=(y,d,h,depth,c)=>b(l/2,y,d,l,h,depth,c);
    strip(H/2,.025,H,.065,s.colour);
    strip(base-.2,.14,.24,.31,light);
    strip(H-roof,.16,.22,.35,light);
    strip(H-roof/2,.08,roof-.12,.1,style==='hall'?'#909699':'#59616d');
    strip(H-.05,.16,.12,.26,'#84878a');
    for(let j=0;j<n;j++){
      const pitch=l/n,x=(j+.5)*pitch,w=Math.min(1.39,pitch*.53);
      const cap=style==='double'?2:1;
      if(j%2===0||n<=4)for(let r=0;r<cap;r++){
        const y=H-roof+(r+.49)*roof/cap;
        b(x,y,.18,w*.85,.97,.18,'#b4b3ac');
        b(x,y,.29,w*.66,.76,.06,'#414952');
        b(x,y+.53,.23,w,.12,.36,'#72777d');
      }
      for(let f=0;f<s.levels-1;f++){
        const y=base+(f+.51)*step,h=step*.63;
        b(x,y,.09,w+.24,h+.24,.09,light);
        b(x,y,.155,w,h,.065,(j+f)%3?'#47545b':'#59666a');
        b(x,y,.21,.064,h,.06,light);
        b(x,y+h*.22,.21,w,.065,.06,light);
        b(x,y-h/2-.07,.23,w+.34,.13,.33,light);
        if(style==='shutter'||style==='court')for(const side of [-1,1])
          b(x+side*(w*.5+.29),y,.145,.36,h,.12,ink);
        if(style==='hall'||style==='civic'){
          b(x,y+h/2+.11,.21,w+.32,.16,.23,brass);
        }else if(f===0||style==='balcony'&&f===3||style==='double'&&f===4){
          const foot=y-h/2;
          b(x,foot+.64,.43,w+.28,.07,.07,rail);
          for(let i=-2;i<=2;i++)b(x+i*w*.24,foot+.31,.42,.043,.65,.06,rail);
        }
      }
    }
    // Split ground-floor work at the actual opening, even on the 3 m chamfer.
    const spans=door===null?[[0,l]]:[[0,door-1.04],[door+1.04,l]];
    for(const [a,z] of spans){
      const width=z-a;
      if(width<.55)continue;
      const count=Math.max(1,Math.round(width/(shop?3.65:3.15)));
      for(let j=0;j<count;j++){
        const p=width/count,x=a+(j+.5)*p;
        const garage=style==='garage'&&door!==null&&a>0&&j<2||
          style==='civic'&&!face&&(a===0?j===1:j===0);
        if(garage){
          b(x,1.46,.12,p-.2,2.92,.1,ink);
          for(let i=1;i<=5;i++)b(x,i*.45,.2,p-.25,.055,.05,brass);
        }else if(shop){
          b(x,1.6,.12,p-.09,3.15,.14,ink);
          b(x,1.49,.23,p-.36,2.03,.09,'#39494d');
          b(x,1.49,.31,.08,2.07,.08,brass);
          b(x,2.92,.24,p-.24,.095,.07,brass);
          if(style==='cafe'||style==='market'){
            b(x,2.65,.46,p-.12,.13,.82,ink);
            for(let i=0;i<7;i++)b(x+(i-3)*(p-.12)/7,2.51,.83,(p-.12)/7,.21,.09,i%2?light:ink);
          }
        }else{
          const w=Math.min(p*.59,1.53);
          b(x,1.65,.13,w,1.77,.11,'#38444b');
          for(let i=-1;i<=1;i++)b(x+i*w*.28,1.65,.23,.056,1.79,.07,rail);
          b(x,.69,.16,w+.19,.14,.24,brass);
        }
      }
    }
    if(door!==null){
      b(door,3.06,.18,1.87,.36,.13,ink);
      if(style==='arch'||style==='hall'){
        for(let j=-3;j<=3;j++)b(door+j*.26,3.12-.026*j*j,.31,.24,.25,.19,light);
      }else b(door,3.2,.28,1.98,.105,.24,brass);
    }
  }

  const fronts3=[
    // 14 · Chanoinesse 3 · long Cloître elevation and Massillon return
    {way:49360098,levels:4,height:17.6,colour:"#e2d9c8",door:0.372272,
      trim:"#8a7861",doorPaint:"#274956",paint(ctx){elevation(ctx,"hall",8)},
      rear:[48.8531924,2.3506892],span:[23.02,25.32],
      fronts:[[[48.8534737,2.3511209],[48.8532693,2.3512330]],
        [[48.8530588,2.3510877],[48.8531669,2.3507465]],
        [[48.8532405,2.3507099],[48.8535431,2.3509443]]]},
    // 24 · Quai aux Fleurs 13 · two addresses, Ursins return. Six levels estimated from adjacent quay blocks
    {way:53662746,levels:6,height:22,colour:"#decbb4",door:0.492411,
      trim:"#908064",doorPaint:"#623e30",paint(ctx){elevation(ctx,"balcony",6)},
      rear:[48.8543055,2.3511813],span:[19.29,21.59],
      fronts:[[[48.8543649,2.3512865],[48.8542114,2.3514401]],
        [[48.8541676,2.3513532],[48.8543055,2.3511813]]]},
    // 33 · Montebello 21 · Café Panis vicinity, clipped corner
    {way:55496588,levels:6,height:24,colour:"#e8d4bb",door:0.619987,
      trim:"#bb9558",doorPaint:"#85332b",paint(ctx){elevation(ctx,"cafe",3)},
      rear:[48.8520320,2.3483581],span:[9.37,11.67],
      fronts:[[[48.8522266,2.3483788],[48.8521758,2.3485001]],
        [[48.8522144,2.3483109],[48.8522266,2.3483788]]]},
    // 37 · Montebello 13 · mapped food shops, adjoining side numbered 1 is not an entry
    {way:55496600,levels:6,height:23.6,colour:"#e2c3a9",door:0.503484,
      trim:"#ae8451",doorPaint:"#284543",paint(ctx){elevation(ctx,"market",5)},
      rear:[48.8516891,2.3490648],span:[16.47,18.77],
      fronts:[[[48.8518527,2.3491803],[48.8517588,2.3493742]]]},
    // 57 · Cloître 8 · La Rosace vicinity, no entry at 10
    {way:53657342,levels:7,height:24.8,colour:"#e3d8bc",door:0.583237,
      trim:"#b29468",doorPaint:"#623c43",paint(ctx){elevation(ctx,"shop",6)},
      rear:[48.8534140,2.3503876],span:[18.64,20.94],
      fronts:[[[48.8532288,2.3505480],[48.8533058,2.3503042]]]},
    // 70 · Quai aux Fleurs 1 · stone, one roof level, shops on Cloître return
    {way:53657379,levels:7,height:27.6,colour:"#e1d6c3",door:0.412109,
      trim:"#9f8554",doorPaint:"#254036",paint(ctx){elevation(ctx,"market",5)},
      rear:[48.8528484,2.3517561],span:[15.97,18.27],
      fronts:[[[48.8529789,2.3520269],[48.8528253,2.3520434]],
        [[48.8527851,2.3519548],[48.8528484,2.3517561]]]},
    // 71 · Lagrange 3 · Gennerat, two roof levels, Bûcherie 19 return, souvenir shops
    {way:55494069,levels:6,height:26,colour:"#dfc7aa",door:0.364107,
      trim:"#a28353",doorPaint:"#593338",paint(ctx){elevation(ctx,"double",6)},
      rear:[48.8519100,2.3483668],span:[18.74,21.04],
      fronts:[[[48.8518639,2.3480528],[48.8520251,2.3481704]],
        [[48.8520275,2.3482171],[48.8519100,2.3483668]]]},
    // 74 · Chanoinesse · government wing. Door estimated centrally on only mapped pavement edge, between boundary wall and no. 10
    {way:53657371,levels:4,height:15.4,colour:"#d6cbb6",door:0.500000,
      trim:"#82725c",doorPaint:"#354153",paint(ctx){elevation(ctx,"plain",2)},
      rear:[48.8534609,2.3514554],span:[3.98,6.28],
      fronts:[[[48.8534053,2.3513028],[48.8534488,2.3512795]]]},
    // 79 · Chanoinesse 10 · offset door by angled joint
    {way:53657373,levels:6,height:21,colour:"#edddc4",door:0.184451,
      trim:"#998264",doorPaint:"#4a5945",paint(ctx){elevation(ctx,"shutter",3)},
      rear:[48.8536871,2.3514634],span:[8.93,11.23],
      fronts:[[[48.8534488,2.3512795],[48.8535203,2.3511948]]]},
    // 87 · Cloître 10 · Archevêché recessed central range, four levels estimated from surrounding institutional roofs
    {way:53657338,levels:4,height:16,colour:"#d2bfa6",door:0.514610,
      trim:"#9c793e",doorPaint:"#513828",paint(ctx){elevation(ctx,"arch",3)},
      rear:[48.8535416,2.3503438],span:[9.24,11.54],
      fronts:[[[48.8533688,2.3502621],[48.8534095,2.3501343]]]},
    // 89 · Chanoinesse 18–20 · police premises, main pedestrian node between vehicle bays. Rear Ursins frontage
    {way:53657334,levels:5,height:20.6,colour:"#d9cfbc",door:0.483387,
      trim:"#888274",doorPaint:"#2b4058",paint(ctx){elevation(ctx,"civic",10)},
      rear:[48.8543259,2.3510575],span:[32.89,35.19],
      fronts:[[[48.8538465,2.3508159],[48.8540663,2.3504923]],
        [[48.8543259,2.3510575],[48.8541414,2.3512969]]]},
    // 102 · Quai aux Fleurs 3 bis · fold south of entrance
    {way:53657382,levels:8,height:27.8,colour:"#dfd6c6",door:0.331788,
      trim:"#928364",doorPaint:"#485561",paint(ctx){elevation(ctx,"balcony",3)},
      rear:[48.8532201,2.3516020],span:[8.24,10.54],
      fronts:[[[48.8533721,2.3519655],[48.8532895,2.3519919]],
        [[48.8532895,2.3519919],[48.8532387,2.3519991]]]},
    // 103 · Quai aux Fleurs 3 · paired vehicle openings right of pedestrian entry
    {way:53657381,levels:8,height:28.1,colour:"#dbc9af",door:0.281541,
      trim:"#917e63",doorPaint:"#304954",paint(ctx){elevation(ctx,"garage",5)},
      rear:[48.8532201,2.3516020],span:[13.42,15.72],
      fronts:[[[48.8532387,2.3519991],[48.8531080,2.3520128]]]},
    // 108 · Chanoinesse 6 · narrow canted entry next to longer face
    {way:53657374,levels:7,height:24,colour:"#eee1ce",door:0.526723,
      trim:"#a79175",doorPaint:"#3e5044",paint(ctx){elevation(ctx,"plain",1)},
      rear:[48.8531978,2.3516050],span:[1.88,4.18],
      fronts:[[[48.8531877,2.3513716],[48.8532139,2.3513828]],
        [[48.8532139,2.3513828],[48.8532975,2.3513615]]]},
    // 120 · Chanoinesse 13–15 · inset entry, service range along approach
    {way:53657358,levels:5,height:18.6,colour:"#cebda6",door:0.550316,
      trim:"#957962",doorPaint:"#583c32",paint(ctx){elevation(ctx,"court",2)},
      rear:[48.8539335,2.3504749],span:[4.82,7.12],
      fronts:[[[48.8537567,2.3505092],[48.8537445,2.3505886]],
        [[48.8537413,2.3505886],[48.8536833,2.3508023]]]},
    // 121 · Arcole 13 · ice cream and souvenir frontage under existing canopy of trees
    {way:53657350,levels:7,height:25.2,colour:"#e6d3bd",door:0.613963,
      trim:"#c09b68",doorPaint:"#664033",paint(ctx){elevation(ctx,"cafe",4)},
      rear:[48.8541157,2.3499335],span:[10.84,13.14],
      fronts:[[[48.8540770,2.3496832],[48.8541744,2.3497534]]]},
    // 4 rue du Cloître-Notre-Dame, OSM way 53657376. An eight-level
    // street elevation. Leave the mapped businesses and their signs intact.
    // Balcony and roof features: https://www.bercail.com/paris/75004/rue-du-cloitre-notre-dame/4
    // Dimensions and finishes are artistic estimates, not surveyed entrances.
    {way:53657376,retainShops:true,levels:8,height:28.4,colour:'#ecdbc3',door:.505704,
      trim:'#b39161',doorPaint:'#344c43',
      rear:[48.8529944,2.3518129],span:[13.12,15.42],
      fronts:[[[48.8528484,2.3517561],[48.8529031,2.3515798]]],
      paint({block:b,l,H,door,tri,p}){
        const cream='#f6ebd9',stone='#e7d2b5',zinc='#777985',iron='#38343c';
        const top=H-3.7,step=(top-3.8)/6,mid=l/2;
        b(mid,top/2,.043,l,top,.11,stone);
        b(mid,top+1.85,.055,l,3.7,.12,zinc);
        b(mid,top,.23,l,.24,.48,cream);
        b(mid,H-.1,.16,l,.19,.29,'#aaaeb1');
        for(let j=0;j<6;j++){
          const foot=3.8+step*j;
          b(mid,foot,.12,l,.15,.26,cream);
          if(j>=4){
            b(mid,foot+.06,.45,l,.17,.92,cream);
            b(mid,foot+.93,.84,l,.08,.09,iron);
            for(let k=0;k<36;k++)b(l*(k+.5)/36,foot+.52,.84,.047,.83,.062,iron);
          }
        }
        for(const [i,t] of [.15,.45,.67,.875].entries()){
          const x=t*l,w=i===0?1.52:i===3?1.08:1.27;
          b(x,top+1.35,.21,w+.35,2.31,.28,'#a5a29a');
          b(x,top+1.35,.38,w,1.74,.09,iron);
          b(x,top+1.35,.45,.07,1.74,.052,cream);
          b(x,top+2.54,.31,w+.61,.15,.62,cream);
          tri(p(x-1.45,top,.49),p(x+1.45,top,.49),p(x,top+.77,.49),cream);
          for(let j=0;j<6;j++){
            const y=3.8+(j+.46)*step,h=step*.63;
            b(x,y,.15,w+.29,h+.29,.15,cream);
            b(x,y,.24,w,h,.068,'#404451');
            b(x,y,.31,.065,h,.08,cream);
            b(x,y+.45,.31,w,.072,.08,cream);
            b(x,y-h/2-.1,.24,w+.4,.16,.48,cream);
            if(j===2||j===3){
              b(x,y-.37,.48,w+.28,.09,.1,iron);
              for(const dx of [-.48,0,.48])b(x+w*dx,y-.7,.47,.055,.67,.08,iron);
            }
          }
        }
        b(door,3.1,.17,1.86,.6,.12,'#43392e');
        b(door,3.4,.26,2.1,.16,.42,cream);
      }},
    // 6 rue du Cloître-Notre-Dame. Five bays, two continuous balconies
    // and four dormers. Keep the mapped entrance and ground-floor tenants.
    // The setback and roof are represented in relief on the collision shell.
    {way:53657377,retainShops:true,levels:7,height:24.25,colour:'#e0c5a9',door:.705884,
      trim:'#c4ab83',doorPaint:'#3c5367',
      paint({block:b,l,H,door,hasTenant}){
        const trim='#f4e5d1',iron='#403838',mid=l/2,scale=H/24.25;
        const zinc='#888790';
        b(mid,10.28*scale,.048,l,13.94*scale,.12,'#e2c8ad');
        b(mid,18.7*scale,.04,l,2.88*scale,.11,'#ece7da');
        b(mid,22.175*scale,.051,l,4.15*scale,.12,zinc);
        for(const level of [3.35,6.74,10.24,13.74,17.24,20.1]){
          const y=level*scale;
          b(mid,y,.21,l,.18,.44,trim);
          if(level===10.24||level===17.24){
            b(mid,y+.08,.5,l,.17,1.03,trim);
            b(mid,y+.92,.91,l,.065,.075,iron);
            for(let n=0;n<41;n++)b(l*(n+.5)/41,y+.52,.91,.044,.78,.055,iron);
          }
        }
        for(let i=0;i<5;i++){
          const x=(i+.5)*l/5;
          for(const level of [5.05,8.45,11.89,15.36,18.65]){
            const y=level*scale,h=level===18.65?1.76:2.07;
            const shutter=i<2&&(level===8.45||level===11.89);
            b(x,y,.15,1.52,h+.22,.15,trim);
            b(x,y,.24,1.24,h,.09,shutter?'#c9bca9':'#49454b');
            b(x,y,.31,.071,h,.06,trim);
            b(x,y+.43,.31,1.24,.07,.06,trim);
            b(x,y-h/2-.12,.2,1.61,.15,.46,trim);
            if(!shutter&&level!==11.89&&level!==18.65){
              b(x,y-.48,.42,1.4,.08,.08,iron);
              for(const off of [-.6,0,.6])b(x+off,y-.77,.42,.06,.58,.06,iron);
            }
          }
          if(i===2)continue;
          const y=21.18*scale;
          b(x,y,.24,1.57,2.08,.42,'#bbb8b5');
          b(x,y,.48,1.1,1.55,.08,'#46444e');
          b(x,y,.54,.07,1.56,.06,trim);
          b(x,y+1.11,.31,1.84,.18,.64,'#c9c5bc');
        }
        b(door,3.01,.19,1.81,.42,.14,iron);
        b(door,3.27,.27,2.14,.14,.54,trim);
        // Unlabelled retail infill only when the tenant renderer leaves
        // this elevation bare. Both sides stop short of the real door.
        if(!hasTenant)for(const [a,end,n] of [[.18,door-1.12,3],[door+1.12,l-.18,1]]){
          const w=(end-a)/n;
          for(let j=0;j<n;j++){
            const x=a+(j+.5)*w;
            b(x,1.62,.12,w-.04,3.19,.16,'#424348');
            b(x,1.48,.23,w-.27,2.19,.07,'#536472');
            b(x,1.47,.29,.073,2.21,.08,'#ba9969');
            b(x,2.68,.26,w-.18,.08,.075,'#c7a976');
            b(x,.28,.24,w-.19,.13,.09,'#776652');
          }
          b((a+end)/2,3.1,.34,end-a,.17,.72,'#42434b');
        }
      },
      rear:[48.8531978,2.3516050],span:[13.38,15.68],
      fronts:[[[48.8529031,2.3515798],[48.8529598,2.3514009]]]},
    // 130 · Lagrange 5 · mapped PaleVioletRed, one roof storey, souvenir district
    {way:55494089,levels:5,height:19.8,colour:"#db7093",door:0.173987,
      trim:"#dbb18f",doorPaint:"#47313c",paint(ctx){elevation(ctx,"shop",3)},
      rear:[48.8516882,2.3482650],span:[7.37,9.67],
      fronts:[[[48.8517950,2.3480020],[48.8518639,2.3480528]]]},
    // 148 · Montebello 17 · narrow market, restaurant on Bûcherie 16 return, one roof storey
    {way:55496603,levels:5,height:20.4,colour:"#eddabd",door:0.472335,
      trim:"#b58c55",doorPaint:"#345143",paint(ctx){elevation(ctx,"market",2)},
      rear:[48.8518377,2.3485794],span:[5.71,8.01],
      fronts:[[[48.8520395,2.3487949],[48.8520029,2.3488703]],
        [[48.8518377,2.3485794],[48.8518915,2.3485115]]]},
    // 149 · Arcole 17 · gift shops under existing street trees
    {way:53657348,levels:7,height:24.9,colour:"#ddceb7",door:0.521305,
      trim:"#af915c",doorPaint:"#303b54",paint(ctx){elevation(ctx,"shop",3)},
      rear:[48.8538350,2.3497795],span:[8.87,11.17],
      fronts:[[[48.8539067,2.3495567],[48.8539880,2.3496157]]]},
  ];
  return fronts3;
})();
export function citeStorefronts(data,frame){dress(data,frame,citeSites)}

// © OpenStreetMap contributors, ODbL https://www.openstreetmap.org/copyright
// Q = historical development queue. v = https://www.openstreetmap.org/way/{way}/history version.
// Geometry, businesses, trees and streets from OSM API 0.6 ways, nodes and map
// bbox -122.2700,37.87035,-122.26685,37.87315. Coordinates in lat/lon, clockwise,
// first span on named street, rear on another edge. Keep dress priority checks.
// No matches in streetPilot or building-art review. No separate holdout ledger supplied.
// Public aerial context for all 25: https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/export?bbox=-122.26995,37.87035,-122.26685,37.87322&bboxSR=4326&imageSR=4326&size=420,490&format=jpg&f=image
// Flat roof groups and tree lines along the divided Shattuck / Kala Bagai blocks are visible.
// University north side appears partly under construction in this mosaic. For Q30, Q35,
// Q56 and Q83 use mapped levels and rims. Aerial coverage cannot confirm storefront finishes.
// Levels from OSM unless ~. Height estimates include a retail base, upper floors and coping.
// Doors estimated except where mapped. Illustrative colours, glazing, ornaments and canopies
// lack photo confirmation. No training labels. Leave pavement and mapped trees to street layer.
const downtownSites=(()=>{
  function facade({block,l,H,door,face,site},bays,glass,accent,style){
    const {levels,colour,trim}=site;
    const n=face?Math.max(2,Math.round(l/3.5)):bays;
    const step=l/n, base=levels===1?H-.82:4.05;
    const band=(x,y,w,h,d,c)=>block(x,y,d,w,h,.09,c);
    const rail=(y,h,d,c)=>band(l/2,y,l,h,d,c);
    rail(H/2,H,.015,colour);
    rail(H-.13,.26,.24,trim);
    rail(H-.4,.12,.16,accent);
    rail(base-.29,.28,.18,trim);
    const pitch=(H-base-.6)/Math.max(1,levels-1);
    function display(a,b){
      const x=(a+b)/2,w=b-a;
      if(w<.43)return;
      band(x,1.65,w,2.62,.09,trim);
      band(x,1.66,w-.16,2.38,.15,glass);
      band(x,2.51,w,.08,.21,trim);
      if(w>1.8)band(x,1.5,.07,2,.22,trim);
      band(x,.27,w,.22,.16,accent);
    }
    for(let j=0;j<n;j++){
      const x=(j+.5)*step,a=j*step+.14,b=(j+1)*step-.14;
      if(door===null)display(a,b);
      else {display(a,Math.min(b,door-1.06));display(Math.max(a,door+1.06),b)}
      if(style==='market'||style==='awning'){
        block(x,3.32,.36,step-.12,.22,.71,accent);
        band(x,3.17,step-.12,.12,.71,trim);
        if(style==='market')for(let k=-1;k<=1;k++)band(x+k*step*.27,3.32,step*.12,.22,.74,colour);
      }
      for(let i=0;i<levels-1;i++){
        const y=base+pitch*(i+.5),w=(b-a)*(style==='ribbon'?.98:.74),h=pitch*(style==='loft'?.77:.62);
        band(x,y,w+.16,h+.18,.08,trim);
        band(x,y,w,h,.14,glass);
        band(x,y-h/2-.08,w+.26,.12,.24,trim);
        if(style!=='ribbon')band(x,y,style==='pair'?.22:.07,h,.21,trim);
        if(style==='loft'||style==='pair')band(x,y+h*.19,w,.07,.21,trim);
        if(style==='ribbon')band(x,y-h/2-.17,step,.16,.19,accent);
      }
      if(style==='fin'||style==='tile')band(a,(H+base)/2-.25,.21,H-base-.5,.24,accent);
      if(style==='tile'||style==='crest'){
        band(x,H-.7,step*.52,.34,.23,accent);
        band(x,H-.7,step*.24,.18,.29,trim);
      }
    }
    if(door!==null){
      band(door,3.02,2.18,.15,.28,trim);
      for(const s of [-1,1])band(door+s*1.01,1.5,.12,2.96,.19,trim);
    }
  }

  const fronts5=[
    // Q15 v7 • 2030 Addison office, north beside Arts Passage. Central stack.
    {way:43155312,levels:7,height:25.8,door:0.49,colour:'#b29681',trim:'#d7c8ae',doorPaint:'#465664',
      rear:[37.8706232,-122.2693241],fronts:[[[37.8709513,-122.2693926],[37.8709749,-122.2692138]]],
      paint(ctx){
        facade(ctx,5,'#465664','#765244','fin');
        const {block,l,H,door,face}=ctx;
        for(const x of [.39,.61])block(x*l,H/2+1.7,.33,.31,H-4.1,.27,'#e3d4bf');
      }},
    // Q23 v9 • Studio Building, west Kala Bagai and south Addison. Mapped main at 13934,24123.
    {way:35089969,levels:4,height:16.5,door:0.108,colour:'#984f3b',trim:'#e4caaa',doorPaint:'#384952',
      rear:[37.8715342,-122.2673308],fronts:[[[37.8713802,-122.2675864],[37.8715028,-122.2675988]],[[37.8713947,-122.2673048],[37.8713636,-122.2675527]]],
      paint(ctx){
        facade(ctx,4,'#384952','#694137','loft');
        const {block,l,H,door,face}=ctx;
        for(let k=0;k<12;k++)block((k+.5)*l/12,H-.65,.29,.32,.4,.22,'#d4af84');
      }},
    // Q30 v13 • Ace Berkeley, west Shattuck and north Berkeley Way. Cold Stone corner.
    {way:28595724,levels:12,height:41.7,door:0.33,colour:'#c8c3b9',trim:'#83796d',doorPaint:'#475c69',
      rear:[37.8726856,-122.2678517],fronts:[[[37.8726285,-122.2682886],[37.8729916,-122.2683296]],[[37.8729916,-122.2683296],[37.8730443,-122.2679077]]],
      paint(ctx){
        facade(ctx,11,'#475c69','#9e583b','ribbon');
        const {block,l,H,door,face}=ctx;
        for(const f of [.18,.72])block(f*l,H/2+2,.26,.62,H-4,.19,'#d8cfc3');
        block(l*.45,H-.28,.35,l*.54,.56,.38,'#594e49');
      }},
    // Q35 v8 • Acheson Physicians, south University and west Kala Bagai. Heritage corner near Popbar. Leave trees clear.
    {way:35089956,levels:5,height:20,door:0.54,colour:'#d5c3a6',trim:'#f2dfbd',doorPaint:'#405058',
      rear:[37.872655,-122.2672836],fronts:[[[37.8724456,-122.267242],[37.8723981,-122.2675923]],[[37.8723981,-122.2675923],[37.872614,-122.2676291]]],
      paint(ctx){
        facade(ctx,9,'#405058','#776656','pair');
        const {block,l,H,door,face}=ctx;
        for(let k=0;k<6;k++)block((k+.5)*l/6,H-.74,.24,.52,.56,.21,'#b29c78');
        block(l/2,H-1.14,.32,l,.16,.45,'#efddba');
      }},
    // Q36 v5 • Francis Kittredge Shattuck Building, east Shattuck and north Addison. Corner restaurant row.
    {way:319944675,levels:4,height:16.9,door:0.43,colour:'#aa6344',trim:'#e6c9a2',doorPaint:'#3c4b4c',
      rear:[37.8706727,-122.2687203],fronts:[[[37.8710729,-122.2684689],[37.8707018,-122.2684128]],[[37.8710309,-122.2687879],[37.8710729,-122.2684689]]],
      paint(ctx){
        facade(ctx,12,'#3c4b4c','#704235','crest');
        const {block,l,H,door,face}=ctx;
        for(const k of [0,1,2,3])block((k+.5)*l/4,3.38,.32,l*.22,.4,.5,k%2?'#486659':'#773632');
      }},
    // Q38 v3 • North University, Cafe Rio and Imm Thai storefronts. ~1 retail floor.
    {way:43178239,levels:1,height:5.25,door:0.64,colour:'#d1b895',trim:'#594d40',doorPaint:'#3c5153',
      rear:[37.8717396,-122.2692163],fronts:[[[37.8719068,-122.2692481],[37.8719458,-122.2689425]]],
      paint(ctx){
        facade(ctx,7,'#3c5153','#875030','awning');
        const {block,l,H,door,face}=ctx;
        block(l*.28,4.09,.24,l*.48,.75,.24,'#39746c');
        block(l*.77,4.09,.24,l*.4,.65,.22,'#913f2f');
      }},
    // Q39 v3 • Berkeley Square west Shattuck and north Addison. Pollos and Sunshine corner.
    {way:182465626,levels:2,height:8.6,door:0.72,colour:'#d4c7a8',trim:'#75654c',doorPaint:'#405858',
      rear:[37.8709446,-122.2678757],fronts:[[[37.8709196,-122.2680736],[37.8711198,-122.2680992]],[[37.8711281,-122.2680887],[37.8711543,-122.2678682]]],
      paint(ctx){
        facade(ctx,6,'#405858','#915039','market');
        const {block,l,H,door,face}=ctx;
        for(const x of [.06,.94])block(x*l,6.25,.26,.56,4.24,.32,'#f2e4bf');
      }},
    // Q40 v7 • Berkeley Tower, west Kala Bagai and north University near Blue Bottle. Set back south wall omitted.
    {way:35089959,levels:7,height:26.6,door:0.61,colour:'#b9b6a8',trim:'#dbd9cc',doorPaint:'#374b59',
      rear:[37.8718664,-122.267349],fronts:[[[37.8718341,-122.2676133],[37.8721055,-122.2676664]],[[37.8721055,-122.2676664],[37.8721378,-122.2674021]]],
      paint(ctx){
        facade(ctx,9,'#374b59','#535859','fin');
        const {block,l,H,door,face}=ctx;
        for(let i=1;i<7;i++)block(l*.5,4+(i-1)*3.65,.3,l,.22,.28,'#827d72');
        if(!face)block(door,3.45,.48,4.5,.23,.94,'#52493d');
      }},
    // Q44 v6 • 2109–2119 Kala Bagai west, Arinell and Sandwich Zone. ~2 mixed use floors.
    {way:35089960,levels:2,height:8.05,door:0.35,colour:'#af7456',trim:'#f2ddbc',doorPaint:'#33494d',
      rear:[37.8711153,-122.2672052],fronts:[[[37.8709584,-122.2676031],[37.8710752,-122.2675917]]],
      paint(ctx){
        facade(ctx,4,'#33494d','#99342a','awning');
        const {block,l,H,door,face}=ctx;
        block(.76*l,3.32,.77,l*.46,.31,.14,'#4c6546');
        for(let k=0;k<4;k++)block((k+.5)*l/4,7.12,.19,1.7,.26,.23,'#f2ddbc');
      }},
    // Q56 v13 • Modera, former Ace Hardware site. South University near One Medical. Keep mapped tree clear.
    {way:30833092,levels:6,height:21.9,door:0.67,colour:'#a8a196',trim:'#4f5152',doorPaint:'#405565',
      rear:[37.8727587,-122.267068],fronts:[[[37.8724741,-122.2670115],[37.8724456,-122.267242]]],
      paint(ctx){
        facade(ctx,6,'#405565','#b77648','pair');
        const {block,l,H,door,face}=ctx;
        for(let j=0;j<5;j++)block(.27*l,4.21+j*3.44,.36,l*.47,.24,.63,'#e4dfcd');
        block(.54*l,H/2+2,.22,.55,H-4,.22,'#874e35');
      }},
    // Q63 v5 • 2133–2139 Shattuck, west with Gadani storefront. Narrow paired retail.
    {way:43155309,levels:2,height:8.2,door:0.68,colour:'#b59471',trim:'#614e43',doorPaint:'#4d6061',
      rear:[37.8706796,-122.2678961],fronts:[[[37.8706606,-122.2680428],[37.8707895,-122.2680563]]],
      paint(ctx){
        facade(ctx,4,'#4d6061','#d38042','market');
        const {block,l,H,door,face}=ctx;
        block(l*.23,3.6,.35,l*.42,.52,.36,'#7c422d');
      }},
    // Q65 v8 • Shattuck Square, east Kala Bagai, south Addison and west Shattuck. Mapped east ComputerLand side entry. Roof level simplified.
    {way:31780791,levels:2,height:10.2,door:0.251,colour:'#c5b9a4',trim:'#695447',doorPaint:'#374d59',
      rear:[37.8714905,-122.2681511],fronts:[[[37.8715187,-122.2678861],[37.8713069,-122.2678594]],[[37.8713069,-122.2678594],[37.8712767,-122.2681257]]],
      paint(ctx){
        facade(ctx,7,'#374d59','#75463b','loft');
        const {block,l,H,door,face}=ctx;
        for(let i=0;i<3;i++)block(l/2,H-.29-i*.28,.32,l*(.4+i*.16),.27,.21,'#ae7953');
      }},
    // Q66 v5 • 2125–2131 Shattuck, west. Mobile and tea shops.
    {way:43155308,levels:2,height:8.8,door:0.29,colour:'#d3c7b6',trim:'#5e6060',doorPaint:'#354957',
      rear:[37.8709446,-122.2678757],fronts:[[[37.8707895,-122.2680563],[37.8709196,-122.2680736]]],
      paint(ctx){
        facade(ctx,5,'#354957','#385354','ribbon');
        const {block,l,H,door,face}=ctx;
        for(let i=0;i<2;i++)block(l*(.25+i*.5),3.45,.34,l*.45,.55,.38,i?'#b68b56':'#34443f');
      }},
    // Q82 v7 • Shattuck Square, north University and east Kala Bagai. Mapped north entry near Kura.
    {way:28595726,levels:2,height:8.95,door:0.243,colour:'#cfb590',trim:'#6c4232',doorPaint:'#425461',
      rear:[37.8717805,-122.2682025],fronts:[[[37.872022,-122.2682626],[37.8720635,-122.2679389]],[[37.8720635,-122.2679389],[37.871816,-122.2679113]]],
      paint(ctx){
        facade(ctx,8,'#425461','#954938','pair');
        const {block,l,H,door,face}=ctx;
        for(let i=0;i<5;i++)block((i+.5)*l/5,3.37,.41,l*.17,.45,.68,i%2?'#423938':'#913934');
      }},
    // Q83 v18 • Bachenheimer apartments, south University, copy shop frontage. Short chamfer excluded.
    {way:42638909,levels:4,height:15.8,door:0.41,colour:'#c39365',trim:'#e4ceab',doorPaint:'#445961',
      rear:[37.8727955,-122.2678387],fronts:[[[37.8723896,-122.2676629],[37.8723632,-122.2678497]]],
      paint(ctx){
        facade(ctx,5,'#445961','#784833','awning');
        const {block,l,H,door,face}=ctx;
        for(let i=0;i<3;i++)for(const f of [.16,.84])block(l*f,4.4+i*3.71,.32,l*.25,.55,.5,'#554437');
      }},
    // Q85 v5 • 2110–2114 Addison north, at Terminal Place. ~2 mixed floors.
    {way:35089962,levels:2,height:8.4,door:0.48,colour:'#b47153',trim:'#e3bf93',doorPaint:'#3d5058',
      rear:[37.8710524,-122.2670045],fronts:[[[37.8712364,-122.2672081],[37.8712522,-122.2670333]]],
      paint(ctx){
        facade(ctx,4,'#3d5058','#804634','loft');
        const {block,l,H,door,face}=ctx;
        for(const f of [.23,.77])block(l*f,3.48,.29,l*.32,.42,.36,'#425953');
      }},
    // Q93 v7 • 2101 Kala Bagai west and north Addison. ~1 corner retail floor.
    {way:35089961,levels:1,height:5.8,door:0.58,colour:'#e1c69c',trim:'#7e5b3e',doorPaint:'#344945',
      rear:[37.8711153,-122.2672052],fronts:[[[37.8710752,-122.2675917],[37.8711944,-122.2675754]],[[37.8711944,-122.2675754],[37.8712364,-122.2672081]]],
      paint(ctx){
        facade(ctx,4,'#344945','#b25737','crest');
        const {block,l,H,door,face}=ctx;
        block(l/2,3.61,.39,l-.15,.18,.77,'#4e6251');
        for(let i=0;i<6;i++)block(l*(i+.5)/6,3.86,.29,.12,.45,.39,'#745136');
      }},
    // Q104 v7 • 2017 Shattuck, west facing present Kala Bagai. Narrow retail below tower.
    {way:35089966,levels:2,height:7.9,door:0.46,colour:'#bcac8e',trim:'#49392f',doorPaint:'#48575a',
      rear:[37.8718578,-122.2673499],fronts:[[[37.8717272,-122.2676216],[37.8718242,-122.2676314]]],
      paint(ctx){
        facade(ctx,3,'#48575a','#76372b','market');
        const {block,l,H,door,face}=ctx;
        block(l/2,H-.51,.32,2.28,.91,.32,'#ad8055');
      }},
    // Q111 v6 • 2040 Addison north, east of Arts Passage. ~3 office floors.
    {way:43155313,levels:3,height:12,door:0.32,colour:'#aaa097',trim:'#d8d4c4',doorPaint:'#3f515e',
      rear:[37.870673,-122.2689823],fronts:[[[37.8709749,-122.2692138],[37.8709963,-122.2690508]]],
      paint(ctx){
        facade(ctx,5,'#3f515e','#735a47','fin');
        const {block,l,H,door,face}=ctx;
        block(l*.32,3.44,.47,3.34,.26,.9,'#435259');
        block(l*.32,H-.47,.25,3.34,.54,.38,'#786f64');
      }},
    // Q117 v5 • 2071 University south near Tender Greens. ~1 retail floor.
    {way:43178536,levels:1,height:5.4,door:0.43,colour:'#c4b092',trim:'#3f493f',doorPaint:'#425652',
      rear:[37.8724012,-122.2690734],fronts:[[[37.8722363,-122.2688493],[37.8722128,-122.2690353]]],
      paint(ctx){
        facade(ctx,5,'#425652','#6c774b','awning');
        const {block,l,H,door,face}=ctx;
        for(let i=0;i<9;i++)block(l*(i+.5)/9,4.07,.19,.15,.91,.23,'#897052');
      }},
    // Q122 v3 • Golden Sheaf Bakery, Nevo Education Center, south Addison at theatre school. ~2 tall floors.
    {way:655106600,levels:2,height:10.8,door:0.54,colour:'#a55539',trim:'#d9b483',doorPaint:'#394547',
      rear:[37.8713146,-122.2691626],fronts:[[[37.8711723,-122.2689815],[37.8711573,-122.2691383]]],
      paint(ctx){
        facade(ctx,4,'#394547','#693527','loft');
        const {block,l,H,door,face}=ctx;
        for(let i=-3;i<=3;i++)block(l/2+i*1.1,H-.55,.31,1.08,1.05-Math.abs(i)*.22,.34,'#82422d');
      }},
    // Q137 v7 • 1984 Shattuck east, retail north of University. ~1 floor.
    {way:28594201,levels:1,height:5.05,door:0.66,colour:'#b49b7c',trim:'#434b48',doorPaint:'#415354',
      rear:[37.8724832,-122.2687683],fronts:[[[37.8725896,-122.2686207],[37.8725062,-122.2686109]]],
      paint(ctx){
        facade(ctx,3,'#415354','#835b41','market');
        const {block,l,H,door,face}=ctx;
        block(.32*l,3.89,.25,l*.51,.53,.25,'#d8b862');
      }},
    // Q142 v10 • Freight & Salvage, north Addison. ~2 storey equivalent for auditorium volume.
    {way:43155311,levels:2,height:10.6,door:0.59,colour:'#955640',trim:'#4f4240',doorPaint:'#38464b',
      rear:[37.8705423,-122.2696638],fronts:[[[37.8709053,-122.2697397],[37.8709513,-122.2693926]]],
      paint(ctx){
        facade(ctx,9,'#38464b','#b38047','fin');
        const {block,l,H,door,face}=ctx;
        block(door,3.58,.62,l*.37,.44,1.21,'#523733');
        for(let k=-4;k<=4;k++)block(door+k*.88,3.58,1.25,.18,.18,.09,'#eac687');
      }},
    // Q146 v8 • Nash Hotel, south University with cafe and shops. Preserve side light wells.
    {way:43178618,levels:4,height:15.5,door:0.51,colour:'#b48161',trim:'#eed8b5',doorPaint:'#364954',
      rear:[37.8723899,-122.269725],fronts:[[[37.8721657,-122.2694097],[37.8721327,-122.2696729]]],
      paint(ctx){
        facade(ctx,8,'#364954','#83432d','pair');
        const {block,l,H,door,face}=ctx;
        block(l/2,H-.39,.34,l,.32,.52,'#e5c89e');
        for(let j=0;j<8;j++)block((j+.5)*l/8,H-.76,.28,.43,.44,.34,'#9c6548');
        block(door,3.39,.52,3.54,.36,1.02,'#553b32');
      }},
  // End of reviewed sites.
  ];
  return fronts5;
})();
import {perimeter} from '../../../berkeley/perimeterWest.js';
export function downtownStorefronts(data,frame){
  dress(data,frame,downtownSites);
  perimeter(data,frame);
}

export function streetPilot(data,frame){
  akihabaraStorefronts(data,frame);
  operaStorefronts(data,frame);
  citeStorefronts(data,frame);
  downtownStorefronts(data,frame);
}
