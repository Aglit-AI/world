// Rungra Dolphinarium. OFM 2313434512 and building 319627130.
// Korea 2012 no.10 PDF p10 and The Leader Seen From His Field Guidance
// 2019 PDF p19. Envelope curvature, circulation and service rooms inferred.
import {marineSculpt} from '../../worlds/ocean/life/marineSculpt.js';
import {islandPlanting as planting} from './pyongyangPlanting.js';
export const anchor=[990,-745.5];
const yaw=-.629,c=Math.cos(yaw),s=Math.sin(yaw),pi=Math.PI;
const at=(x,z)=>[990+c*x+s*z,-745.5-s*x+c*z];
const local=(e,n)=>[c*(e-990)-s*(n+745.5),s*(e-990)+c*(n+745.5)];
export function covers(e,n){
  const [x,z]=local(e,n);
  return Math.abs(x)<34&&Math.abs(z)<49||x< -30&&x> -43&&z< -19&&z> -42;
}
export function hardscape(e,n){
  if(e<880||e>1080||n< -830||n> -615)return false;
  const [x,z]=local(e,n);
  return Math.abs(x)<41&&z> -52&&z<56||Math.abs(x)<16&&z>=56&&z<82;
}
export function build(T,coarse){
  const publicEntrances=[],rings=[];
  function threshold(u,v,angle){
    const [x,z]=at(u,v);
    publicEntrances.push({x,z,normal:yaw+angle});
  }
  function outline(l,t,r,b){
    rings.push([at(l,t),at(r,t),at(r,b),at(l,b)]);
  }
  const root=new T.Group(),hall=new T.Group(),blocks=[],boxes=[],round=[],pos=[],rgb=[];
  root.position.set(...[990,0,-745.5]);root.rotation.y=yaw;hall.position.y=5;root.add(hall);
  root.name='릉라곱등어관';
  const white=0xe7e8dc,steel=0x9aaeb2,blue=0x197fb8,ink=0x285676,glass=0x447b96,cream=0xe3cf9b;
  const color=new T.Color(),V=T.Vector3;
  function box(x,y,z,w,h,d,col,a=0,rx=0){boxes.push([x,y,z,w,h,d,col,a,rx])}
  function solid(x,z,w,d,lo,hi,a=0){blocks.push([...at(x,z),w,d,yaw+a,lo+5,hi+5])}
  function slab(x,z,w,d,lo,hi,col,a=0){
    box(x,(lo+hi)/2,z,w,hi-lo,d,col,a);solid(x,z,w,d,lo,hi,a);
  }
  function bar(a,b,r,col){
    const p=new V(...a),q=new V(...b),v=q.clone().sub(p);
    if(v.length()<.001)return;
    round.push([p.lerp(q,.5),new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.clone().normalize()),new V(r,v.length(),r),col]);
  }
  function quad(a,b,d,e,col){
    color.setHex(col);
    for(const p of [a,b,d,a,d,e]){pos.push(...p);rgb.push(color.r,color.g,color.b)}
  }
  function panel(text,x,y,z,w,h,angle,col,bg){
    if(coarse||typeof document==='undefined')return;
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=160;
    const ctx=canvas.getContext('2d');
    if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,1024,160)}
    ctx.font='bold 120px "Apple SD Gothic Neo","Noto Sans CJK KR",sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=col;
    ctx.fillText(text,512,86,970);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const mat=new T.MeshBasicMaterial({map,transparent:!bg,alphaTest:.12});
    mat.addEventListener('dispose',()=>map.dispose());
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat);
    mesh.rotation.y=angle;mesh.position.set(x,y,z);hall.add(mesh);
  }
  // The top skin sweeps over the recessed south doors. The side fascia
  // drops to the lawn midside, then rises over the northern service arch.
  const top=z=>12.1+13.5*Math.sin((z+47)/94*2.59);
  const edge=z=>1.03+.00742*Math.max(0,z+1)**2+5.9*Math.exp(-((z+32)**2)/122);
  const roof=(x,z,d=0)=>[x,top(z)+2.05*(1-(x/32)**2)+d,z];
  const count=coarse?36:72;
  for(let i=0;i<count;i++){
    const z=-47+94*i/count,Z=-47+94*(i+1)/count;
    for(let j=0;j<12;j++){
      const x=-32+j*64/12,X=x+64/12;
      quad(roof(x,z),roof(x,Z),roof(X,Z),roof(X,z),0xe2e4db);
      quad(roof(x,z,-.37),roof(X,z,-.37),roof(X,Z,-.37),roof(x,Z,-.37),0xb1bfc2);
    }
    if(z<19&&z> -40)for(let x=-20;x<=20;x+=8)bar(roof(x,z,.06),roof(x,Z,.06),.16,0xf8f7e8);
    for(const f of [-1,1]){
      const p=(v,t,d=0)=>[f*(32+d),edge(v)+(top(v)-edge(v))*t,v];
      quad(p(z,0),p(Z,0),p(Z,1),p(z,1),white);
      bar(p(z,0,.07),p(Z,0,.07),.101,0xc8d1cd);
      bar(p(z,1,.04),p(Z,1,.04),.087,steel);
      if(z>1&&Z<35){
        const swoop=(v,k)=>p(v,.071+((v-2)/33)**2*.83+k*(v-1)/33*.175,.086);
        quad(swoop(z,0),swoop(Z,0),swoop(Z,1),swoop(z,1),blue);
      }
      if(z> -42&&Z< -18)for(let j=0;j<3;j++){
        const wave=(v,d)=>p(v,.17+.24*((v+18)/24)**2*(j+1)+d,.094);
        quad(wave(z,0),wave(Z,0),wave(Z,.017),wave(z,.017),blue);
      }
    }
  }
  for(const f of [-1,1]){
    panel('릉라곱등어관',32.19*f,15.6,3,19,3.24,f*pi/2,'#175589');
    // Reflective upper curtain wall behind the side skins.
    for(let j=0;j<27;j++){
      const z=-42+j*3,h=top(z)-.53;
      box(f*30.95,h/2,z,.17,h,3.04,glass);
      box(f*31.07,h/2,z-1.5,.16,h,.085,ink);
      for(let y=2.55;y<h;y+=2.55)box(f*31.07,y,z,.15,.064,3,ink);
    }
    solid(30.98*f,-3, .32,81,0,17);
    for(let j=0;j<3;j++){
      const x=f*(12.4+7.3*j);
      box(x,3.38,38,7.4,6.76,.22,glass);
      solid(x,38,7.4,.22,0,6.8);
    }
    for(let j=0;j<20;j++){
      const x=f*(9.3+j*1.1);
      box(x,3.39,38.15,.052,6.8,.095,steel);
    }
    for(let j=0;j<12;j++){
      const x=f*(3.1+j*.51);
      box(x,2.08,38,.51,4.16,.16,0x538ca3);
      if(j%3===0)box(x,2.1,38.11,.069,4.2,.16,ink);
    }
    solid(f*5.95,38,6.2,.16,0,4.2);
    box(f*2.84,2.1,38,.17,4.2,.36,steel);
    for(let z=39;z<47;z+=2.7)for(let x=4;x<=28;x+=4){
      const [u,h,v]=roof(x*f,z,-.49);box(u,h,v,.76,.13,.46,0xfff4bf);
    }
  }
  box(0,5.51,38,18,2.76,.22,glass);
  for(let j=-20;j<20;j++){
    const x=j*1.55,X=x+1.55;
    quad([x,6.76,38],[X,6.76,38],roof(X,38,-.28),roof(x,38,-.28),0x35627c);
    bar([x,6.76,38.1],roof(x,38.1,-.26),.052,ink);
    quad([x,0,-43.4],[X,0,-43.4],roof(X,-43.4,-.25),roof(x,-43.4,-.25),0x95a8af);
  }
  solid(0,-43.4,62,.38,0,12);
  for(let j=0;j<=6;j++)box(0,6.77+2*j,38.2,62,.073,.14,ink);
  // Luminous arched entrance and the screened west plant enclosure.
  for(let j=0;j<48;j++){
    const arch=(i,r,z)=>[r*Math.cos(i*pi/48),.59*r*Math.sin(i*pi/48),z];
    for(const r of [12,13.5])bar(arch(j,r,42),arch(j+1,r,42),.13,white);
    quad(arch(j,12,42),arch(j+1,12,42),arch(j+1,12,38.3),arch(j,12,38.3),0x92acb9);
    bar(arch(j,12,42),arch(j,13.5,42),.056,steel);
  }
  panel('릉라곱등어관',0,5.57,42.1,10,1.38,0,'#ebfcff','#205785');
  for(const f of [-1,1])solid(f*12.7,40,1.55,4,0,2);
  // Theatre roof trusses and side bridges.
  for(let z=-35;z<=33;z+=6){
    for(let i=-10;i<10;i++){
      const x=i*3.08,X=x+3.08;
      bar(roof(x,z,-.64),roof(X,z,-.64),.104,steel);
      bar(roof(x,z,-1.74),roof(X,z,-1.74),.086,steel);
      bar(roof(x,z,i%2?-.64:-1.74),roof(X,z,i%2?-1.74:-.64),.059,white);
    }
  }
  const plans=[['B1','Underwater gallery',-5],['1','Auditorium',0],['2','Upper gallery',5.76]].map(([id,floorLabel,y])=>({
    id,floorLabel,y,building:'rungra-dolphinarium',revision:2,estimated:true,trainingEligible:false,
    source:'https://www.bannedthought.net/Korea-DPRK/PictorialKorea/2012/PK2012-10-OCR.pdf#page=10',
    rooms:[],doors:[],features:[],furniture:[]
  }));
  function room(i,name,x,z,w,d){plans[i].rooms.push({kind:'room',name,x,z,w,d})}
  function suite(i,name,x,z,w,d,side=1){
    const y=plans[i].y,b=z+(side===1?d:0);
    room(i,name,x,z,w,d);
    for(const u of [x,x+w])slab(u,z+d/2,.15,d,y,y+3.68,white);
    slab(x+w/2,b-side*d,w,.16,y,y+3.68,white);
    for(const f of [-1,1])slab(x+w/2+f*(w+2.6)/4,b,(w-2.6)/2,.17,y,y+3.68,0xb9d5dc);
    plans[i].doors.push([x+w/2-1.3,b,2.6,0]);
    box(x+w/2,y+3.23,b,2.6,.9,.17,ink);
    box(x+w/2,y+3.72,z+d/2,w,.12,d,white);
    slab(x+w/2,z+d/2-side*(d/2-1),w*.65,.84,y,y+.88,steel);
    for(let j=0;j<3;j++)box(x+w*(.25+j*.23),y+1.21,z+d/2-side*(d/2-1),.63,.65,.52,j%2?blue:cream);
  }
  // A continuous deck around the stairwell, with a separate lower gallery.
  slab(0,-33,64,22,-.34,0,0xd3dadd);
  slab(0,12,64,4,-.34,0,0xd3dadd);
  for(const f of [-1,1])slab(f*24,-6,16,32,-.34,0,0xd3dadd);
  slab(0,37.5,64,27,-.34,.032,0xcccfc9);
  slab(-12,19,40,10,-.34,0,0xd3dadd);
  slab(22,19,20,10,-.34,0,0xd3dadd);
  for(let z=39;z<51;z+=2)box(0,.04,z,64,.014,.035,steel);
  // Lift the finished tile above the terrain paving. Match the first riser.
  slab(0,17,40,18,-5.35,-4.85,0x6e9fb0);
  for(let i=-13;i<13;i++)for(let j=9;j<26;j++){
    if(i>=8&&i<12&&j>=14&&j<24)continue;
    const u=i+.984,v=j+.984,tone=(i+j)%2===0;
    const tint=j===10||j===13||i===-13||i===12?0x296387:tone?0x88b1bf:0x90b6c4;
    quad([i,-4.841,j],[i,-4.841,v],[u,-4.841,v],[u,-4.841,j],tint);
  }
  for(const x of [-9,-3,3]){
    slab(x,18.1,3.4,.56,-4.47,-4.38,cream);
    for(const f of [-1,1])slab(x+f*1.32,18.1,.16,.49,-4.85,-4.47,ink);
    slab(x,18.36,3.4,.085,-4.41,-3.91,steel);
    plans[0].furniture.push([x-1.7,17.82,3.4,.56]);
  }
  room(0,'Underwater viewing',-13,9,26,17);
  for(const f of [-1,1]){
    slab(f*20,17,.24,18,-5,0,ink);
    slab(f*16.5,9,7,.2,-5,0,ink);
  }
  slab(0,26,40,.22,-5,0,ink);
  suite(0,'Filtration',-19,10,6,7);
  suite(0,'Workshop',-19,20,6,6,-1);
  suite(0,'Pump room',13,10,6,7);
  suite(0,'Stores',13,20,6,6,-1);
  // Pool water and the gallery share a cutaway in the main deck. The
  // viewing bay is squared off below the circular coping. The historical
  // four-animal grouping follows Ceta-Base's 2012 transport entries.
  solid(0,9,26,.22,-5,0);
  box(0,-4.61,9,26,.78,.28,ink);
  box(0,-.5,9,26,.58,.28,ink);
  const windowMat=new T.MeshPhongMaterial({color:0x54d6ef,transparent:true,opacity:.16,
    shininess:86,depthWrite:false,side:T.DoubleSide});
  const windows=new T.Mesh(new T.PlaneGeometry(26,3.53),windowMat);
  windows.position.set(0,-2.5,9.05);hall.add(windows);
  for(let i=-6;i<=6;i++){
    box(2*i,-2.54,9.17,.095,4.9,.19,ink);
    box(i*1.9,-.43,11,1.41,.055,.32,0xfffce9);
    box(i*1.9,-4.1,9.24,1.9,.08,.36,white);
  }
  box(0,-4.46,-6.5,32,.28,31,0x269cb5);
  for(const f of [-1,1])box(f*15.93,-2.15,-6.5,.12,4.4,31,0x137ca1);
  for(let j=0;j<15;j++){
    const tint=new T.Color(0x095079).lerp(new T.Color(0x32c1cd),j/14);
    box(0,-4.31+j*.31,-21.9,32,.32,.12,tint.getHex());
  }
  if(!coarse){
    // The journal's metre-scale geometry supplies the same white tip,
    // adult spotting and paired flukes. Two orthogonal morphs propagate
    // a vertical stroke down the peduncle, keeping the head nearly level.
    const points=[],tints=[],bend=[],sweep=[];
    marineSculpt([1000137105,'Stenella attenuata'],(a,b,d,k)=>{
      color.setHex(k);
      for(const [x,y,z] of [a,b,d]){
        points.push(x,y-.32,z);tints.push(color.r,color.g,color.b);
        const t=Math.min(1,Math.max(0,(.15-x)/1.2)),amp=.195*t*t;
        bend.push(0,amp*Math.cos(t*3.8),0);sweep.push(0,amp*Math.sin(t*3.8),0);
      }
    });
    const skin=new T.BufferGeometry();
    skin.setAttribute('position',new T.Float32BufferAttribute(points,3));
    skin.setAttribute('color',new T.Float32BufferAttribute(tints,3));skin.computeVertexNormals();
    skin.morphTargetsRelative=true;
    skin.morphAttributes.position=[bend,sweep].map(a=>new T.Float32BufferAttribute(a,3));
    const coat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x10202a});
    for(let i=0;i<4;i++){
      const dolphin=new T.Mesh(skin,coat);
      dolphin.name='Stenella attenuata';
      // Each lap stays inside the coping, including the ends of the flukes.
      const swim=seconds=>{
        const a=seconds*.149+i*pi/2,r=12.48+.64*Math.sin(a*2+i);
        const depth=1.73+1.18*Math.sin(2*a+.4*i);
        dolphin.position.set(r*Math.sin(a),-depth,r*Math.cos(a)-6);
        dolphin.rotation.set(0,a,-.16*Math.cos(2*a+.4*i),'YXZ');
        dolphin.morphTargetInfluences[0]=Math.sin(6*seconds+i);
        dolphin.morphTargetInfluences[1]=-Math.cos(6*seconds+i);
        dolphin.updateMatrixWorld(true);
      };
      swim(0);
      dolphin.onBeforeRender=()=>swim(performance.now()*.001);
      // The bounding volume covers a single animal, not its entire lap.
      dolphin.frustumCulled=false;hall.add(dolphin);
    }
  }
  for(let i=0;i<28;i++)slab(10,14+(i+.5)*10/28,4,10/28,-5,-5+(i+1)*5/28,0xb5bfc3);
  for(const x of [8,12]){
    slab(x,19,.13,10,-5,1,steel);
    bar([x,1,14],[x,1,24],.08,ink);
  }
  slab(10,14,4,.14,0,1,steel);
  for(const i of [0,1])plans[i].features.push({kind:'stairs',id:'gallery',name:'Gallery stairs',x:10,z:19,to:[i?'B1':'1']});
  room(1,'Gallery stairs',8,14,4,10);
  room(1,'Main pool',-15.45,-21.45,30.9,30.9);
  const arc=(r,a)=>[r*Math.sin(a),-6+r*Math.cos(a)];
  solid(0,-6,32,32,-.34,0);
  const pool=new T.Mesh(new T.CircleGeometry(15.46,96),new T.MeshPhongMaterial({color:0x20acc4,shininess:74,transparent:true,opacity:.43,depthWrite:false,side:T.DoubleSide}));
  pool.rotation.x=-pi/2;pool.position.set(0,.21,-6);hall.add(pool);
  for(let i=0;i<96;i++){
    const a=i*pi/48,b=a+pi/48,[x,z]=arc(15.45,a+pi/96);
    const deck=(a,outer)=>{
      const r=outer?16/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))):15.4;
      return [r*Math.sin(a),0,-6+r*Math.cos(a)];
    };
    quad(deck(a,true),deck(b,true),deck(b,false),deck(a,false),0xd3dadd);
    slab(x,z,1.032,.28,0,.45,white,a+pi/96);
    solid(x,z,1.032,.28,.44,1.25,a+pi/96);
    if(!coarse)for(let j=0;j<3;j++){
      const r=3+((i*71+j*43)%118)/10;
      const ripple=(u,v)=>[(r+v)*Math.sin(a)+u*Math.cos(a),.218,-6+(r+v)*Math.cos(a)-u*Math.sin(a)];
      quad(ripple(-.33,0),ripple(-.04,.03),ripple(.27,0),ripple(0,-.025),0x86e0e2);
    }
  }
  // Stage seascape, distant islands and suspended target balls.
  slab(0,-24,54,.38,0,14,0x82c7e0);
  box(0,2.5,-23.74,54,5,.11,0x2c91b5);
  for(let j=0;j<120;j++){
    const x=-30+j*.5,h=u=>5+Math.max(0,2.5*Math.sin(.27*u)+.4*Math.cos(1.6*u)+.76*Math.sin(.8*u));
    quad([x,5,-23.6],[x+.5,5,-23.6],[x+.5,h(x+.5),-23.6],[x,h(x),-23.6],0x457f77);
    box(x,1+(j*71%38)/10,-23.55,.96,.045,.04,white);
  }
  for(const x of [-8,0,8]){
    const y=x?6.8:8.3;
    bar([x,y,-7],[x,24,-7],.032,steel);
    const ball=new T.Mesh(new T.SphereGeometry(.41,16,12),new T.MeshLambertMaterial({color:0xff7327}));
    ball.position.set(x,y,-7);hall.add(ball);
  }
  panel('릉라곱등어관',0,11,-23.48,14,2.5,0,'#efffff','#134d73');
  // Backstage tanks in pairs of banks with an open central service aisle.
  room(1,'Auxiliary pools',-31,-43,62,19);
  for(const z of [-38.8,-28.6])for(let i=-4;i<4;i++){
    const x=(i+.5)*7.2;
    slab(x,z,5.8,6,0,.95,0x30acbf);
    for(const f of [-1,1]){
      box(x+2.9*f,.59,z,.2,1.18,6,white);
      box(x,.59,z+3*f,6,1.18,.2,white);
    }
  }
  room(1,'Auditorium',-31,-24,62,42);
  room(1,'Entrance hall',-31,18,62,20);
  plans[1].doors.push([0,38,5.6,0]);
  plans[1].features.push({id:'south',kind:'exit',name:'Forecourt',x:0,z:38,outdoors:true,to:[]});
  // Raked banks. A central aisle faces the stage and the east break
  // leaves the underwater gallery stair headroom.
  for(const f of [-1,1])for(let j=0;j<16;j++){
    const r=17.25+j*.79,y=.36*(j+1);
    const spans=f<0?[[.094,.55],[.635,1.075],[1.16,1.615]]:[[.09,.225],[.72,1.13],[1.19,1.665]];
    for(let k=0;k<3;k++){
      const [start,end]=spans[k],n=(f<0?[15,13,13]:[4,13,12])[k]+Math.floor(j/2)+(k===2&&j<2?1:0);
      for(let i=0;i<n;i++){
        const a=f*(start+(end-start)*(i+.5)/n),w=r*(end-start)/n,[x,z]=arc(r,a);
        box(x,y/2,z,w+.055,y,.84,0x9ba8aa,a);
        if(!coarse){
          box(x,y+.41,z,w*.89,.11,.42,0x318cbc,a);
          const [u,v]=arc(r+.21,a);
          box(u,y+.68,v,w*.89,.61,.087,j%4===0?0x499dcc:0x2377a6,a);
          box(x,y+.19,z,.1,.42,.16,ink,a);
        }
      }
      for(let i=0;i<5;i++){
        const a=f*(start+(end-start)*(i+.5)/5);
        solid(...arc(r,a),r*(end-start)/5,.94,0,y+.69,a);
      }
    }
    if(f<0)for(const t of [-1,1]){
      const a=-.5925;
      slab(...arc(r+t*.1975,a),.084*r,.401,0,y+(t<0?-.18:0),steel,a);
    }
  }
  // Bridge to upper concourse and two flanking stairs.
  slab(0,30.66,61.6,14.68,5.43,5.76,white);
  for(let j=0;j<6;j++){
    const a=-.5925,r=29.8+j*1.07;
    slab(...arc(r,a),2.38,1.1,5.43,5.76,white,a);
    for(const f of [-1,1]){
      const [x,z]=arc(r,a+f*.033);
      bar([x,5.76,z],[x,6.8,z],.04,steel);
    }
  }
  bar([-2,6.8,23.4],[2,6.8,23.4],.07,steel);
  for(const f of [-1,1]){
    for(let j=0;j<10;j++)box(f*3.12,5.31,24+j*1.44,.23,.14,.94,0xfff0b7);
    bar([f*1.16,6.8,23.4],[f*1.16,5.78,23.4],.06,steel);
  }
  panel('릉라곱등어관',0,4.65,23.53,6.8,1.09,0,'#fafdf5','#23668b');
  room(2,'Upper concourse',-31,23.3,62,14.7);
  for(const f of [-1,1]){
    for(let j=0;j<32;j++)slab(f*26,12.275+j*.35,3.4,.356,0,.18*(j+1),0xa8b6b7);
    for(const i of [1,2])plans[i].features.push({id:'upper'+f,kind:'stairs',name:'Auditorium stairs',x:f*26,z:23.3,to:[i===1?'2':'1']});
    bar([f*2,6.8,23.4],[f*17,6.8,23.4],.07,steel);
    bar([f*21,6.8,23.4],[f*24,6.8,23.4],.07,steel);
    for(let j=2;j<=24;j+=2)if(j!==18&&j!==20)bar([f*j,5.76,23.4],[f*j,6.8,23.4],.054,ink);
    for(let j=0;j<5;j++){
      const x=f*(4+j*2.6);
      box(x,5.33,31,.92,.12,.4,0xfff7dd);
    }
  }
  suite(1,'Souvenirs',-30,29,10,8,-1);
  suite(1,'Snacks',20,29,10,8,-1);
  suite(1,'Exhibition hall',-19,29,14,8,-1);
  suite(1,'Aquarium',6,29,13,8,-1);
  for(let i=0;i<5;i++){
    box(7.7+i*2.4,1.69,36.4,2.3,1.84,.08,0x199ab1);
    for(let j=0;j<6;j++)box(7.7+i*2.4+.7*Math.cos(4*j+i),1.2+j*.21,36.32,.33,.13,.09,j%2?cream:white);
    bar([-18+i*2.6,1,35.5],[-18+i*2.6,2.36,35.5],.22,cream);
  }
  suite(2,'Lecture theatre',-30,28,18,9,-1);
  for(let j=0;j<4;j++)for(let i=0;i<12;i++)box(-28.6+i*1.35,6.24,30+j*1.35,.68,.92,.49,ink);
  suite(2,'Staff room',-11,28,7,9,-1);
  suite(2,'Projection',-3,28,7,9,-1);
  suite(2,'Office',5,28,8,9,-1);
  suite(2,'Changing room',14,28,8,9,-1);
  suite(2,'Washrooms',23,28,7,9,-1);
  slab(-37,-32,10,18,-.35,0,steel);
  suite(1,'Plant room',-42,-41,10,18);
  for(let i=0;i<5;i++){
    box(-37,4.36,-39+i*3.4,6,1.14,2.3,steel);
    for(let j=0;j<7;j++)box(-40.05,3.95+j*.135,-39+i*3.4,.11,.06,2,ink);
  }
  const obj=new T.Object3D();
  for(const [rows,g] of [[boxes,new T.BoxGeometry()],[round,new T.CylinderGeometry(1,1,1,12)]]){
    const mesh=new T.InstancedMesh(g,new T.MeshLambertMaterial(),rows.length);
    rows.forEach((row,i)=>{
      if(rows===boxes){
        const [x,y,z,w,h,d,col,a,rx]=row;
        obj.position.set(x,y,z);obj.rotation.set(rx,a,0,'YXZ');obj.scale.set(w,h,d);
        mesh.setColorAt(i,color.setHex(col));
      }else{
        obj.position.copy(row[0]);obj.quaternion.copy(row[1]);obj.scale.copy(row[2]);
        mesh.setColorAt(i,color.setHex(row[3]));
      }
      obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);
    });
    mesh.castShadow=!coarse;mesh.receiveShadow=true;hall.add(mesh);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
  hall.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
  function mapAt(e,n,h){
    const [x,z]=local(e,n),y=h-root.position.y-5;
    if(!(Math.abs(x)<31&&z>=-43.4&&z<=38||x>=-42&&x<=-32&&z>=-41&&z<=-23)||y>14||y< -5.6)return;
    const plan=plans[y< -1?0:y>5.2?2:1];
    return {name:'Rungra Dolphinarium',plans,id:plan.id,x,z,planAngle:-yaw,
      room:plan.rooms.filter(r=>x>=r.x&&x<r.x+r.w&&z>=r.z&&z<r.z+r.d).sort((a,b)=>a.w*a.d-b.w*b.d)[0]?.name??plan.floorLabel,
      orientation:'Entrance at bottom',obstacles:[]};
  }
  outline(-31,-43.4,31,38);
  threshold(0,38,0);
  return {root,blocks,publicEntrances,mapAt,rings};
}
export const probes=[anchor,[850,-580],[920,-720],[1050,-730]];
export function garden(T,ground){
  const root=new T.Group();
  planting(T,root,false,(tree,bush,rand)=>{
    for(const [x,z] of [[839, -595], [824, -544], [801, -538], [896, -527], [839, -629], [878, -621], [937, -601], [968, -596], [877, -597], [972, -588], [971, -573], [972, -561], [949, -559], [951, -574], [930, -630], [826, -531], [829, -591], [923, -601], [931, -583], [817, -552], [834, -525], [950, -584], [971, -618], [987, -593], [876, -652], [897, -549], [892, -652], [902, -521], [884, -524], [907, -561], [813, -532], [899, -606], [807, -526], [866, -657], [957, -546], [926, -641], [819, -593], [962, -577], [930, -551], [868, -645], [882, -541], [962, -609], [892, -633], [879, -559], [915, -607], [948, -527], [942, -634], [956, -621], [846, -623], [913, -541], [872, -610], [847, -613], [813, -568], [934, -592], [833, -601], [982, -563], [948, -549], [957, -591], [857, -623], [832, -611], [869, -538], [932, -534], [841, -534], [954, -538], [825, -563], [835, -641], [854, -648], [971, -549], [846, -639], [828, -576], [929, -570], [918, -531], [942, -536], [902, -569], [945, -616], [909, -624], [923, -543], [940, -567], [914, -555], [883, -635], [815, -582], [803, -556], [815, -541], [938, -576], [889, -566], [885, -607], [916, -572], [886, -644], [850, -535], [892, -620], [806, -548], [959, -556], [979, -605], [948, -604], [895, -537], [870, -554], [925, -562], [978, -581], [909, -531], [800, -521], [867, -527], [906, -599], [888, -547], [820, -521], [941, -625], [914, -521], [822, -606], [922, -587], [848, -522], [908, -549], [857, -525], [858, -614], [825, -616], [933, -521], [831, -622], [887, -598], [916, -594], [946, -595], [901, -621], [857, -541], [936, -615], [917, -651], [848, -602], [842, -647], [907, -760], [895, -773], [920, -769], [908, -805], [906, -776], [911, -768], [900, -707], [892, -745], [886, -753], [916, -695], [902, -792], [919, -809], [926, -791], [903, -750], [892, -731], [897, -783], [915, -783], [889, -767], [908, -704], [900, -722], [937, -793], [925, -782], [903, -697], [911, -817], [915, -792], [928, -800], [897, -758], [900, -766], [910, -689], [884, -737], [898, -737], [891, -712], [918, -800], [1028, -644], [1095, -718], [1082, -711], [1050, -706], [1048, -670], [1098, -750], [1070, -806], [1000, -654], [1074, -736], [1031, -672], [1057, -671], [1051, -652], [1061, -687], [1075, -679], [1016, -669], [1036, -697], [1082, -750], [1018, -653], [1041, -689], [1089, -725], [1012, -642], [1073, -727], [1101, -777], [1061, -734], [976, -654], [1066, -667], [1034, -683], [1039, -657], [1065, -714], [1068, -705], [1075, -718], [1094, -732], [1077, -689], [1108, -757], [1055, -725], [984, -646], [1067, -742], [1091, -709], [1031, -663], [1047, -681], [1109, -771], [1083, -695], [1095, -761], [1096, -785], [1074, -747], [1082, -740], [1060, -814], [1054, -660], [1108, -734], [1062, -696], [1009, -650], [1033, -651], [1048, -715], [1064, -725], [1076, -702], [1105, -721], [1045, -697], [1009, -659], [995, -644]]){
      tree(x,ground(x,z)-.26,z,6+rand()*7,rand()<.22);
      if(rand()<.4)bush(x+1,ground(x+1,z)-.08,z,.85+rand());
    }
    for(const f of [-1,1])for(let i=0;i<16;i++){
      const [x,z]=at(f*(14+i),52.6+.5*Math.sin(i*.4));
      bush(x,ground(x,z)-.12,z,1.1+rand()*.55);
    }
  });
  const verts=[],colors=[],col=new T.Color();
  function tile(x,z,X,Z,tint,h){
    col.setHex(tint);
    for(const [u,v] of [[x,z],[x,Z],[X,Z],[x,z],[X,Z],[X,z]]){
      const [e,n]=at(u,v);
      verts.push(e,ground(e,n)+h,n);colors.push(col.r,col.g,col.b);
    }
  }
  for(let i=50;i<81;i++)for(let j=-9;j<9;j++){
    if(i>=61&&i<=69)continue;
    tile(j,i,j+1,i+1,j===-9||j===8?0xac9680:0xc8c6b8,.083);
  }
  for(let i=61;i<70;i++)for(let j=-3;j<3;j++)tile(j,i,j+1,i+.47,0xf2eddb,.225);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  root.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
  return root;
}
