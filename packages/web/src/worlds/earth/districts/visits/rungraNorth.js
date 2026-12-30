// Upper court. Local axes continue the lower swing plaza. OFM 14/13915/6259
// 24560220, 75047256091, 540395240. Satellite footprints, Korea magazine
// Nov 2013 PDF p17, Mar 2014 p20 and Sep 2019 p15. Building assignments,
// subdivisions, heights and recreation equipment positions are inferred.
import {islandPlanting as plant} from './pyongyangPlanting.js';
export const anchor=[1232.04,-1197.22];
const yaw=-Math.atan2(.6,.8),pi=Math.PI,tau=2*pi;
const at=(x,z)=>[1119+.8*x-.6*z,-881+.6*x+.8*z];
const local=(e,n)=>[.8*(e-1119)+.6*(n+881),.8*(n+881)-.6*(e-1119)];
export function covers(e,n){
  const [x,z]=local(e,n);
  return Math.hypot(x+32.1,z+573.9)<13||
    Math.abs(x-78)<4.5&&Math.abs(z+619.4)<18.5||
    Math.abs(x-49.3)<2.3&&Math.abs(z+672.2)<2.4||
    Math.abs(x+69.5)<2.5&&Math.abs(z+670.2)<2.6||
    x> -163&&x< -65&&z> -459&&z< -373||
    x> -103&&x< -51&&z> -525&&z< -463||
    Math.abs(x+132)<6&&Math.abs(z+486)<13||
    Math.abs(x+59)<14.25&&Math.abs(z+149.25)<5.8||
    x> -1&&x<57&&z> -120&&z< -88||
    Math.abs(x+8)<6.2&&Math.abs(z+104.25)<10.5||
    x> -13.6&&x<58.4&&z> -169&&z< -119.8||
    Math.abs(x+55)<13&&Math.abs(z+100)<9||
    Math.hypot(x+100,z+132)<16||
    Math.abs(x+72.4)<3&&Math.abs(z+72.6)<4||
    Math.hypot(x+38,z+43)<14||Math.hypot(x+127,z+50)<12||
    Math.abs(x-33.5)<13&&Math.abs(z+66)<6;
}
export function hardscape(e,n){
  if(e<990||e>1640||n< -1510||n> -885)return false;
  const [x,z]=local(e,n);
  return x> -84&&x<83&&z> -696&&z< -552||
    x> -184&&x< -26&&z> -556&&z< -365||
    x> -184&&x< -27&&z> -382&&z< -180||
    x> -79&&x<68&&z> -185&&z< -139||
    x> -22&&x<68&&z> -140&&z< -81||
    x> -144&&x< -16&&z> -154&&z< -27||
    x> -20&&x<50&&z> -74&&z< -55;
}
export const probes=[anchor,at(0,0),at(-32,-622),at(48,-660),at(-67,-682),at(-78,-530),at(-152,-395),at(-36,-490),at(-99,-320),at(-40,-271),at(-174,-221),at(-40,-380),at(22,-177),at(87,-183),at(-95,-170),at(-34,-170),at(-113,-140),at(-60,-126)];
export function garden(T,ground){
  const root=new T.Group(),verts=[],rgb=[],color=new T.Color();
  function walk(x,z,X,Z,w){
    const l=Math.hypot(X-x,Z-z),dx=(X-x)/l,dz=(Z-z)/l,n=Math.ceil(l);
    function p(i,f){
      const [e,s]=at(x+i*l/n*dx+f*dz,z+i*l/n*dz-f*dx);
      return [e,ground(e,s)+(z< -179?.176:.121),s];
    }
    for(let i=0;i<n;i++)for(const [u,v,col] of [[-w,-w+.23,0xb88a73],[-w+.23,0,0xd2c5af],[0,w-.23,0xd2c5af],[w-.23,w,0xb88a73]]){
      color.setHex(col);
      for(const q of [p(i,u),p(i,v),p(i+1,v),p(i,u),p(i+1,v),p(i+1,u)]){
        verts.push(...q);rgb.push(color.r,color.g,color.b);
      }
    }
  }
  walk(-30.94,-149,-32.17,-181.14,3.15);
  walk(-99.75,-149.5,-92,-180.55,2.06);
  walk(-92,-180.55,-32.17,-181.14,1.84);
  walk(-32,-149.2,-17.7,-150.1,1.64);
  walk(-59,-180.86,-59,-157.34,1.83);
  walk(-66.7,-180.6,-65.7,-157.2,1.55);
  walk(-74,-157,-43.8,-157.8,2.71);
  walk(-31.2,-157.8,-44,-157.8,1.51);
  walk(-32.17,-181.14,21.4,-182.6,2.66);
  walk(21.4,-182.6,21.4,-189.6,3.71);
  walk(21.4,-189.6,88.9,-191.2,3.67);
  walk(22.25,-166,21.4,-182.6,3.02);
  walk(21.5,-176,88.4,-178.7,2.05);
  walk(-30,-114,-18,-114,1.74);
  walk(61,-176,61,-116,2.04);
  walk(55,-117,61,-116,1.65);
  for(const z of [-126,-162]){
    walk(-18,z,-13,z,1.67);
    walk(61,z,58,z,1.67);
  }
  walk(-18,-182,-18,-85,2.38);
  walk(-18,-104,-14,-104,3.11);
  walk(-18,-86,51,-86,2.18);
  walk(10,-86,10,-117,1.81);
  walk(-18,-117,54,-117,1.65);
  walk(48,-117,48,-86,1.65);
  // Continue the promenade from the cinema, through the two planted
  // walks and around the hedge maze. Use the DEM at every cross-section.
  const paths=[
    [2.45,[-55.2,-578.9],[-52.5,-651.1],[-6.6,-649.5],[-9.5,-564.4],[-14.7,-558.2],[-23.2,-554.8],[-31.2,-553.9]],
    [2.12,[-9.5,-564.4],[22.5,-563.5],[22.9,-589.3],[25.2,-620],[26.1,-649.1],[-6.6,-649.5]],
    [2.4,[-80.7,-578.9],[-55.2,-578.9]],
    [2.2,[26.1,-649.1],[72,-652],[70,-614]],
    [2.4,[-52.5,-651.1],[-52,-676],[-39,-680]],
    [3.12,[-36.7,-381.1],[-32.3,-521.3],[-31.2,-553.9]],
    [2.34,[-177.6,-380],[-177.6,-419.8],[-177.2,-471.7],[-177.2,-557.5]],
    [3.13,[-177.2,-471.7],[-124.6,-468.9],[-123,-498.4],[-105.9,-497.3],[-104.2,-530.5],[-82.7,-529.8],[-56.2,-527.7],[-46.4,-522.3],[-32.3,-521.3]],
    [3.32,[-177.4,-456],[-123,-453.3],[-123,-469]],
    [1.85,[-177.4,-369],[-151,-369],[-78,-368],[-36.7,-381.1]],
    [1.86,[-143,-369],[-143,-408]],
    [2.27,[-122.5,-369],[-122.5,-382]],
    [1.94,[-68,-371],[-64,-399],[-64,-440],[-36,-440]],
    [2.28,[-80,-394],[-64,-399]],
    [2.3,[-123,-453],[-97,-452],[-97,-468]],
    [2.51,[-104,-486],[-103,-452]],
    [2.42,[-53,-473],[-34,-472]],
    [2.84,[-52,-521],[-50,-497],[-53,-473]],
    [2.11,[-123,-486],[-132,-486]],
    [2.23,[-77.5,-530],[-77.5,-544],[-81.56,-557],[-80.7,-578.9],[-78.5,-631.6]],

    [1.93,[-78.5,-631.6],[-52.1,-631.6]],
    [2.67,[-31.2,-553.9],[-42.1,-556.8],[-50.5,-565],[-55.2,-578.9]],
    [3.1,[-32.17,-181.14],[-40,-272.5],[-39.3,-300.3],[-36.7,-381.1]],
    [2.17,[-92,-180.55],[-93.5,-213.3],[-98.5,-213],[-99.6,-233],[-93.2,-233.8],[-93.5,-243.4],[-39.6,-293.7]],
    [3.26,[-99.3,-223.7],[-174.2,-221.1],[-181.7,-219.6]],
    [2.1,[-79.8,-320.3],[-39.3,-300.3]],
    [2.17,[-36.7,-381.1],[-70.8,-357.8],[-85.5,-345.6],[-90.2,-337.7]],
    [2.02,[-99.3,-223.7],[-105.7,-260],[-103.1,-297.5],[-102.35,-302]],
    [1.97,[-174.2,-221.1],[-177.8,-286.3],[-177.6,-380]],
    [1.67,[-63,-181],[-64.8,-204],[-94,-222]],
  ];
  const lanes=[];
  for(const [w,...points] of paths)for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i],d=Math.hypot(X-x,Z-z);
    const u=(X-x)/d,v=(Z-z)/d;
    walk(x-.38*u,z-.38*v,X+.38*u,Z+.38*v,w);
    lanes.push([x,z,u,v,d,w]);
  }
  function clear(x,z,r){
    if(Math.hypot(x+99.3,z+320.8)<23.6+r)return false;
    for(const [X,Z,u,v,d,w] of lanes){
      const l=Math.min(d,Math.max(0,(x-X)*u+(z-Z)*v));
      if(Math.hypot(x-X-l*u,z-Z-l*v)<w+r)return false;
    }
    return true;
  }
  // Low mottled turf between the paved walks. Match the underlying slope.
  const turf=[];
  for(let x=-176;x<=-34;x+=1.5){
    let prev;
    for(let z=-550;z<=-186;z+=1.5){
      const [e,n]=at(x,z),p=[e,ground(e,n)+(z< -370?.066:.089),n];
      const tone=.5+.24*Math.sin(.19*x+.38*z)+.17*Math.cos(.36*x-.1*z)+.09*Math.sin(x+3*z);
      const node=[p,.118+.109*tone,.207+.135*tone,.065+.063*tone];
      const k=(z+550)/1.5,old=turf[k];turf[k]=node;
      if(old&&prev){
        for(const [q,r,g,b] of [prev,old,node,prev,node,turf[k-1]]){
          verts.push(...q);rgb.push(r,g,b);
        }
      }
      prev=old;
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
  root.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
  plant(T,root,false,(tree,bush,rand)=>{
    for(const [ax,az,n,dx,dz] of [[-142,-505,6,-.6,-5.81],[-153,-512,6,-.3,-5.33],
      [-120,-476,6,.35,-6.05],[-109,-475,3,-.2,-5.03],[-47,-478,7,.37,-5.87],
      [-171,-376,15,.11,-5.41],[-166,-475,17,.14,-4.46],
      [-159,-476,13,.21,-5.5],[-119,-505,11,.27,-4.14],[-50,-450,14,.03,5.21],
      [-42,-384,21,.18,-6.19],[-141,-362,14,5.67,-.34],[-111,-538,14,5.81,.26]]){
      for(let j=0;j<n;j++){
        const x=ax+dx*j+rand()*1.3,z=az+dz*j+rand()*1.7;
        if(!clear(x,z,2.6))continue;
        const [e,s]=at(x,z);
        tree(e,ground(e,s)-.1,s,6.1+5.8*rand(),rand()<.47);
        if(j%3===0)bush(e,ground(e,s),s,1.19);
      }
    }
    for(const [ax,az,n,dx,dz] of [[-69,-585,9,-.35,-5.91],[-76,-588,8,-.36,-5.73],
        [-20,-552,7,5.41,.26],[32,-689,8,5.9,.17],[73,-672,6,.28,5.2],[-39,-690,8,5.18,.37]]){
      for(let i=0;i<n;i++){
        const x=ax+dx*i+rand(),z=az+dz*i+rand();
        if(!clear(x,z,2.43))continue;
        const [e,v]=at(x,z);
        tree(e,ground(e,v)-.14,v,7+rand()*4,i%3!==1);
        bush(e,ground(e,v),v,.95+rand());
      }
    }
    // Evergreen stands at the centre fork and to the east of the walk.
    // Keep open lawn around the maze and the western avenue of young trees.
    for(const [u,v,w,d,step,p] of [[-170,-363,49,125,7.9,.31],[-124,-298,82,94,6.2,.61],
      [-87,-366,44,67,6.2,.76],[-32,-314,89,105,6.7,.81],[-157,-215,48,24,6,.52]]){
      for(let a=u;a<u+w;a+=step)for(let b=v;b<v+d;b+=step){
        const x=a+step*rand()*.69,z=b+step*rand()*.69;
        if(!clear(x,z,3.45)||rand()<.13)continue;
        const [e,n]=at(x,z);
        tree(e,ground(e,n)-.13,n,6+rand()*6.9,rand()<p);
        if(rand()<.52)bush(e+.7,ground(e+.7,n),n,1.18+rand()*.79);
      }
    }
    for(let i=0;i<15;i++)for(const f of [-1,1]){
      const x=-168+4.18*i,z=-221.3-.14*i+f*5.52;
      if(!clear(x,z,1.8))continue;
      const [e,n]=at(x,z);
      tree(e,ground(e,n)-.06,n,3.1+rand()*1.9,i%4===0);
    }
    for(const [ax,az,n,dx,dz] of [[-122,-91,9,-.52,-7.56],[-132,-85,10,-.82,-7.7],
      [-79,-121,8,4.93,.32],[-78,-135,8,5.12,-.26],[-76,-163,6,6.3,.15],
      [-83,-171,8,5.83,-.17],[-39,-107,5,.06,-6.36],[-111,-158,6,-.27,-5.24]]){
      for(let i=0;i<n;i++){
        const u=ax+dx*i+rand()*1.56,v=az+dz*i+rand()*2;
        if(v< -156&&v> -180&&(Math.abs(u+59)<4.25||Math.abs(u+66)<2.45))continue;
        const [x,z]=at(u,v);
        tree(x,ground(x,z)-.24,z,6.2+rand()*5.3,rand()<.43);
        if(i%2)bush(x+1,ground(x+1,z)-.09,z,.89+rand()*.56);
      }
    }
    for(const [ax,az,n,dx,dz] of [[-9,-172,6,4,0],[30,-172,7,4,0],[65,-165,15,.03,5.3],
      [68,-162,13,.08,6],[55,-108,5,.04,4.1],[0,-91,10,4.36,.04],[-25,-174,8,.2,6.9],
      [-14,-192,6,5,-.1],[-24,-200,14,5.64,-.41]]){
      for(let j=0;j<n;j++){
        const [x,z]=at(ax+dx*j+rand(),az+dz*j+rand());
        if(az===-91&&Math.abs(ax+dx*j-10)<3)continue;
        tree(x,ground(x,z)-.12,z,6.1+rand()*6,rand()<.68);
        if(j%2)bush(x,ground(x,z),z,1.37);
      }
    }
    for(const f of [-1,1])for(let i=0;i<15;i++){
      const [x,z]=at(-100+f*13,-115+1.6*i);
      bush(x,ground(x,z),z,.82+rand()*.48);
    }
  });
  return root;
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
  const root=new T.Group(),blocks=[],V=T.Vector3,rooms=[],doors=[],features=[],furniture=[];
  root.name='Rungra · North court';
  root.position.set(1119,0,-881);root.rotation.y=yaw;
  const pale=0xf5eee0,navy=0x295781,blue=0x218ac0,gold=0xffb829,red=0xd53237,rose=0xcf3979,
    steel=0x8d9b9b,ink=0x343d46,cream=0xdbcbaa,tile=0xc1b49e,clay=0xae7960,green=0x36805a;
  const solid=(x,z,w,d,h,a=0,lo=-.12)=>blocks.push([...at(x,z),w,d,yaw+a,lo,h]);
  const obj=new T.Object3D(),color=new T.Color();
  const batches=[],bulbs=[];
  let batch;
  function group(x=0,y=0,z=0,motion){
    batch={x,y,z,motion,boxes:[],round:[],orb:[]};batches.push(batch);
  }
  const box=(x,y,z,w,h,d,col,a=0,roll=0)=>{
    if(col===0xfff2c5||col===0xfff0bd){bulbs.push([x,y,z,w,h,d]);return}
    obj.rotation.set(0,a,roll,'YXZ');
    batch.boxes.push([x,y,z,w,h,d,col,obj.quaternion.clone()]);
  };
  const disk=(x,y,z,r,h,col)=>batch.round.push([x,y,z,r,h,r,col]);
  const oval=(x,y,z,w,h,d,col,a=0)=>{
    obj.rotation.set(0,a,0);
    batch.orb.push([x,y,z,w,h,d,col,obj.quaternion.clone()]);
  };
  function bar(p,q,r,col){
    const a=new V(...p),b=new V(...q),v=b.clone().sub(a),l=v.length();
    if(l<.0001)return;
    batch.round.push([...a.lerp(b,.5).toArray(),r,l,r,col,new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.normalize())]);
  }
  const radial=(a,r,y,u=0)=>[r*Math.sin(a)+u*Math.cos(a),y,r*Math.cos(a)-u*Math.sin(a)];
  const pad=(x,z,w,d,h,col)=>{box(x,h-.2,z,w,.4,d,col);solid(x,z,w,d,h)};
  const wall=(x,z,w,d,h,col)=>{box(x,h/2,z,w,h,d,col);solid(x,z,w,d,h)};
  group();
  const glass=0x49758a,teal=0x438e92,slate=0x486785,wood=0x8a5a42;
  const plans=[],tri=[];
  const plan=(id,floorLabel,source)=>{
    const data={id,building:'rungra-north-'+id,revision:2,estimated:true,trainingEligible:false,
      floorLabel,y:0,source,rooms:[],doors:[],features:[],furniture:[]};
    plans.push(data);return data;
  };
  const arc=plan('arcade','Electronic recreation hall','https://www.bannedthought.net/Korea-DPRK/PictorialKorea/2013/PK2013-11-OCR.pdf#page=17');
  const cinema=plan('cinema','4D cinema','https://www.bannedthought.net/Korea-DPRK/PictorialKorea/2014/PK2014-03-OCR.pdf#page=20');
  const ride=plan('wheel','Ride office','https://www.bannedthought.net/Korea-DPRK/PictorialKorea/2019/PK2019-09-OCR.pdf#page=15');
  const room=(p,name,x,z,w,d)=>p.rooms.push({name,x,z,w,d,kind:'room'});
  function exit(p,x,z,w,name){
    p.doors.push([x,z,w,0]);
    p.features.push({id:'door'+p.features.length,kind:'exit',name,x,z,outdoors:true,to:[]});
  }
  function board(text,x,y,z,w,h,a=0,bg='#29465d',fg='#cbf6eb'){
    if(coarse||typeof document==='undefined')return;
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=128;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=bg;ctx.fillRect(0,0,768,128);
    ctx.fillStyle=fg;ctx.font='bold 94px "Apple SD Gothic Neo",sans-serif';
    ctx.textAlign='center';ctx.fillText(text,384,98,711);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const mat=new T.MeshBasicMaterial({map});mat.addEventListener('dispose',()=>map.dispose());
    const label=new T.Mesh(new T.PlaneGeometry(w,h),mat);
    label.position.set(x,y,z);label.rotation.y=a;root.add(label);
  }
  function line(x,z,X,Z,width,h,col){
    const d=Math.hypot(X-x,Z-z),a=Math.atan2(X-x,Z-z);
    box((X+x)/2,h-.15,(Z+z)/2,width,.3,d,col,a);
  }
  // Join the lower patterned path, with a ten-metre cross aisle to
  // the octagonal hall. Preserve the northbound passage past its east.
  pad(-27,-48,25,48,.099,tile);
  pad(-65,-80,89,29,.114,tile);
  pad(-56,-105,30,22,.108,cream);
  pad(-100,-121.4,34,58.8,.096,tile);
  // Meet the north walk and the eastern service drive at terrain grade.
  for(let j=0;j<6;j++){
    const z=-87.7-j*4.8;
    box(-99.4,.171,z,5.92,.037,.154,clay);
  }
  for(const f of [-1,1]){
    const x=-100+f*6.95;
    for(let j=0;j<3;j++){
      const z=-95.15-j*7.45;
      box(x,.56,z,.72,.16,3.12,wood);solid(x,z,.8,3.12,.71);
      box(x+f*.31,.84,z,.127,.54,3.12,wood);
      for(const k of [-1,1])box(x,.32,z+k*1.21,.51,.51,.14,steel);
    }
    for(const z of [-91.77,-102.19,-114.29]){
      const u=x+f*2.4;
      disk(u,2.68,z,.082,5.3,steel);disk(u,.49,z,.19,.88,navy);
      solid(u,z,.28,.28,5.48);
      box(u,5.37,z,.68,.28,.68,0xfff0bd);
      disk(u,5.57,z,.5,.11,navy);
    }
  }
  line(-101,-77,-126,-50,23,.101,tile);
  line(-20,-26,-31,-150,6.8,.151,cream);
  line(-30,-76,-103,-76,7,.157,cream);
  line(-99,-80,-100,-124,9,.149,cream);
  line(32,-60,-18,-60,5,.13,cream);
  for(let i=0;i<9;i++)for(const f of [-1,1]){
    const x=-34-i*7.7,z=-76+f*1.87;
    for(const v of [-1,1]){
      box(x+v*1.85,.176,z,.112,.028,3.7,clay);
      box(x,.177,z+v*1.85,3.7,.028,.112,clay);
    }
  }
  for(const x of [-103.4,-96.6])box(x,.169,-104,.18,.029,23,clay);
  // The arcade has silver horizontal bands and a recessed central
  // glass front with a wide, deliberately unblocked entrance.
  pad(-55,-100.7,24.5,13.4,.195,0x97aeb2);
  room(arc,'Games hall',-67.2,-103.1,24.4,9.1);
  wall(-55,-107.36,24.54,.18,4.63,pale);
  for(const f of [-1,1]){
    wall(-55+f*12.18,-100.7,.18,13.4,4.63,pale);
    const x=-55+f*10.74;
    wall(x,-94.07,2.9,.24,4.63,0xbac2c6);
    for(let i=0;i<13;i++)box(x,.38+i*.336,-93.933,2.86,.023,.034,steel);
    wall(-55+f*5.76,-94.44,7.08,.14,3.06,glass);
    for(let i=0;i<=6;i++)box(-55+f*(2.2+1.18*i),1.59,-94.31,.085,2.98,.14,steel);
    box(-55+f*5.77,2.51,-94.29,7.11,.082,.11,pale);
    box(-55+f*9.24,2.55,-93.84,.28,4.91,1.49,slate);
    box(-55+f*9.24,4.89,-94.42,1.73,.53,1.98,pale);
    box(-55+f*9.24,4.05,-93.58,.49,.45,.62,teal);
  }
  box(-55,3.85,-94.03,19,1.68,.58,0xa6b2ba);
  box(-55,3.17,-93.54,18.45,.22,1.67,steel);
  board('전자오락관',-55,3.99,-93.71,7.18,1.01,0,'#84989d','#abffdf');
  box(-55,4.71,-100.66,24.88,.23,13.96,0xe5dfc9);
  solid(-55,-100.66,24.88,13.96,4.82,0,4.58);
  for(let i=0;i<6;i++)box(-65.26+i*4.1,4.85,-100.68,2.08,.085,13.42,0xc6c3b6);
  exit(arc,-55,-94,4.4,'Upper court');
  // Service strip at rear, each room opens to the central aisle.
  for(let i=0;i<3;i++){
    const x=-63.1+i*8.1;
    room(arc,['Workshop','Staff room','Stores'][i],x-4.05,-107.3,8.1,4.16);
    if(i)wall(x-4.05,-105.22,.16,4.18,4.56,cream);
    for(const f of [-1,1])wall(x+2.59*f,-103.14,2.92,.14,4.57,cream);
    box(x,3.68,-103.14,2.28,1.78,.18,teal);
    arc.doors.push([x-1.13,-103.14,2.26,0]);
    wall(x,-106.49,6.6,.88,1.1,steel);
    for(let j=-1;j<=1;j++){
      box(x+j*1.88,1.44,-106.51,1.02,.66,.67,i===0?ink:wood);
      box(x+j*1.88,1.82,-106.51,1.12,.12,.72,pale);
    }
  }
  // Two banks of blue and yellow driving cabinets. Screens carry
  // original road graphics. No game content or third-party artwork.
  function cabinet(x,z,a,k){
    const part=(u,y,v,w,h,d,col)=>box(x+u*Math.cos(a)+v*Math.sin(a),y,z-u*Math.sin(a)+v*Math.cos(a),w,h,d,col,a);
    const tint=[blue,rose,0x674fbb,teal][k%4];
    part(0,.52,0,1.34,.67,1.12,ink);
    part(0,1.49,-.19,1.39,1.52,.74,tint);
    part(0,1.64,.19,1.21,.81,.053,ink);
    part(0,1.75,.23,1.07,.41,.037,0x60bdd6);
    part(0,1.4,.23,1.07,.27,.037,green);
    for(let i=0;i<5;i++)part(.06*Math.sin(i*.8+k),1.29+i*.062,.257,.58-.104*i,.065,.012,0x53606e);
    part(0,2.2,0,1.5,.32,.85,gold);
    for(let j=-2;j<=2;j++)part(j*.24,2.2,.45,.11,.12,.052,j%2?red:pale);
    part(0,1.04,.41,1.34,.23,.66,gold);
    for(const f of [-1,1]){
      part(f*.33,1.28,.69,.44,.082,.094,red);
      part(f*.32,1.18,.62,.088,.26,.083,ink);
    }
    part(0,.54,1.29,.36,.7,.45,tint);
    part(0,.86,1.3,.63,.19,.59,k%2?red:gold);
    part(0,1.12,1.55,.62,.55,.14,tint);
    const X=x+.57*Math.sin(a),Z=z+.57*Math.cos(a);
    solid(X,Z,1.43,2.31,2.28,a);
    arc.furniture.push([X-.73,Z-1.16,1.46,2.32]);
  }
  for(const f of [-1,1])for(let i=0;i<5;i++){
    const x=-55+f*(3.38+i*1.83);
    cabinet(x,-99.46,0,i+(f===1?1:0));
  }
  for(const x of [-62,-55,-48]){
    for(const z of [-101.43,-96.12]){
      box(x,4.51,z,4.2,.15,1.33,0xfff0bd);
      for(const k of [-1,1])disk(x+k*2.1,4.49,z,.66,.13,pale);
    }
  }
  // Eight facets. Five screening rooms fan out from the foyer with
  // a projection workshop and staff room either side of the doors.
  const cx=-100,cz=-132;
  const radialPoint=(a,r,y,u=0)=>[cx+r*Math.sin(a)+u*Math.cos(a),y,cz+r*Math.cos(a)-u*Math.sin(a)];
  const facet=(a,r,u,y,w,h,d,col,block=false)=>{
    const [x,_,z]=radialPoint(a,r,y,u);
    box(x,y,z,w,h,d,col,a);
    if(block)solid(x,z,w,d,y+h*.5,a,y-h*.5);
  };
  const inner=6.44,outer=14.32;
  pad(cx,cz,20,20,.18,0x6a4845);
  room(cinema,'Foyer',cx-6.4,cz-6.4,12.8,12.8);
  room(cinema,'Entrance',cx-3,cz+6.4,6,8);
  for(let i=0;i<8;i++){
    const a=i*pi/4,b=a+pi/8,half=outer*Math.tan(pi/8);
    const point=(u,h,r=outer)=>radialPoint(a,r,h,u);
    const peak=[cx,7.41,cz];
    tri.push([point(-half,5.39),point(half,5.39),peak,i%2?0x8e9fa6:0x80959e]);
    bar(point(half,5.42),peak,.084,pale);
    bar(point(-half,5.42),point(half,5.42),.15,steel);
    const bottom=[cx,.193,cz];
    tri.push([point(-half,.193),point(half,.193),bottom,0x6e4c4d]);
    facet(a,10.14,0,.023,8.1,.31,8.31,0x694844,true);
    // Radial room dividers connect the entrance partitions to the shell.
    facet(b,11.19,0,2.72,.16,5.28,8.62,0x56444a,true);
    if(i===0){
      for(const f of [-1,1]){
        facet(a,outer,4.1*f,2.16,3.7,4.18,.21,glass,true);
        for(let j=0;j<4;j++)facet(a,outer+.14,(2.31+j*1.17)*f,2.15,.073,4.15,.09,steel);
        facet(a,outer+.21,5.62*f,2.74,1.18,5.47,1.05,slate);
        box(cx+f*6.44,2.72,cz+outer+.39,.6,5.57,.95,pale,0,-f*.31);
      }
      box(cx,4.43,cz+outer,11.5,1.84,.36,0x96acb5);
      box(cx,3.47,cz+outer+.27,10.7,.12,.86,pale);
      board('립체률동영화관',cx,4.47,cz+outer+.215,8.7,1.13,0,'#879aa9','#e7eeff');
      exit(cinema,cx,cz+outer,4.4,'Forecourt');
      for(const f of [-1,1]){
        wall(cx+f*2.98,cz+10.51,1.12,2.63,1.24,wood);
        box(cx+f*2.98,1.37,cz+10.51,1.29,.26,2.77,cream);
      }
      continue;
    }
    facet(a,outer,0,2.71,2*half+.08,5.38,.22,0xbac7c8,true);
    facet(a,outer+.125,0,.56,2*half,.86,.07,slate);
    for(const f of [-1,1])facet(a,inner,1.89*f,2.57,1.63,5.12,.17,0x806059,true);
    facet(a,inner,0,3.94,2.16,2.29,.17,wood,true);
    const [x,,z]=radialPoint(a,10.3,0);
    const [dx,,dz]=radialPoint(a,inner,0);
    cinema.doors.push(Math.abs(Math.sin(a))>.72?[dx,dz-1,0,2]:[dx-1,dz,2,0]);
    if(i===1||i===7){
      room(cinema,i===1?'Projection':'Staff room',x-3.12,z-3.12,6.24,6.24);
      facet(a,12.9,0,.67,7,.99,1,steel,true);
      for(let k=-1;k<=1;k++)facet(a,12.9,2*k,1.53,1.04,.76,.76,i===1?ink:wood);
      facet(a,10.56,0,4.8,2.4,.12,.55,0xfff0bd);
      continue;
    }
    room(cinema,'Auditorium '+(i-1),x-3.19,z-3.19,6.38,6.38);
    const [lx,ly,lz]=radialPoint(a,inner-.12,3.28);
    board((i-1)+' 관',lx,ly,lz,1.76,.53,a+pi,'#613739','#ffe5a0');
    facet(a,13.99,0,2.84,9.67,4.32,.16,ink);
    // Five original lake panoramas. Render once per screen.
    if(coarse||typeof document==='undefined'){
      facet(a,13.84,0,2.84,9,3.92,.05,0x426b88);
    }else{
      const canvas=document.createElement('canvas');canvas.width=896;canvas.height=384;
      const c=canvas.getContext('2d'),sun=118+126*(i-2);
      const [sky,haze]=[['#785c85','#ffb980'],['#4489bc','#ffe6b4'],['#206399','#ffcf93'],
        ['#457891','#eedec9'],['#263966','#f7977d']][i-2];
      let seed=312*i;
      const random=()=>((seed=seed*16807%2147483647)/2147483647);
      const wash=c.createLinearGradient(0,0,0,384);
      wash.addColorStop(0,sky);wash.addColorStop(.58,haze);wash.addColorStop(1,'#114363');
      c.fillStyle=wash;c.fillRect(0,0,896,384);
      const glow=c.createRadialGradient(sun,102,28,sun,102,175);
      glow.addColorStop(0,'#fff6bcaa');glow.addColorStop(1,'#ffe7ac00');
      c.fillStyle=glow;c.fillRect(0,0,896,248);
      c.fillStyle='#fff7d8';c.beginPath();c.arc(sun,102,27,0,2*pi);c.fill();
      for(let layer=0;layer<4;layer++){
        c.fillStyle=['#79789377','#576889ab','#305879da','#143950'][layer];
        const shore=217+layer*12;
        c.beginPath();c.moveTo(0,shore);
        for(let k=0;k<=896;k++){
          const ridge=45*Math.sin(k/97+i+layer)+17*Math.sin(k/41+i)+6*Math.cos(k/10+layer);
          const y=shore-(.28+Math.abs(k-sun)/790)*(103+ridge-13*layer);
          c.lineTo(k,y-random()*(layer===3?12:4));
        }
        c.lineTo(896,shore);c.fill();
      }
      for(let k=0;k<960;k++){
        const u=random()*896,v=random()*131;
        c.fillStyle=Math.abs(u-sun)<random()*(37+.7*v)?'#fff8c5b0':'#dae8ff38';
        c.fillRect(u,253+v,random()*(7+.17*v),.5+v/110);
      }
      c.strokeStyle='#23364c';c.lineWidth=2;
      for(let j=0;j<5;j++){
        const x=610-i*61+j*31,y=62+random()*36;
        c.beginPath();c.moveTo(x-10,y-4);c.quadraticCurveTo(x-4,y-4,x,y);
        c.quadraticCurveTo(x+5,y-6,x+9,y-5);c.stroke();
      }
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
      const mat=new T.MeshBasicMaterial({map,toneMapped:false});
      mat.addEventListener('dispose',()=>map.dispose());
      const screen=new T.Mesh(new T.PlaneGeometry(9.16,3.94),mat);
      screen.position.set(...radialPoint(a,13.84,2.84));screen.rotation.y=a+pi;root.add(screen);
    }
    for(const row of [0,1,2]){
      const r=8.21+1.5*row;
      for(const f of [-1,1])for(const k of [0,1]){
        const u=f*(1.31+k*1.01);
        facet(a,r,u,.58,.83,.75,.93,ink,true);
        facet(a,r-.39,u,1.32,.81,1.35,.21,red,true);
        facet(a,r-.264,u,1.36,.66,1.06,.09,ink);
        facet(a,r+.034,u,.97,.71,.097,.71,red);
        for(const j of [-1,1]){
          bar(radialPoint(a,r-.24,1.29,u+j*.38),radialPoint(a,r+.48,1.32,u+j*.38),.046,ink);
          bar(radialPoint(a,r+.48,.64,u+j*.38),radialPoint(a,r+.48,1.32,u+j*.38),.046,ink);
        }
        const [px,,pz]=radialPoint(a,r,0,u);
        cinema.furniture.push([px-.4,pz-.4,.8,.8]);
      }
    }
    for(const f of [-1,1])facet(a,11,f*3.4,4.82,1.19,.087,.35,0xfff2c5);
  }
  // A continuous underfloor supports the facets and corner aisles.
  solid(cx,cz,28.67,28.67,.19);
  disk(cx,5.32,cz,6.7,.2,cream);disk(cx,5.16,cz,2.64,.17,0xf4e2be);
  disk(cx,7.41,cz,.44,.24,pale);
  pad(-74.6,-91,20,5,.162,cream);
  pad(-69.28,-84.5,4.17,17,.173,tile);
  function fence(x,z,r,accent){
    disk(x,.159,z,r,.09,0xe0d7c4);disk(x,.212,z,r-.78,.04,0xaa9991);
    const count=coarse?28:48;
    for(let i=0;i<count;i++){
      const a=i*tau/count,b=(i+1)*tau/count,m=(a+b)/2;
      const p=(t,h)=>[x+r*Math.sin(t),h,z+r*Math.cos(t)];
      disk(...p(a,.81),.055,1.28,pale);
      for(const y of [.43,1.32])bar(p(a,y),p(b,y),.048,pale);
      if(!coarse)for(let j=1;j<4;j++)bar(p(a+(b-a)*j/4,.42),p(a+(b-a)*j/4,1.32),.024,steel);
      solid(x+r*Math.sin(m),z+r*Math.cos(m),2*r*Math.sin(pi/count)+.06,.16,1.34,m);
      if(i%4===0)disk(...p(a,1.51),.088,.1,accent);
    }
  }
  const rx=-89.6,rz=-73.5;
  fence(rx,rz,13.8,rose);
  disk(rx,.7,rz,2.45,1.07,navy);disk(rx,2.49,rz,1.27,3.23,steel);
  group(rx,4.31,rz,(m,t)=>{m.rotation.y=.264*t;m.position.y=4.42+.71*Math.sin(.47*t)});
  disk(0,0,0,1.78,1.08,blue);oval(0,.77,0,1.49,1,1.49,gold);
  for(let j=0;j<6;j++){
    const a=j*pi/3;
    for(const f of [-1,1]){
      bar(radial(a,1.05,-.21,.71*f),radial(a,8.61,1.03,.27*f),.22,rose);
      bar(radial(a,1.07,.45,.53*f),radial(a,8.61,1.03,.27*f),.1,gold);
    }
    if(!coarse)for(let i=0;i<11;i++)oval(...radial(a,2+.58*i,.18+.094*i),.079,.079,.079,pale);
    oval(...radial(a,8.58,1.04),.68,.68,.68,gold);
    bar(radial(a,8.58,1),radial(a,8.58,-1.8),.27,red);
    const [x,,z]=radial(a,8.58,-1.88);
    disk(x,-1.88,z,1.82,.54,rose);disk(x,-2.15,z,1.31,.18,gold);
    for(let i=0;i<6;i++){
      const b=a+i*pi/3;
      const seat=(r,y,u=0)=>[x+r*Math.sin(b)+u*Math.cos(b),y,z+r*Math.cos(b)-u*Math.sin(b)];
      box(...seat(1.34,-1.57),.74,.18,.71,blue,b);
      box(...seat(1,-1.04),.72,1.18,.16,ink,b);
      for(const k of [-1,1]){
        bar(seat(1,-.64,.23*k),seat(1.49,-.72,.23*k),.055,ink);
        bar(seat(1.49,-.72,.23*k),seat(1.58,-1.47,.23*k),.054,ink);
      }
    }
  }
  group();
  room(ride,'Ride controls',-74.34,-75.6,3.88,6);
  pad(-72.4,-72.6,3.88,6,.187,cream);
  wall(-72.4,-69.6,3.88,.14,3.08,pale);
  for(const f of [-1,1]){
    wall(-72.4+f*1.94,-72.6,.14,6,1.15,blue);
    box(-72.4+f*1.94,2.1,-72.6,.14,1.92,6,glass);
    solid(-72.4+f*1.94,-72.6,.14,6,3.12);
    for(const j of [-1,0,1])box(-72.4+f*1.94,2.1,-72.6+1.86*j,.19,2,.094,pale);
    wall(-72.4+f*1.5,-75.6,.88,.15,3.07,pale);
  }
  exit(ride,-72.4,-75.6,2.12,'Upper court');
  box(-72.4,3.21,-72.6,4.47,.28,6.43,slate);
  solid(-72.4,-72.6,4.47,6.43,3.35,0,3.07);
  wall(-73.6,-72.2,.76,3.5,1.09,steel);
  for(let i=0;i<8;i++)disk(-73.58,1.15,-73.4+.32*i,.075,.11,i%2?gold:red);
  // Ribbed blue shelters and the rounded canopy behind the swing court.
  function shelter(x,z,r,n,deep,name){
    const p=plan('shelter'+plans.length,name,arc.source);
    const pt=(a,h)=>[x+r*Math.sin(a),h,z+r*deep*Math.cos(a)];
    for(let i=0;i<n;i++){
      const a=i*tau/n,b=(i+1)*tau/n;
      tri.push([pt(a,4.31),pt(b,4.31),[x,5.41,z],i%2?0x518a9c:0x477d91]);
      bar(pt(a,4.32),[x,5.43,z],.05,steel);
      bar(pt(a,4.25),pt(b,4.25),.143,pale);
      if(i%2===0){
        const [u,,v]=pt(a,0);
        disk(u,2.19,v,.125,4.31,steel);solid(u,v,.26,.26,4.32);
      }
    }
    room(p,'Sheltered seating',x-r*.73,z-r*deep*.69,1.46*r,1.38*r*deep);
    for(const f of [-1,1]){
      const X=x+r*.42*f;
      for(const k of [-1,1]){
        const Z=z+k*deep*r*.36;
        box(X,.6,Z,3.22,.14,.72,wood);solid(X,Z,3.22,.72,.67);
        for(const j of [-1,1])box(X+j*1.14,.34,Z,.17,.52,.6,steel);
        p.furniture.push([X-1.61,Z-.36,3.22,.72]);
      }
    }
    exit(p,x,z+deep*r*.69,3.5,'Plaza');
  }
  pad(-38,-43,21,23,.129,cream);
  shelter(-38,-43,11.52,24,1.24,'Blue pavilion');
  pad(-126.6,-50.2,19,16,.119,cream);
  shelter(-126.6,-50.2,11.59,20,.88,'West pavilion');
  pad(33.6,-66,24,9.4,.132,tile);
  const rest=plan('rest','Garden shelter',arc.source);
  room(rest,'Rest area',22,-70.5,23,9);
  box(33.6,3.54,-66,15.4,.29,9.2,cream);
  for(const f of [-1,1]){
    disk(33.6+f*7.58,3.54,-66,4.59,.29,cream);
    for(let j=-2;j<=2;j++){
      const x=33.6+j*4.37,z=-66+f*3.18;
      disk(x,1.8,z,.119,3.5,steel);solid(x,z,.24,.24,3.56);
      if(j!==0){
        box(x,.64,z-f*.49,3.67,.17,.68,wood);
        solid(x,z-f*.49,3.67,.68,.74);
        for(const k of [-1,1])box(x+k*1.51,.36,z-f*.49,.12,.6,.46,steel);
      }
    }
  }
  exit(rest,33.6,-61.5,3.6,'Lower plaza');
  plant(T,root,coarse,(tree,bush,rand)=>{
    for(let j=0;j<15;j++){
      const z=-118+3.9*(j%6)+rand(),x=-78+Math.floor(j/6)*3.53;
      tree(x,-.23,z,6.3+rand()*4,j%3!==0);
    }
    for(let i=0;i<30;i++){
      const z=-58+3.9*(i%7),x=-110+Math.floor(i/7)*9.8+rand()*2;
      if(Math.hypot(x-rx,z-rz)<17)continue;
      tree(x,-.17,z,7+rand()*5,rand()>.56);
      bush(x+1,0,z+.5,1.12+rand());
    }
    for(let j=0;j<16;j++){
      const x=-17+4.1*j;
      if(x> -11&&x< -3)continue;
      tree(x,-.23,-77-rand()*4,7+rand()*4,j%2===0);
    }
    for(let j=0;j<18;j++){
      const x=-66+j*1.34;
      if(Math.abs(x+55)>2.91)bush(x,.08,-92.21,.77);
    }
  });
  // OFM 24560220. Blue roofs and collector arrays from the aerial view.
  // Ground-floor work rooms and fittings are an interpretation of each bay.
  const aerial='https://www.google.com/maps/@39.04153,125.76703,19z/data=!3m1!1e3';
  const court=plan('court','Garden court',aerial),lodge=plan('lodge','Park lodge',aerial);
  const nursery=plan('nursery','Garden workshop',aerial);
  function wing(p,X,Z,w,d,quarter,names,collectors=0,deck=0){
    const a=quarter*pi/2,C=Math.round(Math.cos(a)),S=Math.round(Math.sin(a));
    let face=1;
    const pt=(u,v,h)=>[X+C*u+S*v*face,h,Z-S*u+C*v*face];
    const dims=(b,l)=>[Math.abs(C*b+S*l),Math.abs(C*l+S*b)];
    function part(u,v,y,b,l,h,col,hit=false){
      const [x,,z]=pt(u,v,y),[W,D]=dims(b,l);
      box(x,y,z,W,h,D,col);
      if(hit)solid(x,z,W,D,y+h/2,0,y-h/2);
    }
    const W=w/2,D=d/2,L=w/names.length;
    const [fw,fd]=dims(w,d);
    outline(X-fw/2,Z-fd/2,X+fw/2,Z+fd/2);
    pad(X,Z,fw,fd,.172,0xc8bdab);
    part(0,0,3.94,w,d,.23,pale,true);

    for(let i=0;i<=names.length;i++){
      const u=i*L-W;
      part(u+(i===0?.12:i===names.length?-.12:0),0,2,.22,d,4,pale,true);
    }
    for(let i=0;i<names.length;i++){
      const u=(i+.5)*L-W,[x,,z]=pt(u,0),[rw,rd]=dims(L,d);
      // End rooms adjoin the cross wings. Enter from the outer garden walks.
      face=p===court&&S&&(i===0||i===names.length-1)?-1:1;
      part(u,-D+.13,2,L,.26,4,cream,true);
      room(p,names[i],x-rw/2,z-rd/2,rw,rd);
      const [dx,,dz]=pt(u,D);
      threshold(dx,dz,a+(face<0?pi:0));
      p.doors.push([dx,dz,2.4*Math.abs(C),2.4*Math.abs(S)]);
      (p.doorIds??=[])[p.doors.length-1]=p.id+'-wing-'+p.doors.length+'-sill';
      if(p!==court&&i===0)p.features.push({id:'exit',kind:'exit',name:'Exit',x:dx,z:dz,outdoors:true,to:[]});
      for(const f of [-1,1]){
        const b=L/2-1.2,k=u+f*(1.2+b/2);
        part(k,D-.12,2,b,.24,4,pale,true);
        part(k,D+.02,.52,b,.06,.72,slate);
        for(const j of [-1,1]){
          if(j<0&&face<0)continue;
          const v=j*D;
          part(k,v,2.05,b-.72,.11,1.89,glass);
          part(k,v,1.03,b-.48,.24,.14,steel);
          part(k,v,2.45,b-.68,.15,.06,pale);
          for(let t=-1;t<=1;t++)part(k+t*(b-.72)*.33,v,2.05,.061,.16,1.9,pale);
        }
        part(u+f*1.21,D,1.54,.13,.44,3.08,teal,true);
      }
      part(u,D,3.51,2.4,.32,.98,cream,true);
      part(u,D+.56,3.1,3.25,1.48,.15,teal);
      for(const j of [-1,1])part(u,j*D*.45,3.73,2.8,.52,.093,0xfff0bd);
      const type=names[i];
      if(type==='Dining room'||type==='Staff room'){
        part(u,-D+.29,1.73,L-.14,.08,3.03,0xeae1c8);
        for(const f of [-1,1]){
          const k=u+f*L*.262;
          part(k,-D+.42,2.17,L*.32,.087,1.97,0x597e90);
          for(const j of [-1,0,1])part(k+j*L*.11,-D+.49,2.18,.072,.092,1.96,pale);
          part(k,-D+.49,2.49,L*.33,.092,.079,pale);
          part(k,-D+.53,1.14,L*.35,.34,.13,wood);
          for(const v of [-2.38,2.14]){
            part(k,v,.995,2.33,1.22,.091,wood,true);
            part(k,v,1.048,2.26,1.16,.023,0xf4ede2);
            for(const j of [-1,1])for(const b of [-1,1]){
              const x=k+j*.62,z=v+b*1.02;
              part(x,v+b*.41,.578,.086,.1,.81,steel);
              part(x,z,.618,.63,.56,.107,0x396574,true);
              part(x,z+b*.246,.872,.63,.085,.59,0x396574);
              for(const side of [-1,1])part(x+side*.235,z,.37,.067,.46,.47,wood);
              if(coarse)continue;
              const [px,,pz]=pt(x,v+b*.31);
              disk(px,1.091,pz,.19,.058,pale);
              disk(px,1.125,pz,.158,.023,0xe4cb9e);
              disk(px,1.142,pz,.057,.021,green);
              for(const side of [-1,1])part(x+.285+side*.023,v+b*.29,1.076,.017,.398,.016,steel);
              part(x-.31,v+b*.34,1.16,.138,.138,.19,teal);
            }
          }
        }
      }else if(type==='First aid'||type==='Washroom'||type==='Kitchen'||type==='Pump room'){
        for(const j of [-1,1]){
          const k=u+j*L*.29;
          for(const b of [-1,1]){
            const v=b*D*.46;
            if(type==='First aid'){
              part(k,v,.523,1.42,2.43,.71,steel,true);
              part(k,v,.986,1.5,2.43,.254,pale);
              part(k,v-.87,1.18,1.18,.48,.16,0xb1d6ce);
            }else if(type==='Pump room'){
              const [x,,z]=pt(k,v);
              disk(x,1.21,z,.76,2.15,teal);solid(x,z,1.53,1.53,2.31);
              for(const h of [.35,1.96,2.32])disk(x,h,z,.79,.09,steel);
              bar([x,2.31,z],[x,3.84,z],.14,ink);
            }else{
              part(k,v,.64,1.29,2.61,.94,type==='Kitchen'?steel:pale,true);
              part(k,v,1.14,1.38,2.7,.083,0xd0d7d9);
              part(k,v,1.188,.85,1.21,.043,slate);
              part(k+j*.49,v,1.37,.087,.1,.4,steel);
              part(k+j*.27,v,1.56,.51,.1,.087,steel);
              if(type==='Kitchen')part(k,v,3.22,1.49,2.82,.58,ink);
              else part(k+j*.74,v,2.11,.086,1.84,1.52,glass);
            }
          }
        }
      }else if(/Store|Tools|Locker|Power/.test(type)){
        for(const j of [-1,1])for(let t=-1;t<=1;t++){
          const k=u+j*(L/2-.82),v=t*d*.21;
          part(k,v,1.31,1,d*.196,2.28,j<0?steel:teal,true);
          part(k-j*.52,v,1.32,.06,d*.16,.06,ink);
          if(!coarse)for(let h=0;h<4;h++)part(k-j*.52,v,1.93+.08*h,.052,.58,.036,ink);
        }
      }else{
        for(const f of [-1,1]){
          const k=u+f*L*.27;
          part(k,-D*.35,.63,L*.27,1.06,.91,wood,true);
          part(k,-D*.35,1.12,L*.29,1.23,.1,cream);
          part(k,-D*.35+1.18,.43,.76,.74,.51,slate,true);
          part(k,-D*.35+1.51,.88,.76,.12,.61,blue);
          if(/Office|Records|Reception/.test(type)){
            part(k,-D*.35-.18,1.54,.97,.17,.73,ink);
            part(k,-D*.35-.08,1.55,.87,.06,.58,glass);
            part(k,-D*.35+.31,1.21,.76,.24,.062,steel);
          }else for(let t=-1;t<=1;t++)part(k+t*.32,-D*.35,1.29,.22,.41,.23,[slate,teal,clay][t+1]);
        }
      }
    }
    face=1;
    if(deck){
      part(0,0,4.078,w+.32,d+.32,.15,deck);
      for(const f of [-1,1]){
        part(W*f,0,4.21,.16,d,.28,steel);
        part(0,D*f,4.21,w,.16,.28,steel);
      }
      if(!coarse)for(let j=-W+.83;j<W;j+=1.06)part(j,0,4.163,.028,d,.037,steel);
      return;
    }
    // Hipped standing seam roof. Fit dark modules to the sun-facing plane.
    const H=4.11,R=H+1.98,B=W+.42,F=D+.42,K=Math.max(.25,B-F*.83);
    const peaks=[pt(-K,0,R),pt(K,0,R)];
    for(const j of [-1,1]){
      const l=pt(-B,j*F,H),r=pt(B,j*F,H);
      tri.push([l,r,peaks[1],0x426889],[l,peaks[0],peaks[1],0x426889],
        [pt(j*B,-F,H),pt(j*B,F,H),peaks[(j+1)/2],0x527899]);
      bar(l,r,.103,steel);bar(peaks[(j+1)/2],pt(j*B,F,H),.076,steel);
      bar(peaks[(j+1)/2],pt(j*B,-F,H),.076,steel);
      if(!coarse)for(let k=-K;k<K;k+=1.32)bar(pt(k,0,R),pt(k,j*F,H),.024,0x7392a6);
    }
    bar(...peaks,.093,steel);
    if(collectors){
      const sheet=(u,v,b,l,col,h)=>{
        const corner=(x,z)=>pt(x,collectors*z,R+h-(R-H)*z/F);
        const A=corner(u,v),B=corner(u+b,v),D=corner(u,v+l),E=corner(u+b,v+l);
        tri.push([A,B,D,col],[D,B,E,col]);
      };
      for(let j=0;j<4;j++){
        const v=F*(.12+j*.199),n=Math.floor((K+(B-K)*v/F-.2)/1.02);
        if(!n)continue;
        sheet(-n*1.02,v,n*2.04,F*.192,steel,.08);
        if(coarse)sheet(-n*1.02,v,n*2.04,F*.18,0x273d57,.13);
        else for(let k=-n;k<n;k++)sheet(k*1.02+.043,v+.04,.94,F*.173,(k+j)%3?0x233955:0x304a6a,.13);
      }
    }
  }
  wing(lodge,-59,-149.25,28,11,2,['First aid','Reception','Staff room']);
  wing(nursery,-8,-104.25,20.5,11.6,-1,['Tools','Potting room'], -1);
  wing(nursery,52,-105,12,5,-1,['Seed Store']);
  wing(court,-5.6,-144,48,15,1,['Washroom','Locker room','Staff room','Office'],1);
  wing(court,50.6,-144,48,15,-1,['Records','Power room','Pump room','Store']);
  wing(court,22.5,-126.7,41.2,13.4,2,['Training room','Dining room','Kitchen','Dry Store'],-1);
  wing(court,10.5,-160.75,17.2,14.5,0,['Reception','Meeting room'],1);
  wing(court,34.25,-160.75,17.7,14.5,0,['Equipment','Lockers'],1);
  pad(22.5,-143.7,41.2,20.6,.102,0xb7ae9c);
  pad(22.25,-161,6.2,15,.104,0xb7ae9c);
  pad(22.4,-143.7,24,12.2,.119,0x779587);
  for(const f of [-1,1]){
    box(22.4,.136,-143.7+f*5.47,22,.019,.094,pale);
    box(22.4+11*f,.136,-143.7,.094,.019,11,pale);
    box(22.4+5.6*f,.136,-143.7,.094,.019,11,pale);
    box(22.4+f*15.7,.48,-143.7,.66,.21,4.5,wood);
    for(const j of [-1,1])box(22.4+f*15.7,.26,-143.7+j*1.73,.55,.32,.28,steel);
    solid(22.4+f*15.7,-143.7,.66,4.5,.59);
  }
  box(22.4,.136,-143.7,.12,.02,11,pale);
  // Garden frames and seed beds south of the courtyard.
  for(const [x,z,w,d] of [[3,-104,5,17],[16,-107,6,15],[32,-111,19,5],[32,-104,19,5]]){
    pad(x,z,w,d,.126,0x958579);
    const along=w>d;
    for(const f of [-1,1]){
      const u=x+(along?0:f*w*.29),v=z+(along?f*d*.29:0);
      wall(u,v,along?w-1:1.5,along?1.5:d-1,.56,wood);
      for(let j=-6;j<=6;j++)oval(u+(along?j*1.23:0),.75,v+(along?0:j*1.04),.54,.33,.5,j%2?0x538745:0x73a54e);
    }
    for(const f of [-1,1]){
      const corner=(b,s)=>[x+(along?b*w/2:s*f*w/2),2.91-.92*s,z+(along?s*f*d/2:b*d/2)];
      for(let j=0;j<6;j++){
        const b=j/3-1,e=b+.32,col=j%2?0x98b5b5:0xb6c5bd;
        const l=corner(b,.05),r=corner(e,.05),q=corner(b,1),v=corner(e,1);
        tri.push([l,r,v,col],[l,q,v,col]);
      }
    }
    for(let j=-3;j<=3;j++){
      const u=x+(along?j*w/6:0),v=z+(along?0:j*d/6);
      for(const f of [-1,1]){
        const p=[u+(along?0:f*w/2),0,v+(along?f*d/2:0)],q=[p[0],2.02,p[2]];
        bar(p,q,.057,steel);bar(q,[u,2.93,v],.054,steel);
      }
    }
    bar([x-(along?w/2:0),2.93,z-(along?0:d/2)],[x+(along?w/2:0),2.93,z+(along?0:d/2)],.071,steel);
  }
  room(court,'Courtyard',1.9,-153.5,41.2,20.1);
  room(court,'North passage',19.1,-168,6.3,14.5);
  exit(court,22.25,-168,6.3,'North gate');
  for(const x of [19.25,25.25]){
    wall(x,-168,.42,.42,3.18,slate);
    box(x,3.27,-168,.63,.28,.63,0xfff0bd);
    box(x,3.48,-168,.78,.17,.78,navy);
  }
  for(const [x,z,a] of [[-59,-154.75,pi],[27.65,-133.4,pi],[-13.8,-99.125,-pi/2]]){
    board(x===-59?'안내실':x<0?'원예실':'식당',x+Math.sin(a)*.3,3.52,z+Math.cos(a)*.3,2.03,.56,a);
  }
  // Rungna hedge maze. OFM 12072901202 and perimeter path. Korea Today
  // 2017 no. 2 p38 shows irregular green crowns above head height and pale
  // paths. Ring count from aerial imagery. Gates and cross hedges partly
  // inferred in shadow. Angles are clockwise from geographic north.
  const mx=-99.3,mz=-320.8;
  const gaps=[[61,209],[12,107,241,321],[39,122,182,280],[74,155,215,301,345],
    [27,105,170,252,327],[2,63,134,200,265,311],[28,90,160,223,284,332],
    [16,51,117,182,240,295,353],[65,226]];
  const spokes=[[314],[286,84],[207,26,260,152,346],[260,317,138,56],
    [137,197,48,336],[45,91,120,347,288,228],[257,78,212,150,20,322,298,274],
    [340,97,166,36,211,272,4],[136,91,318]];
  const polar=(bearing,r,h=.156)=>{
    const a=bearing*pi/180+yaw;
    return [mx+r*Math.sin(a),h,mz-r*Math.cos(a)];
  };
  let seed=2407;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const foliage=[],tex=[],shade=[];
  function leafQuad(a,b,c,d,u,v,w,h,lo,hi){
    for(const [p,x,y,t] of [[a,u,v,lo],[b,u+w,v,lo],[c,u+w,v+h,hi],[a,u,v,lo],[c,u+w,v+h,hi],[d,u,v+h,hi]]){
      foliage.push(...p);tex.push(x,y);shade.push(t,t,t);
    }
  }
  function hedge(p,q){
    const [x,,z]=p,[X,,Z]=q,L=Math.hypot(X-x,Z-z),a=Math.atan2(X-x,Z-z);
    const u=(x+X)/2,v=(z+Z)/2,h=2.07+.104*rand(),C=Math.cos(a),S=Math.sin(a);
    solid(u,v,.53,L+.023,2.05,a);
    box(u,.211,v,.59,.158,L+.043,0x6b6856,a);
    const pt=(t,f,y)=>[x+t*S+f*C,y,z+t*C-f*S];
    const offset=rand(),l=-.076,r=L+.076;
    for(const f of [-1,1]){
      const b=f*.284;
      leafQuad(pt(l,b,.252),pt(r,b,.252),pt(r,b,h),pt(l,b,h),offset,0,L*.72,1,.44,.93);
      const t=f<0?l:r;
      leafQuad(pt(t,-.284,.252),pt(t,.284,.252),pt(t,.284,h),pt(t,-.284,h),offset,0,.38,1,.46,.95);
    }
    leafQuad(pt(l,-.284,h),pt(r,-.284,h),pt(r,.284,h),pt(l,.284,h),offset,.55,L*.72,.42,1,1);
    // Break the clipped outline with short, angled sprays of leaves.
    for(let i=0;i<(coarse?3:22)*L;i++){
      const t=rand()*L,f=rand()<.5?1:-1,y=i%2?h-.09:.4+rand()*1.53;
      const b=f*(i%2?rand()*.48-.24:.266),s=.037+rand()*.064,k=f*(.03+rand()*.05);
      const tip=y+.12+rand()*.125;
      leafQuad(pt(t-s,b,y),pt(t+s,b,y),pt(t+s*.55+.041,b+k,tip-.028),
        pt(t+.016,b+k,tip),rand(),rand(),.092,.117,.62,.85+rand()*.34);
    }
  }
  for(let j=0;j<96;j++){
    const a=360*j/96,b=360*(j+1)/96;
    tri.push([[mx,.156,mz],polar(a,19.5),polar(b,19.5),0xcac9bf]);
    for(const [r,s,col] of [[19.5,19.76,0x938271],[19.76,22,0xcbbfa8],[22,22.19,0xa07759]]){
      tri.push([polar(a,r),polar(b,r),polar(b,s),col],[polar(a,r),polar(a,s),polar(b,s),col]);
    }
  }
  for(let i=0;i<9;i++){
    const r=3.1+1.84*i,open=gaps[i],half=(i===8?1.2:.84)*180/pi/r;
    for(let j=0;j<open.length;j++){
      const a=open[j]+half,b=(open[j+1]??open[0]+360)-half;
      const count=Math.ceil((b-a)*pi/180*r/1.26);
      for(let k=0;k<count;k++)hedge(polar(a+(b-a)*k/count,r),polar(a+(b-a)*(k+1)/count,r));
      const [x,,z]=polar(open[j],r);
      disk(x,.17,z,.127,.018,steel);
      box(x,.183,z,.14,.019,.14,0xfff0bd);
    }
    for(const a of spokes[i])hedge(polar(a,i?r-1.84:.72),polar(a,r));
  }
  const surface=new T.BufferGeometry();
  surface.setAttribute('position',new T.Float32BufferAttribute(foliage,3));
  surface.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
  surface.setAttribute('color',new T.Float32BufferAttribute(shade,3));
  surface.computeVertexNormals();
  const leaves=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,color:0x558038});
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=384;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#233e28';ctx.fillRect(0,0,384,384);
    // Platycladus orientalis, reported by DPRK Today in October 2016.
    // Flattened, upright scale sprays on the two sheared faces.
    for(let i=0;i<1250;i++){
      const x=rand()*384,y=rand()*384,a=rand()*pi,r=3+rand()*5;
      ctx.fillStyle=['#274a2d','#497236','#638543','#385f30','#538040','#315c36','#759545'][Math.floor(rand()*7)];
      ctx.save();ctx.translate(x,y);ctx.rotate((a-pi/2)*.42);
      ctx.beginPath();
      for(let j=0;j<6;j++){
        const w=r*(1-j*.105),v=-j*r*.54;
        for(const side of [-1,1]){
          ctx.moveTo(-.17*r,v);ctx.lineTo(side*w,v-.97*r);
          ctx.lineTo(.13*r,v-.47*r);ctx.closePath();
        }
      }
      ctx.fill();ctx.restore();
    }
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
    leaves.map=map;leaves.color.setHex(0xffffff);leaves.addEventListener('dispose',()=>map.dispose());
  }
  const clipped=new T.Mesh(surface,leaves);clipped.name='Rungra · Platycladus orientalis';
  clipped.castShadow=!coarse;clipped.receiveShadow=true;root.add(clipped);
  for(const [bearing,word] of [[226,'입구'],[65,'출구']]){
    const [x,,z]=polar(bearing,18.9),angle=pi-(bearing*pi/180+yaw);
    for(const f of [-1,1]){
      const u=x+1.43*f*Math.cos(angle),v=z-1.43*f*Math.sin(angle);
      disk(u,1.49,v,.084,2.97,slate);solid(u,v,.17,.17,3.05);
      disk(u,2.94,v,.21,.32,pale);
    }
    box(x,2.67,z,2.94,.61,.17,green,angle);
    board(word,x+Math.sin(angle)*.1,2.67,z+Math.cos(angle)*.1,2.45,.5,angle,'#326446','#fff9e2');
    board(word,x-Math.sin(angle)*.1,2.67,z-Math.cos(angle)*.1,2.45,.5,angle+pi,'#326446','#fff9e2');
  }
  for(const bearing of [96,150,263,339]){
    const [x,,z]=polar(bearing,22.67),a=pi-(bearing*pi/180+yaw);
    box(x,.59,z,2.6,.16,.66,wood,a);solid(x,z,2.6,.71,1.15,a);
    box(x+.29*Math.sin(a),.938,z+.29*Math.cos(a),2.6,.575,.09,wood,a);
    for(const f of [-1,1])box(x+f*Math.cos(a),.29,z-f*Math.sin(a),.18,.58,.47,steel,a);
  }
  {
  // North of the hedge maze. OFM building group 24560220. Inferred
  // service functions and room divisions. Flat roofs, vents, central
  // paved court, twin skylights and blue roof strip follow the aerial.
  const view49='https://www.google.com/maps/@39.04402,125.768098,19z/data=!3m1!1e3';
  const shop=plan('shop','Park workshops',view49),stores=plan('stores','West depot',view49);
  const service=plan('service','Service court',view49);
  pad(-120,-413,88,81,.093,0xbcb6a6);
  pad(-78,-444,31,41,.096,0xb5b19f);
  wing(shop,-109,-385,54,18,0,['Reception','First aid','Office','Records','Staff room','Training room'],0,0xc2b69f);
  wing(shop,-105,-410.5,33,21,1,['Electrical','Workshop','Parts Store'],0,0xd1c4af);
  wing(shop,-85,-408,24,8,1,['Tools','Lockers','Power room']);
  wing(stores,-150.5,-429,38,21,1,['Paint Store','Equipment','Workshop','Machine room'],0,0x518994);
  wing(stores,-149.9,-390,6.2,6,1,['Gate office'],0,0x647e85);
  wing(service,-77,-430.25,20,11.5,2,['Kitchen','Dining room'],0,0xb6aa91);
  wing(service,-75.5,-450,13,9.5,1,['Washroom','Lockers'],0,0xb0a28c);
  for(const x of [-143.5,-151.5]){
    box(x,4.42,-429,3.74,.59,3.92,steel);
    box(x,4.734,-429,3.46,.075,3.65,0x92c8cb);
    for(const f of [-1,0,1])box(x+f*1.1,4.807,-429,.052,.086,3.72,pale);
  }
  for(const [x,z,w,d] of [[-103,-420,6,7],[-112,-402,4,5],[-109,-389,6,3],[-70,-431,2,4]]){
    box(x,4.68,z,w,1.12,d,cream);
    box(x,5.27,z,w+.32,.14,d+.32,steel);
    for(let j=0;j<5;j++)box(x,4.45+.105*j,z+d/2,w*.67,.057,.16,ink);
  }
  box(-90.6,4.31,-385,17,.23,18.23,0x638d98);
  for(let j=0;j<16;j++)box(-98.4+j*1.04,4.484,-385,.047,.135,18.24,steel);
  // Two parked service vehicles and material racks, clear of the aisles.
  for(const [x,z] of [[-129,-437],[-123,-416]]){
    solid(x,z,2.04,5.15,2.19);
    box(x,.72,z,2.01,.53,5.1,0xe3e1d0);
    box(x,1.39,z-1.43,1.97,.97,1.85,glass);
    box(x,1.95,z-1.43,2.06,.17,1.99,pale);
    box(x,1.01,z+.86,1.84,.13,3.13,steel);
    for(const f of [-1,1]){
      box(x+.93*f,1.24,z+.88,.14,.54,3.15,pale);
      box(x+.77*f,.79,z-2.57,.32,.21,.06,0xfff0bd);
      for(const t of [-1,1])bar([x+.82*f,.48,z+1.57*t],[x+1.09*f,.48,z+1.57*t],.409,ink);
    }
  }
  for(let j=0;j<4;j++){
    const z=-440-j*.48;
    bar([-114,.43,z],[-106,.43,z],.219,steel);
  }
  solid(-110,-440.72,8,2,.65);
  // Rear court with two work wings flanking the hall.
  const back=plan('back','Funhouse workshops',view49);
  for(const x of [-95,-62]){
    wing(back,x,-482.3,8.6,11,x===-95?1:-1,[x===-95?'Lighting':'Audio']);
    wing(back,x,-471.3,13,6,-1,[x===-95?'Power room':'Mirror Store'],0,0x748891);
  }
  pad(-78.6,-476,45.5,24,.106,0xaba69b);
  // Rounded shelter along the west approach.
  pad(-132,-486,11,25,.103,tile);
  box(-132,3.61,-486,9.34,.42,14.5,cream);
  for(const f of [-1,1]){
    disk(-132,3.61,-486+f*7.25,4.68,.42,cream);
    for(const j of [-1,1]){
      const x=-132+3.5*j,z=-486+f*6.91;
      disk(x,1.76,z,.196,3.52,steel);solid(x,z,.4,.4,3.5);
    }
    box(-132,.6,-486+f*6,5,.19,.79,wood);solid(-132,-486+f*6,5,.79,.71);
  }
  // Korea magazine 2015-03 pp24–25 and Pyongyang Times 2024-03-30 p9.
  // The northern hipped block is a fit hypothesis. 475 panes, including
  // ceiling and display mirrors. The original passage sequence is unknown.
  const hall=plan('mirrors','Mirror funhouse','https://assets.korearisk.com/uploads/sites/5/2024/03/pyongyang-times-2024-0330.pdf#page=9');
  const aqua=0x30aaab,pearl=0xece8dc,peacock=0x146b9b;
  pad(-77.5,-508,47,30,.151,peacock);
  pad(-77.5,-518,46.8,9.9,.185,pearl);
  pad(-77.5,-527.7,47,9.5,.137,0xb7b8b3);
  pad(-77.5,-535.5,17,6.4,.128,tile);
  box(-77.5,4.52,-508,47,.21,30,pearl);solid(-77.5,-508,47,30,4.62,0,4.41);
  wall(-100.86,-508,.28,30,4.55,aqua);
  wall(-54.14,-509.45,.28,27.1,4.55,aqua);
  wall(-77.5,-493.15,47,.3,4.55,teal);
  for(const f of [-1,1]){
    const x=-77.5+12.75*f;
    wall(x,-522.84,21.5,.32,4.55,aqua);
    for(let i=0;i<6;i++){
      const k=x-8.6+i*3.44;
      box(k,2.2,-523.05,3.23,2.95,.105,glass);
      box(k,2.2,-523.12,.089,2.94,.08,pearl);
      box(k,2.99,-523.12,3.25,.07,.07,pearl);
      box(k,4,-523.18,3.3,.17,.09,i%2?gold:pale);
    }
    box(x,.46,-523.11,21.5,.54,.22,slate);
    for(const u of [-1,1]){
      const k=-77.5+f*(8.6+u*.33);
      disk(k,2.41,-525.6,.245,4.82,pearl);solid(k,-525.6,.54,.54,4.8);
      disk(k,.32,-525.6,.369,.43,slate);
    }
  }
  box(-77.5,3.99,-522.84,4,1.11,.32,teal);
  box(-77.5,4.54,-524.8,19.6,.47,4,slate);
  box(-77.5,4.18,-526.7,19.67,.18,.26,0xfff0bd);
  board('거울집',-77.5,4.79,-526.98,6.62,1.34,pi,'#15597b','#fff3a7');
  box(-77.5,4.85,-526.78,7.1,1.57,.28,navy);
  box(-54.14,3.92,-494.54,.28,1.2,2.84,teal);
  board('출구',-54.4,2.93,-494.6,1.55,.47,-pi/2);
  // Hip roof wings on either side of the raised centre.
  function hip(x,z,w,d,h,rise,col){
    const b=w/2+.39,l=d/2+.39;
    const a=[x-b,h,z-l],c=[x+b,h,z-l],v=[x+b,h,z+l],u=[x-b,h,z+l];
    const k=Math.max(.28,l-b),p=[x,h+rise,z-k],q=[x,h+rise,z+k];
    tri.push([a,c,p,col],[c,v,q,col],[c,p,q,col],[v,u,q,col],[u,a,p,col],[u,p,q,col]);
    for(const [A,B] of [[a,p],[c,p],[v,q],[u,q],[p,q]])bar(A,B,.091,steel);
    for(const f of [-1,1])box(x+b*f,h-.1,z,.23,.32,2*l,slate);
    box(x,h-.08,z,2*b,.25,2*l,slate);
  }
  for(const f of [-1,1]){
    const x=-77.5+15.75*f;
    hip(x,-505.2,15.5,35.6,4.65,3.01,0x50708e);
    wing(back,x,-490.15,5.7,15.5,f===-1?-1:1,[f===-1?'Staff office':'Control'],0,0x50708e);
  }
  hip(-77.5,-508,16,30,4.86,4.73,0x4f7293);
  room(hall,'Hall of mirrors',-101,-523,47,10);
  exit(hall,-77.5,-523,4,'Main entrance');
  hall.doors.push([-58,-513,3.35,0]);
  hall.doors.push([-54,-494.6,0,2.6]);
  hall.features.push({id:'east',kind:'exit',name:'East exit',x:-54,z:-494.6,outdoors:true,to:[]});
  wall(-79.5,-513,43,.18,4.42,peacock);
  // Panes share an original room environment. The reflected direction
  // responds to the camera without rendering the world a second time.
  const panes=[];
  function mirror(x,y,z,a,w=1,height=1.5,roll=0){
    obj.rotation.set(roll,a,0,'YXZ');
    panes.push([x,y,z,w,height,obj.quaternion.clone()]);
  }
  for(let i=0;i<7;i++){
    const z=-513+2.46*(i+1),x=i%2?-81.25:-73.75;
    wall(x,z,38,.118,2.72,slate);
    for(let j=0;j<38;j++){
      const u=x-18.5+j;
      // Thin upright double-sided glass dividers, with angled returns.
      mirror(u,1.48,z,(j%3-1)*.122);
      box(u+.495,1.51,z,.031,2.48,.21,steel);
      if(j%3===0)box(u,2.58,z,2.87,.044,.18,0xfff0bd);
    }
    for(const f of [-1,1])box(x,f*.879+1.48,z,38,.12,.18,teal);
    const gate=i%2?-56.15:-98.94;
    hall.doors.push([gate-1.62,z,3.24,0]);
    box(gate,.173,z,1.43,.021,.18,0xfff0bd);
  }
  for(let i=0;i<8;i++){
    const z=-511.77+2.46*i;
    room(hall,['Illuminations','Blue gallery','Spring garden','Blossom walk',
      'Light garden','Autumn garden','Amber gallery','Exit walk'][i],-101,z-1.23,47,2.46);
    const tint=[0x2486bc,0x2281ab,0x429690,0x519883,0x4e9297,0xb27c49,0xb69554,0x358da5][i];
    box(-77.5,.161,z,46.2,.011,2.28,tint);
    for(let j=0;j<10;j++){
      const x=-97.75+4.5*j;
      box(x,4.31,z,3.16,.101,.16,0xfff0bd);
      if(i===2||i===3||i===5){
        for(let k=0;k<7;k++){
          const u=x+.32*k,v=z+(j%2?1:-1)*(.86+.12*Math.sin(k*1.49));
          oval(u,3.32+.43*Math.cos(k),v,.351,.441,.289,i===5?(k%2?0xcb6728:0xed9b36):k%2?0x639940:0x37713e);
          if(i!==5&&!coarse)for(let m=0;m<4;m++)oval(u+.095*Math.cos(m*pi/2),3.15+.43*Math.cos(k)+.094*Math.sin(m*pi/2),v-.221,.104,.108,.076,k%2?0xfff4ec:0xf2c1bd);
        }
      }
    }
  }
  for(let i=0;i<42;i++){
    mirror(-99.97+i,1.48,-512.82,.012);
    mirror(-98+i,1.48,-493.42,pi);
  }
  for(let i=0;i<19;i++){
    mirror(-100.6,1.48,-512.43+i,pi/2);
    mirror(-54.4,1.48,-515.46+i,-pi/2);
  }
  for(let i=0;i<63;i++)mirror(-97+(i%9)*4.8,4.34,-511.43+Math.floor(i/9)*2.68,0,1.5,1,pi/2);
  board('거울미궁',-56.17,3.13,-513.22,2.54,.5,pi,'#095368','#ebfff9');
  box(-56.17,3.16,-513.04,3.86,.88,.25,aqua);
  for(let j=0;j<8;j++){
    const x=-75+2.42*j;
    for(const f of [-1,1])box(x,.212,-515.16+.134*f,.42,.016,.092,teal,f*.65);
  }
  const frames=[0xe55d93,0xe5bb48,0x4291d3,0xd65248,0x9fd1ce];
  for(let i=0;i<18;i++){
    const x=-99.86+i*2.33;
    box(x,1.64,-513.18,1.91,2.71,.13,frames[i%5]);
    mirror(x,1.58,-513.31,pi,1.03,1.5/1.03);
    for(const f of [-1,1])box(x+f*.76,1.64,-513.295,.05,2.36,.046,0xfff0bd);
    disk(x,3.63,-513.56,.235,.31,frames[(i+2)%5]);
  }
  for(let j=0;j<15;j++){
    const x=-98.1+j*2.81;
    const c=frames[j%5];
    for(let k=0;k<6;k++){
      const a=k*pi/3;
      oval(x+.22*Math.cos(a),3.52+.22*Math.sin(a),-513.25,.14,.14,.068,c);
    }
    oval(x,3.52,-513.29,.158,.158,.08,0xffec9d);
  }
  for(const x of [-94,-88,-83,-72,-67,-61]){
    wall(x,-517.25,1.64,1.06,2.7,pearl);
    mirror(x,1.59,-517.88,pi+.072,1.08,1.5/1.08);
    for(const f of [-1,1])box(x+.74*f,1.61,-517.81,.095,2.03,.067,teal);
  }
  for(let i=0;i<21;i++)for(let j=0;j<4;j++){
    box(-99.6+2.18*i,.198,-521.89+2.17*j,.243,.019,.243,0x796853,pi/4);
  }
  for(let i=0;i<11;i++){
    box(-98+4.14*i,4.28,-518,2.45,.096,.71,0xfff0bd);
    oval(-98+4.14*i,3.58,-519.38,.31,.31,.31,frames[i%5]);
  }
  // Intersect the reflected eye ray with a receding gallery of lights,
  // glazing bars and tiles. No per-pane render passes or actor capture.
  const spec=new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`
      varying vec3 eye, pane, axis;
      void main(){
        mat4 mv=modelViewMatrix;
        vec4 P=instanceMatrix*vec4(position,1.);
        vec4 V=mv*P;
        eye=V.xyz*mat3(mv);
        pane=P.xyz;
        axis=normalize(mat3(instanceMatrix)*normal);
        gl_Position=projectionMatrix*V;
      }`,
    fragmentShader:`
      varying vec3 eye,pane,axis;
      float band(float d,float w){return 1.-smoothstep(w,w+.022,abs(d));}
      void main(){
        vec3 n=normalize(axis),dir=reflect(normalize(eye),n);
        float along=abs(n.z)>.5?pane.x:pane.z;
        float du=abs(n.z)>.5?dir.x:dir.z;
        float dz=max(.05,abs(dot(n,dir)));
        float fade=0.;
        vec3 col=vec3(.095,.235,.293);
        for(int j=1;j<=5;j++){
          float i=float(j),t=2.5*i/dz;
          float h=pane.y+t*dir.y;
          float side=fract((along+du*t)*.5)-.5;
          float edge=band(abs(side)-.47,.012);
          float rail=band(h-.34,.035)+band(h-2.9,.058);
          float bulb=band(h-2.7,.037)*band(side,.31);
          float w=(edge+rail)*.7+bulb;
          vec3 lit=mix(vec3(.14,.49,.58),vec3(1.,.96,.72),bulb);
          col=mix(col,lit,clamp(w*(1.-fade),0.,1.));
          fade+=w*.61;
        }
        float t=(dir.y>0.?3.25-pane.y:.18-pane.y)/(dir.y+.00001);
        if(t>0.&&t<12.5/dz){
          vec2 hit=vec2(along+t*du,t*dz);
          vec2 uv=abs(fract(hit*.5)-.5);
          float seam=band(max(uv.x,uv.y)-.5,.011);
          vec3 floorTint=mix(vec3(.065,.32,.49),vec3(.55,.67,.64),step(512.95,-pane.z));
          vec3 tile=floorTint*(1.-.62*seam);
          if(dir.y>0.)tile=vec3(.063,.19,.22)+vec3(1.,.94,.78)*band(uv.x,.29)*band(uv.y,.052);
          col=mix(tile,col,smoothstep(1.,13.,t));
        }
        gl_FragColor=vec4(col+.029,1.);
        #include <colorspace_fragment>
      }`
  });
  const panels=new T.InstancedMesh(new T.BoxGeometry(),spec,panes.length);
  panels.name='Rungna mirror panes';
  panes.forEach(([x,y,z,w,h,q],i)=>{
    obj.position.set(x,y,z);obj.scale.set(w,h,.162);obj.quaternion.copy(q);
    obj.updateMatrix();panels.setMatrixAt(i,obj.matrix);
  });
  root.add(panels);
  }
  // Rungna second section. OFM 4279652132, 4279652162, 4279652142.
  // Korea Today 2017-08 PDF p37, and aerial view 39.044735 125.7699.
  // Dimensions, timing, fountain jets and service arrangements inferred.
  {
    const x=-32.1,z=-622.3,white=0xe9edf0,pink=0xe33670,yellow=0xffcf25;
    pad(-20,-614,116,78,.108,0xc1b5a4);
    pad(49,-642,48,85,.106,0xbfb5a8);
    pad(-51,-665,67,57,.104,0xbdb1a3);
    line(-77.5,-542,-51,-562,6,.136,tile);
    line(-51,-562,-49,-579,6,.139,tile);
    line(-75,-651,52,-651,6,.141,cream);
    line(-9,-579,-9,-649,5,.141,cream);
    line(-80,-632,-80,-680,5,.142,cream);
    for(const r of [14.1,15.5,17.9]){
      for(const f of [-1,1]){
        box(x+f*r,.13,z,.22,.028,2*r,clay);
        box(x,.13,z+f*r,2*r,.028,.22,clay);
      }
    }
    for(const w of [1.5,2.25,3.66]){
      for(const f of [-1,1]){
        box(22,.149,z+w*f,69+2*w,.014,.13,clay);
        box(22+f*(34.5+w),.149,z,.13,.014,w*2,clay);
      }
    }
    // Circular forecourt with concentric limestone rims, benches and
    // a short arc of shade panels on its western side.
    const fx=-32.1,fz=-573.9;
    for(const [r,h,col] of [[11,.14,cream],[9,.161,0xafa68f],[8.65,.185,pale],[5.83,.217,steel],[5.5,.26,pale],[4.97,.57,steel],[4.61,.605,0x72b9c5]])
      disk(fx,h-.14,fz,r,.28,col);
    solid(fx,fz,8.62,8.62,.63);
    for(let j=0;j<24;j++){
      const a=tau*j/24,c=Math.cos(a),s=Math.sin(a);
      solid(fx+s*4.79,fz+c*4.79,1.28,.44,.61,a);
      if(j%3===0){
        for(let k=0;k<10;k++){
          const point=t=>[fx+s*(.7+2.98*t),.59+7.3*t*(1-t),fz+c*(.7+2.98*t)];
          bar(point(k/10),point((k+1)/10),.038,0xb5e4eb);
        }
      }
      if(j%3!==2){
        const u=fx+s*7.95,v=fz+c*7.95;
        box(u,.654,v,1.97,.154,.64,wood,a);
        box(u+s*.31,.94,v+c*.31,1.97,.49,.095,wood,a);
        box(u,.386,v,1.52,.439,.42,steel,a);
        solid(u,v,1.96,.64,1.18,a);
      }else{
        disk(fx+s*10.18,.33,fz+c*10.18,.63,.62,clay);
        oval(fx+s*10.18,.91,fz+c*10.18,.78,.71,.78,green);
        solid(fx+s*10.18,fz+c*10.18,1.22,1.22,1.25);
      }
      if(j>=16&&j<=19){
        const u=fx+s*10.91,v=fz+c*10.91;
        box(u,3.38,v,2.98,.22,3.4,slate,a);
        disk(u,1.65,v,.111,3.3,steel);solid(u,v,.26,.26,3.44);
      }
    }
    // White four-chord lattice, twin guides, cable returns and beacon.
    pad(x,z,12.4,12.4,.19,steel);
    solid(x,z,10.8,10.8,3.6);
    for(const f of [-1,1])for(const g of [-1,1]){
      const X=x+1.03*f,Z=z+1.03*g;
      disk(X,21.1,Z,.136,42.2,white);
      disk(X,1.09,Z,.31,2.19,navy);
      for(let j=0;j<21;j++){
        const h=.34+j*1.96;
        bar([X,h,Z],[x-1.03*f,h+1.96,Z],.055,white);
        bar([X,h,Z],[X,h+1.96,z-1.03*g],.055,white);
        if(f===1)bar([X,h,Z],[x-1.03,h,Z],.073,steel);
        if(g===1)bar([X,h,Z],[X,h,z-1.03],.073,steel);
      }
    }
    for(const f of [-1,1]){
      disk(x+f*1.22,20.58,z+1.23,.089,41.16,ink);
      disk(x+f*.64,20.58,z+1.34,.034,41.16,steel);
      box(x+f*1.83,1.85,z-3.9,3.27,3.44,2.25,slate);
      box(x+f*1.83,3.69,z-3.9,3.57,.32,2.62,blue);
      for(let j=0;j<14;j++)box(x+f*1.183,3+j*2.72,z+1.13,.09,.64,.09,0xfff0bd);
      for(let j=0;j<9;j++){
        const u=x+f*5.61,v=z-5.4+j*1.35;
        disk(u,.77,v,.062,1.46,steel);solid(u,v,.13,.13,1.5);
      }
      box(x+5.61*f,1.47,z,.095,.093,10.99,white);
    }
    box(x,41.69,z,3.32,1.56,3.13,red);
    disk(x,42.59,z,2.06,.26,white);
    disk(x,45.6,z,.081,6.28,steel);
    for(let j=0;j<5;j++)disk(x,43.17+j*1.27,z,.22,.29,j%2?red:white);
    box(x,48.91,z,.36,.37,.36,0xfff0bd);
    board('급강하탑',x,41.77,z+1.58,3.04,.8,0,'#ab2447','#ffefc0');
    group(x,1.24,z,(m,t)=>{
      const phase=t%28;
      const ease=v=>v*v*(3-2*v);
      const fall=u=>u<.72?u*u/.72:1-(1-u)*(1-u)/.28;
      const lift=phase<4?0:phase<17?ease((phase-4)/13):phase<20?1:
        phase<23.16?1-fall((phase-20)/3.16):0;
      m.position.y=1.24+36.6*lift;
    });
    box(0,.25,1.73,6.31,.54,1.02,pink);
    box(0,1.23,1.55,3.9,2.09,.41,pink);
    for(let j=0;j<6;j++){
      const u=(j-2.5)*.984;
      box(u,.54,2.31,.894,.24,.81,yellow);
      box(u,1.14,1.98,.89,1.36,.26,yellow);
      oval(u,1.83,1.98,.404,.27,.166,yellow);
      for(const f of [-1,1]){
        const a=u+f*.295;
        bar([a,1.71,2.02],[a,1.51,2.53],.071,ink);
        bar([a,1.51,2.53],[a,.92,2.71],.075,ink);
        bar([a,.92,2.71],[u,.79,2.68],.065,ink);
      }
      box(u,-.22,2.88,.67,.09,.42,pink);
    }
    group();
    // Satellite shows five spokes at the east ride. The western ring
    // has compact individual pods. Both are unboardable scenery.
    for(const [X,Z,n,r] of [[48.3,-660.5,5,7.75],[-67.2,-682.3,10,6.18]]){
      disk(X,.162,Z,r+2.28,.265,cream);
      disk(X,.32,Z,r+1.32,.22,steel);
      disk(X,1.25,Z,1.32,2.5,navy);
      for(let j=0;j<36;j++){
        const a=tau*j/36,u=X+(r+1.96)*Math.sin(a),v=Z+(r+1.96)*Math.cos(a);
        solid(u,v,(r+2.1)*.182,.16,1.41,a);
        disk(u,.83,v,.045,1.32,white);
        box(u,1.44,v,(r+2.1)*.182,.087,.087,steel,a);
      }
      group(X,1.88,Z,(m,t)=>{m.rotation.y=t*(n===5?.45:-.61)});
      disk(0,.31,0,1.65,1.05,red);
      oval(0,1.06,0,1.48,1.17,1.48,n===5?pink:gold);
      for(let j=0;j<n;j++){
        const a=tau*j/n,s=Math.sin(a),c=Math.cos(a),col=[red,yellow,teal,blue,pink][j%5];
        bar([s,.21,c],[s*r,-.24,c*r],.172,col);
        bar([s,.65,c],[s*r,-.24,c*r],.068,white);
        const seats=n===5?3:1;
        for(let k=0;k<seats;k++){
          const b=a+tau*k/seats,u=s*r+Math.sin(b)*(seats>1?.79:0),v=c*r+Math.cos(b)*(seats>1?.79:0);
          oval(u,-.05,v,.83,.5,.74,pale,b);
          box(u,.29,v,.94,.18,.79,col,b);
          box(u-.34*Math.sin(b),.71,v-.34*Math.cos(b),.98,.89,.17,col,b);
          bar([u-.48*Math.cos(b),.74,v+.48*Math.sin(b)],[u+.48*Math.cos(b),.74,v-.48*Math.sin(b)],.063,ink);
        }
      }
      group();
    }
    const offices=plan('sky','North ride offices','https://michaelharrison.org.uk/wp-content/uploads/2021/06/KOREA-TODAY-No.8-2017.pdf#page=37');
    wing(offices,78,-619.4,35.5,6.8,-1,['Tickets','Office','Staff room','Tools'],0,0xe0e2dc);
    wing(offices,49.3,-672.2,4,3,-1,['Control'],0,slate);
    wing(offices,-69.5,-670.2,4.2,4,0,['Control desk'],0,slate);
    for(let j=0;j<7;j++){
      const u=-64+j*6.72;
      if(j===4||j===5)continue;
      for(const f of [-1,1]){
        solid(u,-602+f*1.38,.18,.18,5.75);disk(u,2.73,-602+f*1.38,.072,5.46,steel);
        box(u,5.46,-602+f*1.38,.43,.57,.43,0xfff0bd);
      }
    }
  }
  const coords=[],colors=[];
  for(const [a,b,c,tint] of tri){
    color.setHex(tint);
    for(const p of [a,b,c]){coords.push(...p);colors.push(color.r,color.g,color.b)}
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  root.add(new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})));
  const lights=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xfff1cd}),bulbs.length);
  bulbs.forEach(([x,y,z,w,h,d],i)=>{
    obj.position.set(x,y,z);obj.rotation.set(0,0,0);obj.scale.set(w,h,d);
    obj.updateMatrix();lights.setMatrixAt(i,obj.matrix);
  });
  root.add(lights);
  const forms={boxes:new T.BoxGeometry(),round:new T.CylinderGeometry(1,1,1,coarse?8:16),
    orb:new T.SphereGeometry(1,coarse?8:14,coarse?6:10)};
  const mat=new T.MeshLambertMaterial();
  for(const {x,y,z,motion,...parts} of batches)for(const [kind,list] of Object.entries(parts)){
    if(!list.length)continue;
    const mesh=new T.InstancedMesh(forms[kind],mat,list.length);
    list.forEach(([u,v,w,a,b,d,col,q],i)=>{
      obj.position.set(u,v,w);obj.scale.set(a,b,d);
      if(q)obj.quaternion.copy(q);else obj.quaternion.identity();
      obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,color.setHex(col));
    });
    mesh.position.set(x,y,z);mesh.receiveShadow=true;mesh.castShadow=!coarse&&!motion;
    if(motion){
      motion(mesh,0);
      if(!coarse){
        mesh.frustumCulled=false;
        mesh.onBeforeRender=renderer=>{
          const frame=renderer.info.render.frame;
          if(root.userData.frame!==frame){
            root.userData.frame=frame;root.userData.t=performance.now()*.001;
          }
          motion(mesh,root.userData.t);mesh.updateMatrixWorld(true);
        };
      }
    }
    root.add(mesh);
  }
  function mapAt(e,n,h){
    if(h<root.position.y-.5||h>root.position.y+5.26)return;
    const [x,z]=local(e,n);
    for(const p of plans){
      if(p===court&&x>1.89&&x<43.11&&z> -153.5&&z< -133.4)
        return {name:p.floorLabel,plans:[p],id:p.id,x,z,planAngle:-yaw,room:'Courtyard',orientation:'Gate to the north',obstacles:[]};
      let r=p.rooms.find(r=>x>=r.x&&x<r.x+r.w&&z>=r.z&&z<r.z+r.d);
      if(p===cinema){
        const u=x-cx,v=z-cz,a=Math.round(Math.atan2(u,v)*4/pi);
        const depth=u*Math.sin(a*pi/4)+v*Math.cos(a*pi/4);
        if(depth>outer)continue;
        r=depth<inner?p.rooms[0]:p.rooms[1+(a+8)%8];
      }
      if(r)return {name:p.floorLabel,plans:[p],id:p.id,x,z,planAngle:-yaw,room:r.name,
        orientation:'Swing plaza to the south',obstacles:[]};
    }
  }
  outline(-67.18,-107.36,-42.82,-94);
  rings.push(Array.from({length:8},(_,i)=>{
    const a=(i+.5)*pi/4,r=outer/Math.cos(pi/8);
    return at(cx+r*Math.sin(a),cz+r*Math.cos(a));
  }));
  outline(-74.34,-75.6,-70.46,-69.6);
  outline(-101,-523,-54,-493);
  threshold(-55,-94,0);threshold(cx,cz+outer,0);threshold(-72.4,-75.6,pi);
  threshold(22.25,-168,pi);threshold(-77.5,-523,pi);threshold(-54,-494.6,pi/2);
  return {root,blocks,publicEntrances,rings,mapAt};
}
