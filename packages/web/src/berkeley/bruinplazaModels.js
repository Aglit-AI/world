import * as T from 'three';
import {sculpture,reliefFinish} from './artGeometry.js';
import {handmade} from './handmade.js';

// One upright frame, +z follows the animal's stride. The step lengths,
// plaque, ashlar courses and direction are photo estimates. See UCLA's
// side view https://dts.ucla.edu/sites/default/files/media/images/bruin-bear_1.jpg
// and https://wp.dailybruin.com/images/2024/09/web.ns_.worldrank.JHan_.jpg
const turn=Math.PI/2;
bruinplaza.pavingOutline=id=>id==='ucla-inverted-fountain'?
  Array.from({length:72},(_,i)=>[7.72*Math.cos(i*Math.PI/36),7.72*Math.sin(i*Math.PI/36)]):[[-2.55,-1.49],[2.55,-1.49],[2.55,1.49],[-2.55,1.49]];
export function bruinplaza({id,x,z,work},ground,{parent,bindVisitSlab},store,offset){
  if(id==='ucla-inverted-fountain')return invertedFountain(x,z,ground,parent,store,offset,bindVisitSlab);
  if(id!=='ucla-the-bruin')return;
  const k=sculpture(x,z,ground,store,offset);
  const {vertices,rgb,indices,base,frame,grade,contact,block,oval,beam,grid,face}=k;
  const {sin,cos,PI}=Math,tau=2*PI,sides=[-1,1];
  const bronze=0x494a45,deep=0x242828,worn=0x887357,black=0x191816;
  const components=[];
  let start=0;
  function part(label){
    components.push({id:id+'/'+label,glass:false,lightSource:false,start,count:indices.length-start});
    start=indices.length;
  }
  frame(0,0,turn);
  const top=Math.max(...sides.flatMap(i=>sides.map(j=>grade(i*.91,j*2.1))))+.42;
  const low=Math.min(...sides.flatMap(i=>sides.map(j=>grade(i*.91,j*2.1))))-.18;
  // Brick outlines follow the sloping pavement. The cap is level.
  const at=(u,v)=>[u,grade(u,v)+.092,v];
  if(store)for(const side of sides){
    for(let j=0;j<27;j++){
      const a=-2.55+j*5.1/27,b=a+5.1/27-.008,l=side*.945,r=side*1.22;
      face([at(l,a),at(l,b),at(r,b),at(r,a)],j%3?0x985d47:0xaa7357);
    }
  }
  block(0,(top+low)/2-.054,0,1.73,top-low-.108,4.08,0x8f7c63);
  for(let i=0;i<5;i++)block(0,(top+low)/2-.052,(i-2)*.827,1.79,top-low-.104,.822,i%2?0xc6ad88:0xbfa684);
  block(0,top-.052,0,1.83,.104,4.17,0xd4bb93);
  contact(0,0,1.83,4.17,top);
  block(0,top+.011,1.794,.52,.022,.286,0x57473a);
  block(0,top+.024,1.794,.495,.006,.259,0x80694f);
  for(const i of [-1,1])for(const j of [-1,1])oval(.221*i,top+.029,1.794+.103*j,.008,.004,.008,worn);
  part('terrace');
  // Section stations follow the rounded hindquarters, saddle, high
  // shoulder and neck. Paired diagonal ripples break the cast surface.
  const coat=(u,v)=>.008*sin(u*41+v*69)+.005*cos(u*59-v*44)+.004*sin(v*143+u*24);
  function loft(stations,legs=false){
    grid(48,(stations.length-1)*6,(u,v)=>{
      const d=v*(stations.length-1),i=Math.min(stations.length-2,Math.floor(d)),t=d-i;
      const [a,h,b,w,r]=stations[i].map((q,j)=>q+(stations[i+1][j]-q)*t);
      const angle=tau*u,fur=coat(angle,v);
      return legs?[a+(w+fur)*cos(angle),h+top,b+(r+fur)*sin(angle)]:
        [a+(w+fur)*cos(angle),h+top+(r+fur)*sin(angle),b];
    },bronze);
  }
  const body=[[0,1.02,-1.32,.012,.012],[0,1.06,-1.26,.21,.24],[0,1.1,-1.07,.351,.426],
    [0,1.145,-.83,.404,.511],[0,1.16,-.42,.416,.527],[0,1.19,-.02,.438,.526],
    [0,1.226,.35,.456,.562],[0,1.22,.57,.451,.572],[0,1.23,.8,.404,.482],
    [0,1.263,1.01,.323,.35],[0,1.31,1.15,.19,.185],[0,1.31,1.19,.01,.01]];
  loft(body);
  contact(0,-.02,.79,2.12,top+1.68,0,top+.69);
  contact(0,.48,.84,.62,top+1.79,0,top+1.06);
  const ball=(a,h,b,w,r,d,c=bronze,lean=0,pitch=0,n=14)=>oval(a,top+h,b,w,r,d,c,lean,pitch,n);
  for(const s of sides)for(const front of [false,true]){
    const a=s*.288,toe=front?(s>0?1.00:.5):(s>0?-.60:-1.26);
    const knee=front?.51:-.75;
    loft([[a,.045,toe,.12,.145],[a,.16,toe-.032,.137,.17],
      [a,.36,toe-.026,.145,.166],[a,.66,(toe+knee)/2,.168,front?.211:.257],
      [a*.89,.91,knee,.193,.307],[a*.74,1.23,knee,.216,.325],
      [a*.65,1.43,knee,.145,.235],[a*.6,1.48,knee,.02,.02]],true);
    ball(a,.103,toe+.058,.156,.103,.205);
    for(let j=-2;j<=2;j++){
      const b=toe+.222-.012*j*j;
      ball(a+j*.059,.066,b,.039,.061,.081,deep);
      beam([a+j*.059,top+.077,b+.052],[a+j*.06,top+.019,b+.108],.021,worn,.004,7);
    }
    contact(a,toe+.055,.297,.438,top+.45,0,top);
    contact(a,(toe+knee)/2,.287,.414,top+.95,0,top+.37);
  }
  part('stride');
  ball(0,1.464,1.062,.345,.331,.357,bronze,0,-.14,24);
  for(const s of sides){
    ball(s*.242,1.702,1.02,.099,.114,.08,bronze,-s*.33);
    ball(s*.242,1.709,1.08,.055,.072,.029,deep,-s*.33);
    ball(s*.183,1.529,1.335,.059,.046,.04,deep);
    ball(s*.183,1.534,1.36,.024,.022,.022,black);
    ball(s*.176,1.588,1.317,.107,.036,.062,bronze,s*.23);
    ball(s*.088,1.435,1.405,.134,.096,.125,bronze,s*.17);
    for(let j=0;j<6;j++){
      const a=.041+j*.021,b=1.526-.004*j;
      beam([s*a,top+1.389,b],[s*a,top+(j===5?1.31:1.354),b+.008],j===5?.017:.01,worn,.003,7);
      beam([s*a,top+1.258,b],[s*a,top+(j===4?1.304:1.281),b+.006],.011,worn,.004,7);
    }
  }
  ball(0,1.324,1.403,.181,.134,.094,black);
  ball(0,1.202,1.388,.185,.074,.155,bronze,0,-.13);
  ball(0,1.546,1.485,.119,.071,.075,worn);
  for(const s of sides)ball(.054*s,1.55,1.55,.025,.018,.013,black);
  contact(0,1.275,.47,.531,top+1.71,0,top+1.14);
  part('muzzle');
  // Tapered locks around the ruff and shoulders, cut from the same
  // bronze as the body. No texture or source photograph is embedded.
  for(const s of sides)for(let j=0;j<13;j++)for(let i=0;i<9;i++){
    const angle=-1.03+i*.243+.055*sin(j*3+i);
    const a=s*(.415+.034*cos(j*.24))*cos(angle),h=top+1.214+.539*sin(angle),b=.83-j*.103;
    beam([a*.87,h+.07,b+.094],[a*1.07,h-.072,b-.064],.048,j%3?bronze:0x414640,.004,6);
  }
  part('coat');
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const mat=reliefFinish(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.59,metalness:.29}));
  const mesh=new T.Mesh(geo,mat);
  mesh.name=work.name;mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  Object.assign(mesh.userData,handmade,{id,components,glass:false,lightSource:false});
  geo.addEventListener('dispose',()=>mat.dispose());
  parent.add(mesh);
}


// Franz Hall Court. UCLA describes a 12 ft opening and 5 ft drop.
// The outer radius and southern displacement are estimates from Esri
// World Imagery 20/179304/418626. The historic and modern photographs
// both show a rounded brick cap, three wall courses and a shallow race.
// https://newsroom.ucla.edu/magazine/inverted-fountain-howard-troller
// https://www.asucla.ucla.edu/ucla/inverted-fountain-ucla
function invertedFountain(x,z,ground,parent,store,offset,bindVisitSlab){
  const k=sculpture(x,z,ground,store,offset);
  const {face,grade,vertices,indices,rgb,contact,disk,post}=k;
  const {sin,cos,PI}=Math,turn=2*PI;
  const well=1.8288,shift=1.84,drop=1.524,R=7.70;
  const beach=6.03,inner=6.67;
  const level=Array.from({length:48},(_,i)=>grade(R*cos(i*turn/48),R*sin(i*turn/48)));
  const y=Math.max(...level)+.148,cap=y+.36,bottom=Math.min(...level)-.14;
  const polar=(a,r,h,d=0)=>[r*cos(a),h,r*sin(a)+d];
  const segment=(a,b,r,h,t,v,color)=>face([polar(a,r,h),polar(b,r,h),polar(b,t,v),polar(a,t,v)],color);
  let seed=19680318;
  function random(){seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
  const brick=['#9b7362','#896556','#946e59','#aa8068','#896457','#936c5a'];
  const stone=['#624735','#80542c','#ab7840','#806548','#534435','#625442','#9d8760','#d3c4a3'];
  const pick=tones=>tones[Math.floor(random()*tones.length)];
  // The deck is a ring, with contact strips following the same radii.
  const n=112;
  for(let i=0;i<n;i++){
    const a=i*turn/n,b=(i+1)*turn/n;
    segment(a,b,R-.016,bottom,R-.016,cap-.009,'#b3a794');
    segment(a,b,inner+.018,cap-.009,inner+.018,bottom,'#564839');
    segment(a,b,inner+.018,cap-.009,R-.016,cap-.009,'#b4a28a');
    segment(a,b,beach,y-.046,inner+.02,y-.058,'#4a422e');
    const r=(R+inner)*.5;
    if(i%2===0)contact(r*cos(b),r*sin(b),2*R*Math.tan(turn/n)+.016,R-inner,cap,PI/2-b,bottom);
    for(let j=0;j<3;j++){
      const u=a+(j%2)*PI/n+.00065,v=u+turn/n-.0013;
      const h=cap-.125*j;
      segment(u,v,R,h-.009,R,h-.123,pick(brick));
      segment(u,v,inner,h-.123,inner,h-.009,pick(brick));
    }
    for(let j=0;j<5;j++){
      const u=a+(j%2)*PI/n+.00065,v=u+turn/n-.0013;
      segment(u,v,inner+j*.206+.004,cap,inner+(j+1)*.206-.004,cap,pick(brick));
    }
  }
  // An eccentric annulus joins two true circles. Keep the bottom visible
  // through the moving water and remove terrain only inside its footprint.
  const ring=(a,t,h)=>polar(a,well+(beach-well)*t,h,shift*(1-t));
  for(let j=0;j<9;j++)for(let i=0;i<n;i++){
    const a=i*turn/n,b=(i+1)*turn/n,h=y-.062;
    face([ring(a,j/9,h),ring(b,j/9,h),ring(b,(j+1)/9,h),ring(a,(j+1)/9,h)],pick(stone));
  }
  for(let i=0;i<430;i++){
    const a=random()*turn,r=Math.sqrt(random())*(beach-.18),u=r*cos(a),v=r*sin(a);
    if(Math.hypot(u,v-shift)<well+.2)continue;
    const w=.07+random()*.145,h=.032+random()*.074,d=w*(.48+.49*random()),color=pick(stone);
    const at=(j,t)=>[u+cos(j*turn/7)*w*(1-.47*t),y-.058+t*h,v+sin(j*turn/7)*d*(1-.47*t)];
    for(let j=0;j<7;j++){
      face([at(j,0),at(j,1),at(j+1,1),at(j+1,0)],color);
      face([at(j+1,1),at(j,1),[u,y-.05+h,v]],color);
    }
  }
  // Keep the full drop in the object. When the sampler cannot accept a
  // cut, the surface still has a dark throat just below the spill edge.
  disk(0,shift,y-drop-.04,.05,well+.04,'#233d3b',well+.04,88);
  const release=store&&bindVisitSlab?.(ground,parent,[x,z+shift,1,0],[[-1.91,1.91,-1.91,1.91]]);
  if(store&&!release)disk(0,shift,y-.104,.014,well,'#254342',well,80);
  post(0,0,inner,y-.035,bottom);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const masonry=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86});
  const seat=new T.Mesh(geometry,masonry);
  seat.name='Inverted Fountain';
  seat.position.set(x,k.base,z);seat.castShadow=seat.receiveShadow=true;
  Object.assign(seat.userData,handmade,{glass:false,lightSource:false});
  const waterPos=[],waterIndex=[],uv=[];
  const rows=[[inner,0,.014,0],[beach,0,.009,.64],[well+.36,shift-.16,.003,4.46],
    [well+.06,shift,0,4.76],[well,shift,-.048,4.84],[well-.065,shift,-.24,5.04],
    [well-.21,shift,-drop,6.32]];
  rows.forEach(([r,d,h,len],j)=>{
    for(let i=0;i<=n;i++){
      const a=turn*i/n;
      waterPos.push(...polar(a,r,y+h,d));
      uv.push(i/n,len);
      const m=waterPos.length/3-1;
      if(j&&i)waterIndex.push(m-n-2,m-1,m,m-n-2,m,m-n-1);
    }
  });
  const sheet=new T.BufferGeometry();
  sheet.setAttribute('position',new T.Float32BufferAttribute(waterPos,3));
  sheet.setAttribute('uv',new T.Float32BufferAttribute(uv,2));sheet.setIndex(waterIndex);
  sheet.computeVertexNormals();
  const water=new T.MeshPhongMaterial({transparent:true,opacity:.46,shininess:87,specular:0x93bfc1,
    depthWrite:false,side:T.DoubleSide});
  const time={value:0};
  water.onBeforeCompile=shader=>{
    shader.uniforms.inwardTime=time;
    shader.vertexShader='varying vec2 flowUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nflowUV=uv;');
    shader.fragmentShader='varying vec2 flowUV; uniform float inwardTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float fall=smoothstep(4.49,4.92,flowUV.y);
      float angle=flowUV.x*6.2831853;
      float travel=flowUV.y-inwardTime*.76;
      float wave=sin(travel*17.+sin(angle*27.+travel*4.)+sin(angle*63.-travel*2.));
      float streak=.5+.5*sin(91.*angle+.65*sin(51.*angle+travel*6.));
      float white=smoothstep(.71,1.,wave*.46+streak*.68);
      diffuseColor.rgb=mix(vec3(.108,.158,.143),vec3(.37,.65,.69),fall)+
        vec3(.66,.76,.77)*(white+fall*streak*.62);
      diffuseColor.a=.19+.31*white+fall*.47;
    `);
  };
  water.customProgramCacheKey=()=>'franz-inward-1';
  const spill=new T.Mesh(sheet,water);
  spill.onBeforeRender=()=>{time.value=performance.now()*.001};
  Object.assign(spill.userData,handmade,{glass:false,lightSource:false});
  seat.add(spill);parent.add(seat);
  geometry.addEventListener('dispose',()=>{release?.();masonry.dispose()});
  sheet.addEventListener('dispose',()=>water.dispose());
}
