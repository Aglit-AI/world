// Gold Lane. OFM 14/13915/6260 (12788417562, building parts 11108154020,
// 5942983130). Korea Today, May 2023 pp82–85, satellite roof and front.
// Estimated dimensions within the mapped envelope. One playable main floor.
import {doorLeaf} from '../../../../mechanics/climb/solids.js';
import {theatrePlanting as planting} from './theatrePlanting.js';
export const anchor=[1340.5,723];
const yaw=-.221,c=Math.cos(yaw),s=Math.sin(yaw),pi=Math.PI;
const at=(x,z)=>[1340.5+c*x+s*z,723-s*x+c*z];
function local(e,n){return [c*(e-1340.5)-s*(n-723),s*(e-1340.5)+c*(n-723)]}
export function covers(e,n){
  const [x,z]=local(e,n);
  return x>=-33.7&&x<33.5&&z> -34&&z<54.6||x>=-40&&x< -5.3&&z>=47&&z<73.5;
}
export function hardscape(e,n){
  if(e<1240||e>1400||n<650||n>825)return false;
  const [x,z]=local(e,n);
  return covers(e,n)||x>=-68&&x< -32&&z> -35&&z<51;
}
export function build(T){
  const publicEntrances=[];
  function threshold(u,v,angle){
    const [x,z]=at(u,v);
    publicEntrances.push({x,z,normal:yaw+angle});
  }
  const root=new T.Group(),blocks=[],boxes=[],lights=[],pins=[],balls=[];
  root.name='Pyongyang Gold Lane';root.rotation.y=yaw;root.position.set(anchor[0],0,anchor[1]);
  const white=0xebe7d9,stone=0xd4cbb9,bronze=0x855131,ink=0x293542,steel=0xa1b1b7;
  function piece(x,y,z,w,h,d,t,rx=0,rz=0){boxes.push([x,y,z,w,h,d,t,rx,rz])}
  function stop(x,z,w,d,lo,hi){blocks.push([...at(x,z),w,d,yaw,lo,hi])}
  function wall(x,z,w,d,h,col){
    piece(x,h/2,z,w,h,d,col);stop(x,z,w,d,-2,h);
  }
  function sign(text,x,y,z,w,h,tint){
    const image=document.createElement('canvas');image.width=1536;image.height=144;
    const g=image.getContext('2d');
    g.font='bold 116px sans-serif';g.fillStyle=tint;g.textAlign='center';g.textBaseline='middle';
    g.fillText(text,768,78,1522);
    const map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace;
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:.25}));
    m.rotation.y=-pi/2;m.position.set(x,y,z);root.add(m);
  }
  piece(-50,.005,6,35,.09,81,0x928e87);
  for(let i=0;i<10;i++)for(const z of [-31,20])piece(-58,.054,z+i*2.85,5.1,.015,.075,0xe4dfcd);
  piece(-35.15,.075,6.4,5.1,.14,12.5,stone);
  piece(0,.012,0,66,.16,67.6,0xe1cfaf);
  wall(32.9,0,.45,67.6,7.3,white);
  for(const z of [-33.55,33.55])wall(0,z,66,.44,7.4,stone);
  // Attached southern service wing. Closed where room layouts are unknown.
  wall(0,43.97,66,20.4,7.2,0xddded6);wall(-19,63.76,27.6,19.18,7.2,white);
  piece(0,7.34,44,66.6,.32,20.7,0xbdb7ac);
  piece(-19,7.34,63.8,28,.32,19.5,0xbdb7ac);
  for(const z of [40,46,65,70])for(let i=0;i<3;i++){
    const x=-26+i*5;
    piece(x,7.93,z,3.6,.92,2.5,0xaca79e);
    piece(x,8.41,z,3.1,.07,2,0x716f66);
  }
  for(let j=0;j<14;j++){
    const z=35+j*2.7;
    for(const y of [1.86,5.22]){
      piece(-33.04,y,z,.12,2.4,2.22,0x496674);
      piece(-33.14,y,z,.1,2.42,.083,white);
    }
    piece(-33.2,3.6,z-1.2,.4,7.2,.3,white);
  }
  // West curtain wall. The ground opening and matching contact are split
  // into two jambs, transom and the moving pair below.
  const door=6.4;
  for(const [a,b] of [[-33.45,door-1.2],[door+1.2,33.45]]){
    stop(-32.82,(a+b)/2,.32,b-a,-1,7.25);
    piece(-32.82,.32,(a+b)/2,.42,.55,b-a,white);
    const count=Math.round((b-a)/1.97),pitch=(b-a)/count;
    for(let j=0;j<count;j++){
      const z=a+(j+.5)*pitch;
      if(Math.abs(z-door)<4.7){
        piece(-32.85,1.76,z,.25,2.6,pitch,0x685748);
      }else{
        piece(-32.8,1.83,z,.22,2.55,pitch,[0xa66439,0x8c542d,0xad7950,0x905c40][j%4]);
        for(const k of [-.33,0,.33])piece(-32.92,1.84,z+k*pitch,.06,2.42,.085,0xb48553);
      }
      piece(-33,3.52,z-pitch*.5,.13,6.24,.075,steel);
    }
  }
  for(let j=0;j<34;j++){
    const z=-32.5+j*1.97;
    piece(-32.8,3.74,z,.26,1.3,1.97,0x603e34);
    piece(-32.8,5.47,z,.26,2.18,1.97,[0x955d39,0x70462e,0xa97649][j%3]);
    piece(-33,5.06,z-.98,.13,3.66,.075,steel);
  }
  for(const [a,b] of [[-33.45,door-1.2],[door+1.2,33.45]])piece(-33,.59,(a+b)/2,.15,.08,b-a,steel);
  for(const y of [3.07,4.42,6.55])piece(-33,y,0,.15,.08,67,steel);
  piece(-32.82,2.99,door,.3,.26,2.4,ink);
  stop(-32.82,door,.3,2.4,2.88,7.5);
  piece(-33,7.14,0,1.14,1.68,68.5,white);
  for(let j=-33;j<=33;j++)piece(-33.59,7.14,j,.035,1.6,.026,0xbebcaf);
  sign('평   양   보   링   관',-33.67,7.17,door,20,1.52,'#b52e23');
  piece(-35,3.65,door,5.3,.43,12.2,steel);
  piece(-37.59,3.74,door,.26,1.19,12.3,0x4d6578);
  sign('PYONGYANG GOLD LANE',-37.74,3.75,door,10.3,.83,'#ffe6ad');
  for(const z of [1.5,11.3]){
    wall(-36.83,z,.35,.35,3.59,steel);
    piece(-36.83,.4,z,.61,.62,.61,stone);
  }
  piece(-24,6.56,0,17.8,.39,67.6,0x944d38);
  piece(29.5,6.85,0,7.1,.34,67.6,0xb1a89b);
  // Shallow ridge over the lanes and three glazed pyramids over the lobby.
  for(const side of [-1,1]){
    piece(5+side*10.56,9.15,0,21.36,.39,67.8,0x864635,0,-side*.128);
    for(let j=-33;j<=33;j+=2)piece(5+side*10.56,9.38,j,21.36,.1,.055,0xaf7461,0,-side*.128);
    piece(5,8.7,side*33.54,42,3,.15,white);
    piece(side<0?-15.8:25.85,7.17,0,.38,1.94,67.5,white);
  }
  for(const z of [-19.6,-.5,18.6]){
    const mesh=new T.Mesh(new T.ConeGeometry(10.45,5.4,4,1,false,pi/4),new T.MeshLambertMaterial({color:0x557792,flatShading:true}));
    mesh.position.set(-24.2,9.42,z);root.add(mesh);
    piece(-24.2,12.1,z,1.55,1,1.55,bronze);
  }
  // Match white pin neck and twin red collars on the south end of the roof.
  const profile=[[.056,0],[.061,.04],[.055,.104],[.031,.17],[.023,.235],[.026,.276],[.034,.306],[.031,.346],[.023,.367],[.001,.381]];
  const pin=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),12);
  const landmark=new T.Mesh(pin,new T.MeshLambertMaterial({color:0xf1f2ed}));
  landmark.position.set(-31.6,7.91,31.1);landmark.scale.setScalar(13);root.add(landmark);
  for(const y of [10.9,11.29]){
    const collar=new T.Mesh(new T.CylinderGeometry(.355,.352,.18,24),new T.MeshLambertMaterial({color:0xc23e32}));
    collar.position.set(-31.6,y,31.1);root.add(collar);
  }
  const exteriorCount=boxes.length;
  // Long axis follows the taller central roof. Keep a clear aisle behind
  // the blue seats and offset the lobby counter from the doorway.
  piece(-13,.089,0,8.7,.056,66.9,0x37a8a1);
  piece(-19,.094,0,3.2,.056,66.9,0xa35048);
  piece(-26,.102,0,10.3,.042,66.9,0xcebda7);
  for(let i=-16;i<=16;i++)piece(-26,.126,i*2,10.3,.008,.027,0x9c907d);
  for(const z of [-16,21]){
    wall(-25,z,1.24,12,1.02,0x99684b);
    piece(-25,1.075,z,1.43,.125,12.24,stone);
    for(let j=-5;j<=5;j+=2){
      piece(-25.63,.52,z+j,.04,.73,1.78,0xb88762);
      piece(-24.94,1.35,z+j,.1,.41,.53,ink);
    }
  }
  // Pin deck, fluted wall over the masks, and score displays.
  wall(19.5,0,.6,67,7.8,ink);
  piece(16.37,1.55,0,.27,1.54,67,0x72b7cb);
  piece(16.19,1.6,0,.1,.32,67,0xffdf6b);
  stop(16.32,0,.32,67,.78,7.8);
  for(let j=0;j<40;j++){
    const z=(j-19.5)*1.55;
    for(let k=0;k<9;k++){
      const a=(k+.5)*pi/18;
      piece(16.1-3.55*(1-Math.cos(a)),2.28+3.55*Math.sin(a),z,.15,.65,1.55,
        j<7||j>=33?0xba3f38:0xd8642c,0,a);
      piece(16.01-3.55*(1-Math.cos(a)),2.28+3.55*Math.sin(a),z-.75,.16,.66,.04,white,0,a);
    }
    piece(1.9,.108,z,28.2,.06,1.545,0xbd6438);
    for(let q=0;q<7;q++)
      piece(2.12,.142,z+(q-3)*.15,27.65,.036,.15,[0xe6ac61,0xe2ac70,0xdda25c,0xe9b87b][(q+j)%4]);
    for(const k of [-1,1]){
      piece(6.5,.134,z+k*.63,19.97,.046,.17,0x843f37);
      piece(6.5,.156,z+k*.744,19.97,.036,.072,white);
    }
    piece(-3.5,.167,z,.061,.012,1.05,ink);
    for(let q=-3;q<=3;q++)piece(1.1-.21*Math.abs(q),.17,z+q*.12,.15,.018,.045,bronze);
    for(let r=0;r<4;r++)for(let k=0;k<=r;k++){
      const x=14.79+r*.266,v=z+(k-r/2)*.305;
      pins.push([x,.16,v,1,1,1,white]);
      piece(x,.402,v,.055,.036,.055,0xc04135);
    }
    if(j%2)continue;
    const mid=z+.775;
    piece(15.67,3.12,mid,.19,1.47,2.86,ink);
    piece(15.55,3.15,mid,.06,1.25,2.67,j%6?0x96c9a1:0xbfa5d3);
    for(let k=0;k<10;k++)piece(15.505,3.15,mid+(k-4.5)*.262,.03,1.15,.017,white);
    for(let k=-2;k<=2;k++)piece(15.49,3.15+k*.22,mid,.02,.021,2.6,white);
    // Red return hood, rails, balls and terminal between each lane pair.
    piece(-6.8,.44,mid,1.1,.59,.48,0xdf542a);
    piece(-7.32,.45,mid,.09,.34,.32,ink);
    for(const k of [-1,1])piece(-8.35,.4,mid+k*.12,2,.09,.07,white);
    stop(-7.8,mid,3.15,.46,-.1,.83);
    for(let k=0;k<4;k++)balls.push([-8.97+k*.28,.5,mid,.118,.118,.118,[0x38263f,0x222629,0x1d6885,0xab3834][k]]);
    piece(-10.27,.51,mid,.22,.89,.21,ink);
    piece(-10.35,1.03,mid,.175,.53,.9,white,0,-.21);
    piece(-10.451,1.01,mid,.035,.44,.79,0x406779,0,-.21);
    // Soft-lit score grids. Leave unused score fields empty.
    for(let row=0;row<3;row++){
      const a=(row-1)*.099;
      lights.push([-10.48+a*.21,1.015+a,mid,.024,.073,.68,row===0?0xb3ddda:0x6e95a5,0,-.21]);
    }
    for(let col=0;col<10;col++)piece(-10.495,1.015,mid+(col-4.5)*.065,.015,.29,.008,ink,0,-.21);
    stop(-10.3,mid,.38,.84,0,1.3);
    for(let k=0;k<3;k++){
      const v=mid+(k-1)*.59;
      piece(-13.16,.35,v,.15,.47,.15,ink);
      piece(-13.16,.16,v,.49,.064,.34,ink);
      piece(-13.523,.99,v,.018,.46,.426,0x263f8b);
      piece(-13.535,.89,v,.016,.03,.32,0x4971ab);
      piece(-13.16,.59,v,.56,.14,.55,white);
      piece(-13.16,.68,v,.52,.06,.485,0x324fac);
      piece(-13.46,.94,v,.105,.69,.55,white,0,.065);
      piece(-13.39,.97,v,.06,.52,.482,0x324fac,0,.065);
    }
    stop(-13.24,mid,.71,1.74,0,1.29);
  }
  // Crimson ledge and spectator ball racks behind the circulation aisle.
  for(const z of [-24,-13,-2,17,28]){
    for(const v of [z-3.4,z+3.4])piece(-18.7,.53,v,.66,.87,.12,bronze);
    piece(-18.7,1.02,z,.9,.13,7.8,0x962e32);
    piece(-18.7,.57,z,.68,.1,7.6,0x775338);
    stop(-18.7,z,.9,7.8,0,1.08);
    for(let j=0;j<12;j++)balls.push([-18.56,.73,z-2.9+j*.43,.112,.112,.112,
      [0x433145,0x517376,0x315c92,0x963242][j%4]]);
  }
  // A single atlas for the 40 pinsetter numbers. Looking east, the
  // north end is at the left. No invented scores or customer names.
  const numbers=document.createElement('canvas');numbers.width=4096;numbers.height=64;
  const g=numbers.getContext('2d');
  g.font='bold 46px sans-serif';g.textAlign='center';g.fillStyle='#fff4be';
  for(let i=0;i<40;i++)g.fillText(String(i+1),(i+.5)*4096/40,47);
  const tex=new T.CanvasTexture(numbers);tex.colorSpace=T.SRGBColorSpace;
  const marks=new T.Mesh(new T.PlaneGeometry(62,.68),new T.MeshBasicMaterial({map:tex,alphaTest:.22}));
  marks.rotation.y=-pi/2;marks.position.set(16.13,1.12,0);root.add(marks);
  for(const x of [-29,-22,-16,-11,-5,1,7,13]){
    const height=x< -16?6.21:7.14;
    for(let j=-5;j<=5;j++)lights.push([x,height,j*5.9,.32,.07,5.68,0xfff5d9]);
  }
  for(const z of [-33.29,33.29])for(let i=0;i<7;i++)
    piece(-9+i*3.12,3.6,z,1.27,8,.085,0xe2ae48,0,-.58);
  function batch(geom,rows,mat){
    const obj=new T.Object3D(),color=new T.Color(),mesh=new T.InstancedMesh(geom,mat,rows.length);
    rows.forEach(([x,y,z,w,h,d,tint,rx=0,rz=0],i)=>{
      obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,0,rz);obj.updateMatrix();
      mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,color.setHex(tint));
    });
    mesh.receiveShadow=true;root.add(mesh);return mesh;
  }
  const soft=()=>new T.MeshLambertMaterial({emissive:0x26201b});
  batch(pin,pins,soft());batch(new T.SphereGeometry(1,12,8),balls,soft());
  batch(new T.BoxGeometry(),lights,new T.MeshBasicMaterial());
  batch(new T.BoxGeometry(),boxes.slice(0,exteriorCount),soft()).castShadow=true;
  // Lighting under the opaque roof is fixed by the fluorescent strips.
  // Preserve the local colour of the carpet and wood in shade.
  const inside=new T.MeshLambertMaterial({emissive:0xffffff});
  inside.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance = diffuseColor.rgb * .48;');
  };
  inside.customProgramCacheKey=()=> 'gold-lane-strip-light';
  batch(new T.BoxGeometry(),boxes.slice(exteriorCount),inside);
  // Two moving glazed leaves share the exact transform of their contacts.
  const leaves=[];
  for(const side of [-1,1]){
    const panel=new T.Group();panel.name='gold-lane-west-'+side;
    const bar=(y,z,w,h,d,col,opacity=1)=>{
      const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:col,opacity,transparent:opacity<1}));
      mesh.position.set(0,y,z);panel.add(mesh);
    };
    bar(1.49,0,.055,2.64,1.14,0x6292a1,.38);
    for(const k of [-1,1])bar(1.5,k*.57,.12,2.76,.06,ink);
    for(const y of [.17,1.12,2.83])bar(y,0,.12,.09,1.16,steel);
    panel.position.set(-32.82,0,door+side*.6);
    root.add(panel);leaves.push({panel,side});
  }
  let amount=0,last=0;
  function move(){
    for(const leaf of leaves){
      const dz=leaf.side*(.6+1.24*amount);
      leaf.panel.position.z=door+dz;
      leaf.shift?.(0,dz);
    }
  }
  function connect(store,e,n,y){
    const [x,z]=at(-32.82,door);
    for(const leaf of leaves)leaf.shift=doorLeaf(store,e+x,y+.12,n+z,yaw);
    move();
  }
  function follow(e,n){
    const [x,z]=local(e,n),now=performance.now();
    const dt=Math.min(.1,(now-last)/1000);last=now;
    const near=Math.abs(x+32.82)<5.7&&Math.abs(z-door)<2.52;
    const next=near?Math.min(1,amount+dt*2.6):Math.max(0,amount-dt*1.36);
    if(next!==amount){amount=next;move()}
  }
  const name='Pyongyang Gold Lane',id='osm12788417562_13915_6260';
  const rooms=[{name:'Entrance hall',x:-32.82,z:-33.4,w:15.82,d:66.8,kind:'room'},
    {name:'Bowling lanes',x:-17,z:-33.4,w:33.25,d:66.8,kind:'room'}];
  const furniture=[[-25,-16,1.24,12],[-25,21,1.24,12]];
  for(let j=0;j<20;j++){
    const z=(j-9.5)*3.1;
    furniture.push([-13.24,z,.71,1.74],[-10.3,z,.38,.84],[-7.8,z,3.15,.46]);
  }
  for(const z of [-24,-13,-2,17,28])furniture.push([-18.7,z,.9,7.8]);
  const plans=[{id:'1',building:id,revision:1,y:0,floorLabel:'Main hall',estimated:true,trainingEligible:false,
    source:'https://kkfonline.com/wp-content/uploads/2023/05/Dpr-Korea-Juche-112-5.pdf#page=44',
    rooms,furniture,doors:[[-32.82,door,0,2.4],[-17,0,0,66.8]],
    features:[{id:'gold-west',kind:'exit',name:'West forecourt',x:-32.82,z:door,outdoors:true,to:[]}]}];
  function mapAt(e,n,h){
    const [x,z]=local(e,n);
    if(x< -32.82||x>16.25||Math.abs(z)>33.4||h<root.position.y-.5||h>root.position.y+6.2)return;
    return {name,plans,id:'1',x,z,planAngle:-yaw,room:rooms[x< -17?0:1].name,
      orientation:'West entrance at left',obstacles:[]};
  }
  threshold(-32.82,door,-Math.PI/2);
  return {root,blocks,publicEntrances,follow,connect,mapAt,rings:[[[-33,-33.8],[33,-33.8],[33,54],[-5,54],[-5,73],[-33,73]].map(p=>at(...p))]};
}
export const probes=[anchor,at(-68,26),at(-68,-26),at(47,-19),at(80,37),at(-55,65)];
export function garden(T,ground){
  const root=new T.Group();
  planting(T,root,false,(tree,bush,rand)=>{
    // Estimated planting within OFM clearances. Keep the centre of the
    // rear court, service lane and west approach clear.
    for(const [x,stations] of [
      [-69,[-89,-82,-75,-68,-61,-54,-47,-40,51,58,65,72,79,86]],
      [-55,[-82,-68,-61,-54,-47,-40,51,58,65,72]],
      [-45,[-54,-47,-40,58,65,72]],
      [40,[-61,-54,-47,-40,-33,-26,-19,9,16,23,30]],
      [47,[-33,-26,-19,16,23,30]], [56,[-40,-33,-26,-19,-12,16]],
      [64,[-12,-5,16]], [72,[23,30,37,44]], [80,[16,23,30,37,44]]
    ]){
      for(const z of stations){
        const [e,n]=at(x,z),pine=x!==-69&&rand()<.24;
        tree(e,ground(e,n)-.14,n,6.7+rand()*4.1,pine);
        const r=rand()*.38+.68;
        for(let j=-2;j<=2;j++){
          const [a,b]=at(x+.48*Math.sin(j+z),z+1.03*j);
          bush(a,ground(a,b)-.12,b,r*(1-.08*Math.abs(j)));
        }
      }
    }
    for(const z of [-33,-26,-19,-12,22,29,36,43]){
      const [e,n]=at(-69,z);
      tree(e,ground(e,n)-.12,n,6.8+rand()*3,z===43);
      for(let j=-2;j<=2;j++)bush(e,ground(e,n+j)-.1,n+j,.67);
    }
  });
  return root;
}
