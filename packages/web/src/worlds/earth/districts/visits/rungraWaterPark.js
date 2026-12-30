// Rungna Alpa Mare • OFM 14/13915/6259 POI 4279661052.
// Korea 2012 no 10, PDF p9. Tower heights and counts from article.
// Plan aligned on 12072899172 basketball court. Slide curves, planting,
// tile courses and water surfaces inferred. Static scenery.
import {theatrePlanting as planting} from './theatrePlanting.js';
export const anchor=[844,-342];
const yaw=-.172,c=Math.cos(yaw),s=Math.sin(yaw);
const at=(x,z)=>[844+c*x+s*z,-342-s*x+c*z];
const local=(e,n)=>[c*(e-844)-s*(n+342),s*(e-844)+c*(n+342)];
export function covers(e,n){
  const [x,z]=local(e,n);
  return x> -75&&x< -51&&z> -105&&z< -62;
}
export function hardscape(e,n){
  if(e<760||e>937||n< -478||n> -290)return false;
  const [x,z]=local(e,n);
  return Math.abs(x+3)<68&&z> -106&&z<32;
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
  const root=new T.Group(),blocks=[],V=T.Vector3,pi=Math.PI;
  root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  root.name='릉라물놀이장';
  const boxes=[],posts=[],tubes=[],color=new T.Color(),pale=0xf5f1df,sky=0x56a9cf,blue=0x23699f;
  const box=(x,y,z,w,h,d,tint)=>boxes.push([x,y,z,w,h,d,tint]);
  const wall=(x,z,w,d,h)=>blocks.push([...at(x,z),w,d,yaw,-.3,h]);
  function bar(a,b,r,col=pale){
    const v=new V(...a),end=new V(...b),axis=end.clone().sub(v);
    if(axis.length()<.001)return;
    posts.push([v.lerp(end,.5),new T.Quaternion().setFromUnitVectors(new V(0,1,0),axis.clone().normalize()),new V(r,axis.length(),r),col]);
  }
  const ring=(x,z,y,r,d,h,col)=>posts.push([new V(x,y,z),new T.Quaternion(),new V(r,h,d),col]);
  box(-2,-.24,-59,118,.66,93,0xc58269);
  box(0,-.25,21.25,120,.59,17.5,0xc7b097);
  for(const x of [-13,0,13]){
    box(x,-.11,21.25,4,.34,17.5,0xe6c69e);
    for(const f of [-1,1])box(x+f*1.85,.067,21.25,.14,.016,17.5,0x8f7260);
  }
  if(!coarse)for(let i=0;i<59;i++)for(let j=i%2;j<45;j+=2)
    box(-60+i*2,.092,-104+j*2,1.98,.014,1.98,0xd89c79);
  // Scalloped blue-tile basin with overlapping lobes. Slight offsets
  // avoid coplanar faces where the circular ends meet the broad middle.
  for(const [x,z,w,d,y] of [[-14,-38,20,9,.179],[-31,-40,9,11,.173],[2,-37,10,11,.168]]){
    ring(x,z,.117,w+.7,d+.7,.038,pale);
    ring(x,z,.144,w+.4,d+.4,.018,sky);
    ring(x,z,y,w,d,.024,0x49bdd0);
  }
  box(31,.134,-38,16,.065,20,pale);
  box(31,.178,-38,14.9,.03,18.8,0x2688b4);
  for(let i=0;i<5;i++)box(26+i*2.45,.197,-38,.13,.012,17,0x236b98);
  // The white diving tower has two forked legs, a central X and
  // cantilevered platforms facing west over the rectangular pool.
  for(const x of [39.6,41.3]){
    for(const f of [-1,1]){
      bar([x,.12,-38+f*3.1],[x,9.92,-38-f*3.4],.52);
      bar([x,.12,-38+f*3.1],[x,3.2,-38+f*5.1],.44);
    }
  }
  for(const [z,h] of [[-43,3.2],[-33,3.2],[-40,5],[-36,7.5],[-41.3,10]]){
    box(39,h,z,6.6,.29,2.15,pale);
    for(const f of [-1,1]){
      box(40.3,h+1.04,z+f,4,.064,.07,0xabc2ca);
      for(let j=0;j<5;j++)box(38.3+j,h+.56,z+f,.055,1,.055,0xaababc);
    }
  }
  wall(40.55,-38,2.6,8,3);
  for(let i=0;i<31;i++)box(42.52,.28+i*.316,-41.3,.1,.058,1.5,0xa7b9bd);
  for(const z of [-42.04,-40.56])box(42.52,5.3,z,.08,10.6,.08,pale);
  // Mushroom showers and little parasols on the near deck.
  for(const [x,z] of [[-35,-29],[-21,-32],[-5,-34],[4,-41],[-16,-43]]){
    ring(x,z,.22,1.65,1.65,.06,0x1b998d);
    bar([x,.2,z],[x,2.48,z],.155,blue);
    for(let j=0;j<5;j++)ring(x,z,1.96+j*.13,.21+j*.23,.21+j*.23,.145,sky);
    if(!coarse)for(let j=0;j<18;j++){
      const a=pi*j/9;
      bar([x+1.1*Math.cos(a),2.49,z+1.1*Math.sin(a)],[x+1.39*Math.cos(a),.26,z+1.39*Math.sin(a)],.017,0xa5dfed);
    }
  }
  for(let j=0;j<7;j++){
    const x=[-42,-32,-26,-7,6,28,38][j],z=-21;
    bar([x,.1,z],[x,2.65,z],.046);
    for(let k=0;k<12;k++){
      const a=k*pi/6;
      tubes.push([[x,2.94,z],[x+1.69*Math.cos(a),2.25,z+1.69*Math.sin(a)],[x+1.69*Math.cos(a+pi/6),2.25,z+1.69*Math.sin(a+pi/6)],[0xe96445,0x47a58b,0xf8d741,0x458cbc][k%4]]);
    }
    box(x, .56,z,1.34,.09,1.34,pale);
    for(const f of [-1,1])box(x+f*1.3,.26,z,.44,.42,1.8,0x578bb1);
  }
  // Open white steel launch frame, blue roof and switchback stair flights.
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=-68+i*4.5,z=-99+j*10.5;
    bar([x,-.45,z],[x,18.25,z],.23);wall(x,z,.46,.46,18);
    if(i===3||i===0)for(let k=0;k<5;k++)if(j<3)
      bar([x,k*3.6,z+(k%2)*10.5],[x,3.6*(k+1),z+(1-k%2)*10.5],.09);
  }
  for(let k=1;k<=5;k++){
    box(-61.25,k*3.6,-83,14.4,.26,33,pale);
    box(-68.44,k*3.6+1,-83,.09,.08,33,blue);
    if(!coarse)for(let j=0;j<18;j++)
      box(-63+(k%2)*3,3.6*(k-1)+.2*j,-86+(k%2?j:17-j)*.34,2.65,.14,.37,0xc5d3ce);
  }
  for(const x of [-68,-55])for(const z of [-99,-83,-67])
    bar([x,18,z],[x,21.55,z],.125);
  for(let j=-7;j<=7;j++)box(-61.5+j,22.66-.17*Math.abs(j),-83,1.07,.23,34,0x3684a2);
  // Each sweep uses a transported cross section. Two open chutes
  // and two enclosed blue tubes use separate support frames.
  function slide(points,r,closed,col,steps){
    const curve=new T.CatmullRomCurve3(points.map(p=>new V(...p)));
    const n=coarse?Math.ceil(steps*.55):steps,m=coarse?8:16;
    let last,outer;
    for(let i=0;i<=n;i++){
      const t=i/n,p=curve.getPointAt(t),v=curve.getTangentAt(t);
      const side=new V(-v.z,0,v.x).normalize(),up=side.clone().cross(v).normalize();
      const profile=[],shell=[];
      for(let j=0;j<=m;j++){
        const a=(j/m-.5)*pi*(closed?2:1.16);
        profile.push(p.clone().addScaledVector(side,Math.sin(a)*r).addScaledVector(up,-Math.cos(a)*r).toArray());
        if(!closed){
          shell.push(p.clone().addScaledVector(side,Math.sin(a)*(r+.095)).addScaledVector(up,-Math.cos(a)*(r+.095)).toArray());
          if(last&&j)tubes.push([outer[j-1],shell[j],outer[j],0xd8dee1],[outer[j-1],shell[j-1],shell[j],0xd8dee1]);
          if(j&&(i===0||i===n))tubes.push([profile[j-1],profile[j],shell[j],pale],[profile[j-1],shell[j],shell[j-1],pale]);
        }
        if(last&&j)tubes.push([last[j-1],last[j],profile[j],col],[last[j-1],profile[j],profile[j-1],col]);
      }
      if(last&&(!closed||i%6===0))for(let j=0;j<=m;j+=closed?1:m){
        if(closed&&j)bar(profile[j-1],profile[j],.039,0x354a68);
        if(!closed)bar(last[j],profile[j],.087,pale);
      }
      if(i%Math.ceil(n/10)===0&&p.y>r+2&&p.x> -51){
        bar([p.x,.1,p.z],[p.x,p.y-r+.08,p.z],.174);
        wall(p.x,p.z,.35,.35,p.y-r);
      }
      last=profile;outer=shell;
    }
  }
  slide([[-54,18.7,-69],[-50,18,-69],[-38,5,-69],[-29,2,-69],[-12,2,-69],[2,7,-69],[10,7.5,-69],[23,2,-69],[48,1.72,-69]],1.36,false,0xfaf7ec,100);
  slide([[-54,18.7,-74],[-51,17,-74],[-43,4,-74],[-35,1.7,-74],[-10,1.51,-74],[7,1.49,-74]],1.17,false,0xe4edf3,68);
  for(let k=0;k<2;k++){
    const points=[[-54,17.7-k*2,-95+k*11]];
    for(let j=0;j<=36;j++){
      const a=j*pi/9;
      points.push([-43+7*Math.sin(a)+j*.65,16-k*2-j*.30,-92+k*11-5.1*Math.cos(a)]);
    }
    points.push([-13,3,-96+k*11],[-2,1.45,-92+k*9],[6,1.24,-92+k*9]);
    slide(points,.8,true,k?0x2879ad:0x215b91,150);
  }
  for(const [x,z,w] of [[43,-69,14],[1,-74,14],[2,-92,12],[2,-83,12]])box(x,.17,z,w,.11,3.8,0x64b8ca);
  // Korea 2012 no 10, p9 describes three courts on the bathhouse.
  // OFM 12072899152/162/172. Layout below the roof, equipment,
  // four stairs, finishes and clearances inferred from the site envelope.
  const roof=3.78;
  function slab(x,z,w,d,lo,hi,col){
    box(x,(lo+hi)/2,z,w,hi-lo,d,col);
    blocks.push([...at(x,z),w,d,yaw,lo,hi]);
  }
  slab(0,0,120,25,3.39,roof,0xbc7960);
  box(0,.025,0,119.8,.05,24.8,0xe0d4ba);
  const halls=[],doors=[],furniture=[],features=[],access=[-13,0,13];
  const room=(name,x,z,w,d)=>halls.push({name,x,z,w,d,kind:'room'});
  const exits=(x,z,w,d)=>doors.push([x,z,w,d]);
  const addWall=(x,z,w,d)=>slab(x,z,w,d,-.1,3.4,0xe8e1ce);
  // Two room rows on a central corridor. The three north–south
  // passages also lead directly from the car park to the pool deck.
  const bays=[[-60,-46,'Plant room','Staff changing'],[-46,-32,'Laundry','First aid'],
    [-32,-15,'Showers west','Lockers west'],[-11,-2,'Family changing','Reception'],
    [2,11,'Private changing','Equipment desk'],[15,34,'Showers east','Lockers east'],
    [34,48,'Towel store','Staff office'],[48,60,'Maintenance','Supplies']];
  room('Central passage',-60,-1.6,120,3.2);
  for(const x of access)room(x?'Pool passage':'Entrance hall',x-2,-12.5,4,25);
  for(const sign of [-1,1]){
    const z=sign*7.02;
    for(const [a,b,north,south] of bays){
      const name=sign<0?north:south,w=b-a,x=(a+b)/2;
      room(name,a,sign<0?-12.5:1.6,w,10.9);
      addWall(a,z,.18,10.9);
      if(b===60||[-15,-2,11].includes(b))addWall(b,z,.18,10.9);
      for(const f of [-1,1])addWall(x+f*(w+2)/4,sign*1.6,(w-2)/2,.16);
      exits(x,sign*1.6,2,0);
      box(x,2.85,sign*1.6,2,.16,.26,blue);
      // Ceramic spandrels, window rhythm and white lintel.
      slab(x,sign*12.39,w,.2,0,1.08,0x629aa4);
      slab(x,sign*12.39,w,.2,1.08,2.72,0x597888);
      slab(x,sign*12.39,w,.2,2.72,3.39,pale);
      const panes=Math.ceil(w/2.25);
      for(let j=0;j<=panes;j++)box(a+j*w/panes,1.88,sign*12.39,.095,1.71,.31,pale);
      box(x,1.13,sign*12.39,w,.12,.44,pale);
      box(x,3.28,z,4,.08,.42,0xfff4c9);
      function furnishing(u,v,l,d,h,col){
        slab(u,v,l,d,.05,h,col);furniture.push([u-l/2,v-d/2,l,d]);
      }
      if(/changing|Lockers/.test(name)){
        for(let k=0;k<8;k++){
          const px=a+1+k*.57;
          furnishing(px,10.9*sign,.545,.58,1.97,k%2?0x5b9bad:0x70b4bf);
          box(px,1.31,10.59*sign,.14,.07,.045,pale);
        }
        furnishing(x-1,z,4,.57,.47,0xae7651);
        for(let k=0;k<3;k++)furnishing(b-1.4,(5+2*k)*sign,2.48,.11,2.18,0x7aa6ac);
      }else if(/Showers/.test(name)){
        for(let k=0;k<5;k++){
          const u=a+1.4+k*1.92;
          furnishing(u,-10.4,.11,2.9,2.18,0x95bdc2);
          bar([u+.75,2,-12],[u+.75,2,-11.4],.042);
          ring(u+.75,-11.38,1.96,.15,.15,.06,0xb2bab9);
        }
      }else{
        furnishing(x-1,z,4,.85,1.02,0x7a9ca2);
        furnishing(a+1.1,z,.68,6,1.91,0xb18b67);
        for(let k=0;k<3;k++)box(a+1.1,.7+k*.51,z,.77,.056,6,pale);
        furnishing(b-2,sign*9,2.2,1,.48,0x6794a5);
      }
    }
    for(const x of access){
      exits(x,12.4*sign,4,0);
      features.push({id:'passage-'+x+'-'+sign,kind:'exit',name:sign>0?'South forecourt':'Pool terrace',x,z:12.4*sign,outdoors:true,to:[]});
      box(x,3,sign*12.45,4,.62,.28,blue);
      box(x,3.28,sign*13.15,4.25,.14,1.64,pale);
    }
  }
  for(const x of [-60,60])addWall(x,0,.25,25);
  for(let x=-57;x<=57;x+=6)box(x,3.34,0,1.8,.08,.34,0xfff7c6);
  const chalk=0xfff6d9;
  function stripe(x,z,w,d,col=chalk){box(x,roof+.078,z,w,.022,d,col)}
  function edges(x,z,w,d){
    for(const f of [-1,1]){
      stripe(x+f*w/2,z,.085,d);
      stripe(x,z+f*d/2,w,.085);
    }
  }
  // Muted green court at west, sand at east, both nets across
  // the short axis. The sand court has no attack lines.
  for(const f of [-1,1]){
    const x=f*35.5,w=f<0?18:16,d=f<0?9:8;
    box(x,roof+.032,0,25,.064,16,f<0?0x5a948c:0xe2c791);
    edges(x,0,w,d);
    if(f<0)for(const dx of [-3,0,3])stripe(x+dx,0,.064,d);
    for(const u of [-1,1]){
      const z=u*(d/2+.9);
      slab(x,z,.17,.17,roof,roof+2.74,0x226495);
      box(x,roof+.83,z,.32,1.5,.32,0x3e8ab6);
    }
    for(let j=0;j<=10;j++)bar([x,roof+1.5+j*.1,-d/2-.7],[x,roof+1.5+j*.1,d/2+.7],j===10?.044:.009,j===10?chalk:0x344448);
    for(let j=-d*4-5;j<=d*4+5;j++)box(x,roof+2,j/8,.017,1,.015,0x364348);
  }
  box(0,roof+.032,0,30,.064,18,0x568983);
  edges(0,0,28,15);stripe(0,0,.09,15);
  function arc(x,y,r,start,end,col,t=.039){
    const pt=a=>[x+r*Math.cos(a),y,r*Math.sin(a)];
    for(let i=0;i<32;i++)bar(pt(start+(end-start)*i/32),pt(start+(end-start)*(i+1)/32),t,col);
  }
  arc(0,roof+.084,1.8,0,2*pi,chalk);
  for(const f of [-1,1]){
    stripe(11.1*f,0,5.76,4.85,0xba7765);
    edges(11.1*f,0,5.8,4.9);
    arc(8.2*f,roof+.1,1.8,0,2*pi,chalk);
    arc(12.42*f,roof+.1,6.75,f*pi/2,f*pi/2+pi,chalk);
    slab(15.25*f,0,.28,.28,roof,roof+2.15,0x538599);
    bar([15.25*f,roof+1.9,0],[13*f,roof+3.35,0],.128);
    box(12.85*f,roof+3.37,0,.12,1.12,1.82,pale);
    box(12.77*f,roof+3.29,0,.05,.46,.66,0xc94e31);
    arc(12.48*f,roof+3.11,.235,0,2*pi,0xe3542e,.026);
    for(let j=0;j<10;j++){
      const a=j*pi/5;
      bar([12.48*f+.23*Math.cos(a),roof+3.11,.23*Math.sin(a)],
          [12.48*f+.14*Math.cos(a+.5),roof+2.72,.14*Math.sin(a+.5)],.013);
    }
  }
  const stairDoors=[],stairExits=[];
  for(const f of [-1,1]){
    for(const x of [-19,19]){
      for(let i=0;i<21;i++){
        const z=f*(12.5+(i+.5)*.32),h=roof-i*.18;
        slab(x,z,5.1,.321,-.28,h,i%2?0xdbcdb3:0xe7dac3);
        box(x,h+.013,z+.13*f,5,.022,.049,0xcf9e57);
        for(const side of [-1,1]){
          const u=x+side*2.5;
          blocks.push([...at(u,z),.12,.32,yaw,h-.08,h+1.03]);
          if(i%4===0)bar([u,h,z],[u,h+1,z],.052,blue);
        }
      }
      for(const u of [x-2.5,x+2.5])bar([u,roof+1,12.66*f],[u,1.18,19.06*f],.071,blue);
      stairDoors.push([x,12.5*f,5,0]);
      stairExits.push({id:'stairs-'+x+'-'+f,kind:'exit',name:f<0?'Pool stairs':'Forecourt stairs',x,z:12.5*f,outdoors:true,to:[]});
    }
    for(const [x,w] of [[-40.75,38.5],[0,33],[40.75,38.5]]){
      slab(x,12.43*f,w,.14,roof,roof+.19,blue);
      blocks.push([...at(x,12.43*f),w,.14,yaw,roof,roof+1.18]);
      for(const y of [.58,1.14])box(x,roof+y,12.43*f,w,.065,.12,pale);
      for(let j=0;j<=14;j++)box(x-w*.5+w*j/14,roof+.59,12.43*f,.09,1.18,.1,blue);
    }
    for(const y of [.25,.69,1.15])box(f*59.9,roof+y,0,.14,.09,25,blue);
    for(let j=-12;j<=12;j+=2)box(f*59.9,roof+.6,j,.09,1.2,.11,blue);
    blocks.push([...at(f*59.9,0),.15,25,yaw,roof,roof+1.2]);
  }
  // Wall bands and lintel typography are inferred. Keep the place
  // spelling of OFM node 4279661052 and use directional labels inside.
  function signboard(text,x,y,z,w,h,turn=0){
    if(coarse||typeof document==='undefined')return;
    const canvas=document.createElement('canvas');
    canvas.width=768;canvas.height=128;
    const ink=canvas.getContext('2d');
    ink.fillStyle='#24688a';ink.fillRect(0,0,768,128);
    ink.textAlign='center';ink.textBaseline='middle';
    ink.font='bold 87px "Apple SD Gothic Neo","Noto Sans CJK KR",sans-serif';
    ink.fillStyle='#fff8df';
    const letters=Array.from(text);
    letters.forEach((glyph,i)=>ink.fillText(glyph,384+(i-(letters.length-1)/2)*103,68));
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const mat=new T.MeshBasicMaterial({map});
    mat.addEventListener('dispose',()=>map.dispose());
    const sign=new T.Mesh(new T.PlaneGeometry(w,h),mat);
    sign.position.set(x,y,z);sign.rotation.y=turn;root.add(sign);
  }
  for(const x of access){
    signboard(x?'들어가는 곳':'릉라물놀이장',x,2.992,12.605,3.95,.56);
    signboard('나가는 곳',x,2.992,-12.605,3.95,.56,pi);
    for(const f of [-1,1]){
      for(const z of [-7,7]){
        box(x+f*1.89,.49,z,.11,.92,10.7,0x679da6);
        box(x+f*1.89,1.02,z,.12,.08,10.7,blue);
      }
      box(x+f*1.31,.058,0,.16,.012,24.7,0x729b9f);
    }
    for(const z of [-9,-4,4,9])box(x,3.31,z,1.7,.14,.44,pale);
  }
  for(const f of [-1,1]){
    for(const x of [-54,-39,-23.5,-6.5,6.5,24.5,41,54]){
      const label=(f<0?['기계실','세탁실','샤와실','가족탈의실','탈의실','샤와실','수건보관실','수리실']:
        ['종업원탈의실','치료실','옷보관실','접수처','기재대여','옷보관실','사무실','창고'])[[-54,-39,-23.5,-6.5,6.5,24.5,41,54].indexOf(x)];
      signboard(label,x,2.62,f*1.49,2.13,.36,f<0?0:pi);
    }
  }
  const id='rungra-bathhouse',common={building:id,revision:1,estimated:true,trainingEligible:false,
    source:'https://www.bannedthought.net/Korea-DPRK/PictorialKorea/2012/PK2012-10-OCR.pdf#page=9'};
  const courts=['Volleyball','Basketball','Beach volleyball'].map((name,i)=>({name,x:[-48,-15,23][i],z:-9,w:[25,30,25][i],d:18,kind:'room'}));
  const plans=[{...common,id:'1',y:0,floorLabel:'Bathhouse',rooms:halls,furniture,doors,features},
    {...common,id:'2',y:roof,floorLabel:'Roof courts',rooms:[...courts,{name:'Roof terrace',x:-60,z:-12.5,w:120,d:3.5},{name:'South walk',x:-60,z:9,w:120,d:3.5}],
      furniture:[],doors:stairDoors,features:stairExits}];
  function mapAt(e,n,h){
    const [x,z]=local(e,n);
    if(Math.abs(x)>60||Math.abs(z)>12.5||h<root.position.y-.5||h>root.position.y+roof+2.3)return;
    const plan=plans[h-root.position.y>3.25?1:0];
    const room=plan.rooms.find(q=>x>=q.x&&x<q.x+q.w&&z>=q.z&&z<q.z+q.d);
    return {name:'Rungra Water Park',plans,id:plan.id,x,z,planAngle:-yaw,room:room?.name||(plan.id==='2'?'Roof terrace':plan.floorLabel),
      orientation:'Pool terrace at top',obstacles:[]};
  }
  for(const x of [-63,60])for(let j=-58;j<=10;j+=4){
    box(x,1,j,.12,2,.12,blue);
    for(const y of [.42,1.2,1.94])box(x,y,j,.09,.08,4,sky);
    wall(x,j,.14,4,2);
  }
  for(const x of [-49,47]){
    bar([x,0,-25],[x,10,-25],.103);
    for(const f of [-1,1]){
      bar([x,9.7,-25],[x+f*2.2,10.55,-25],.068);
      box(x+f*2.1,10.54,-25,.91,.17,.39,pale);
    }
  }
  const obj=new T.Object3D();
  for(const [data,g] of [[boxes,new T.BoxGeometry()],[posts,new T.CylinderGeometry(1,1,1,coarse?8:14)]]){
    const parts=new T.InstancedMesh(g,new T.MeshLambertMaterial(),data.length);
    data.forEach((row,i)=>{
      if(data===boxes){
        const [x,y,z,w,h,d]=row;
        obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.quaternion.identity();
      }else{
        obj.position.copy(row[0]);obj.scale.copy(row[2]);obj.quaternion.copy(row[1]);
      }
      obj.updateMatrix();parts.setMatrixAt(i,obj.matrix);parts.setColorAt(i,color.setHex(row[row.length-1]));
    });
    parts.castShadow=parts.receiveShadow=true;root.add(parts);
  }
  const geo=new T.BufferGeometry(),pos=[],rgb=[];
  for(const [a,b,d,col] of tubes){
    color.setHex(col);
    for(const p of [a,b,d]){pos.push(...p);rgb.push(color.r,color.g,color.b)}
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
  const flumes=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  flumes.castShadow=flumes.receiveShadow=true;root.add(flumes);
  planting(T,root,coarse,(tree,bush,rand)=>{
    for(let j=0;j<30;j++){
      if(j===18)continue; // Path to the putting lanes.
      const x=-65+j*4.2;
      tree(x,-.22,-108+rand()*1.1,6.8+rand()*3.1,true);
      bush(x,.12,-105.9,1.25);
    }
    for(let j=0;j<20;j++){
      const z=-102+j*4.25;
      tree(60+rand()*1.3,-.1,z,5.3+rand()*3,true);
      bush(58.6,.14,z,1.18);
    }
    for(let j=0;j<9;j++)tree(-66+rand()*1.3,-.1,-57+j*4.25,6.6+rand()*3.7,j%3===1);
  });
  outline(-60,-12.5,60,12.5);
  for(const u of access)for(const sign of [-1,1])threshold(u,12.4*sign,sign<0?Math.PI:0);
  return {root,blocks,publicEntrances,mapAt,rings};
}
