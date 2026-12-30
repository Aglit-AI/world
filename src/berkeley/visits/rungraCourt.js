// OFM tile 14/13915/6259 restaurant 30906890321, grouped outlines
// 24560220, drive 267565160. Aerial trace of west wing, bays, yard
// and east pavilion. Uses, interior partitions and finishes inferred.
import {theatrePlanting as plant} from './theatrePlanting.js';
export const anchor=[1007,-843];
const yaw=-.577,c=Math.cos(yaw),s=Math.sin(yaw),pi=Math.PI;
const at=(x,z)=>[1007+c*x+s*z,-843-s*x+c*z];
const local=(e,n)=>[c*(e-1007)-s*(n+843),s*(e-1007)+c*(n+843)];
export function covers(e,n){
  const [x,z]=local(e,n);
  return Math.abs(x)<22&&Math.abs(z)<10||x> -25&&x< -7&&z> -64&&z< -32||x>33&&x<49&&z> -44&&z< -10;
}
export function hardscape(e,n){
  if(e<940||e>1116||n< -945||n> -769)return false;
  const [x,z]=local(e,n);
  return x> -31&&x<51&&z> -72&&z<10||x> -29&&x<32&&z>=10&&z<39;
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
  const root=new T.Group(),blocks=[],boxes=[],round=[],tri=[],cream=0xe5e1cf,metal=0x535b5c,brick=0x9d6554;
  root.position.set(1007,0,-843);root.rotation.y=yaw;root.name='Rungra Island Restaurant';
  const box=(x,y,z,w,h,d,col,a=0,roll=0)=>boxes.push([x,y,z,w,h,d,col,a,roll]);
  const disk=(x,y,z,r,h,col)=>round.push([x,y,z,r,h,r,col,0,0]);
  const solid=(x,z,w,d,h,a=0,lo=-.2)=>blocks.push([...at(x,z),w,d,yaw+a,lo,h]);
  const slab=(x,z,w,d,h,col)=>{box(x,h/2,z,w,h,d,col);solid(x,z,w,d,h)};
  const wood=0x855338,blue=0x41677c,jade=0x408b81,stone=0xc8beac,white=0xf4efdc,glass=0x7096a1;
  const rooms=[],furniture=[],doors=[],features=[];
  const room=(name,x,z,w,d)=>rooms.push({kind:'room',name,x,z,w,d});
  const floor=(x,z,w,d,col,h=.126)=>{
    box(x,h-.16,z,w,.32,d,col);solid(x,z,w,d,h);
  };
  function sign(text,x,y,z,w,h,angle=0){
    if(coarse||typeof document==='undefined')return;
    const sheet=document.createElement('canvas');sheet.width=512;sheet.height=112;
    const ctx=sheet.getContext('2d');
    ctx.fillStyle='#224f53';ctx.fillRect(0,0,512,112);
    ctx.strokeStyle='#e8ce91';ctx.lineWidth=3;ctx.strokeRect(7,7,498,98);
    ctx.font='bold 74px "Apple SD Gothic Neo",sans-serif';ctx.fillStyle='#fff5d5';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,62,458);
    const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;
    const mat=new T.MeshBasicMaterial({map});mat.addEventListener('dispose',()=>map.dispose());
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat);
    mesh.position.set(x,y,z);mesh.rotation.y=angle;root.add(mesh);
  }
  function post(x,z,h=3.5){
    solid(x,z,.2,.2,h);
    disk(x,h/2,z,.104,h,wood);disk(x,.28,z,.18,.43,stone);
    disk(x,h-.24,z,.15,.15,cream);
  }
  function table(x,z,parasol=false){
    disk(x,.52,z,.086,.8,metal);disk(x,.2,z,.4,.07,metal);
    disk(x,.92,z,.81,.084,wood);disk(x,.971,z,.789,.03,cream);
    solid(x,z,1.57,1.57,1);
    furniture.push([x-.8,z-.8,1.6,1.6]);
    for(let j=0;j<4;j++){
      const a=j*pi/2,u=Math.sin(a),v=Math.cos(a);
      const X=x+u*1.16,Z=z+v*1.16;
      box(X,.57,Z,.48,.092,.47,jade,a);
      box(X+.205*u,.84,Z+.205*v,.49,.47,.077,wood,a);
      solid(X,Z,.5,.5,1.07);
      if(!coarse){
        for(const k of [-1,1])for(const l of [-1,1])box(X+k*.18,.354,Z+l*.18,.042,.47,.045,metal);
        // Three shared side dishes on the centre of each setting.
        if(j<3){
          const q=j*2*pi/3;
          const U=x+.205*Math.cos(q),V=z+.205*Math.sin(q);
          disk(U,1.023,V,.117,.052,white);
          disk(U,1.053,V,.104,.02,[0xbd5d36,0x587031,0xe7bc6a][j]);
          for(let m=0;m<5;m++)box(U+.061*Math.cos(m*1.26),1.074,V+.061*Math.sin(m*1.26),.043,.034,.033,[0xe49b65,0x8eae54,0xffda95][j],m);
        }
        const bx=x+u*.54,bz=z+v*.54;
        disk(bx,1.02,bz,.133,.064,white);disk(bx,1.056,bz,.107,.016,0x967e60);
        disk(bx+.091*v,1.063,bz-.091*u,.047,.075,cream);
        for(const k of [.19,.22])box(bx+v*k,1,bz-u*k,.012,.014,.245,metal,a);
      }
    }
    if(parasol){
      disk(x,1.62,z,.04,2.99,metal);
      for(let i=0;i<8;i++){
        const pt=j=>[x+1.79*Math.sin(j*pi/4),2.61,z+1.79*Math.cos(j*pi/4)];
        tri.push([[x,3.19,z],pt(i),pt(i+1),i%2?white:jade]);
        const a=(i+.5)*pi/4;
        box(x+1.65*Math.sin(a),2.54,z+1.65*Math.cos(a),1.38,.15,.045,i%2?white:jade,a);
      }
    }
  }
  // Open central aisle between two banks of repeated segmental vaults.
  floor(0,0,38,18,0xcbbda2);
  room('Covered dining',-19,-9,38,18);
  for(let i=-4;i<4;i++){
    const x=(i+.5)*4.6;
    for(let j=0;j<12;j++){
      const a=(j-6)*pi/18,b=a+pi/18;
      const p=(a,z)=>[x+2.66*Math.sin(a),2.18+2.66*Math.cos(a),z];
      const col=j===0||j===11?stone:j<3||j>8?0x8da4a6:0xd1d1c5;
      tri.push([p(a,-9.2),p(b,-9.2),p(a,9.2),col],[p(a,9.2),p(b,-9.2),p(b,9.2),col]);
      for(const z of [-9.22,0,9.22]){
        const m=(a+b)/2;
        box(x+2.66*Math.sin(m),2.18+2.66*Math.cos(m),z,.5,.13,.12,white,0,-m);
      }
    }
    for(const z of [-8.3,-2.8,2.8,8.3])if(i!==0)post(x-2.3,z);
    if(i!==0&&i!==-1)for(const z of [-6,0,6])table(x,z);
    for(const z of [-5,0,5]){
      disk(x,4.2,z,.025,.85,metal);disk(x,3.74,z,.29,.18,white);
      disk(x,3.82,z,.34,.072,wood);
    }
  }
  for(const z of [-8.3,-2.8,2.8,8.3])post(18.4,z);
  for(const z of [-8.3,8.3])box(0,3.5,z,37,.22,.22,wood);
  sign('식 당',0,3.71,9.36,5.2,1.09);
  for(const z of [-9,9]){
    doors.push([0,z,8.8,0]);
    features.push({id:z<0?'garden':'walk',name:z<0?'Garden':'Island walk',x:0,z,kind:'exit',outdoors:true,to:[]});
  }
  // Garden is reached from both the west road and the east promenade.
  floor(-1,-40.5,46,61,0xbcb49c,.072);
  floor(0,-40,5.5,62,0xd9d0ba,.108);
  floor(0,-48,46,5.4,0xe3d3ae,.11);
  floor(23,-28,6.5,80,stone,.096);
  floor(10,14,36,6,stone,.098);
  floor(0,21,7,10,stone,.1);
  floor(23,25,6,22,stone,.092);
  floor(10,24,25,5,stone,.096);
  floor(35,-23.5,20,5,stone,.114);
  floor(33,-27,3.5,30,stone,.11);
  for(const z of [-62,-55,-41,-34,-27,-20]){
    for(const x of z<=-34?[-5.6,6,14]:[-17,-9,6,14])table(x,z,true);
  }
  for(const z of [-68,-30,-14]){
    const xs=z===-30?[7,15]:[-16,-8,7,15];
    for(const x of xs){
      floor(x,z,6,2.3,0x617f43,.21);
      for(const f of [-1,1])box(x,.225,z+f*1.16,6,.16,.14,cream);
    }
  }
  for(let i=-69;i<35;i+=2){
    for(const x of [20.55,25.45])box(x,.105,i,.36,.022,1.94,brick);
    if(i< -10)for(const x of [-2.35,2.35])box(x,.119,i,.38,.019,1.94,brick);
  }
  // One-storey kitchen wing, compact end rooms and green-roofed stalls.
  // Every bay has a door and a clear aisle from the courtyard.
  function bay(name,x,z,w,d,f,use){
    outline(x,z,x+w,z+d);threshold(x+(f===1?w:0),z+d/2,f*Math.PI/2);
    room(name,x,z,w,d);
    const face=x+(f===1?w:0),back=face-w*f,X=x+w/2,Z=z+d/2;
    floor(X,Z,w,d,0xe2d3ba,.172);
    slab(back,Z,.18,d,3.9,cream);
    for(const v of [z,z+d])slab(X,v,w,.16,3.91,cream);
    const b=(d-2.5)/2;
    if(use!=='dining'){
      box(X,3.81,Z,1.83,.11,.47,white);
      box(X,3.78,Z,1.64,.14,.27,0xffefc0);
      box(back+f*.122,1.32,Z,.09,.31,d,blue);
    }
    for(const j of [-1,1]){
      const v=Z+j*(b+2.5)/2;
      slab(face,v,.19,b,.92,stone);
      box(face,1.86,v,.14,1.93,b,glass);
      solid(face,v,.17,b,3.9);
      for(let k=0;k<=3;k++)box(face,1.87,v+b*(k/3-.5),.24,2,.065,wood);
      box(face,2.35,v,.23,.068,b,white);
    }
    box(face,3.36,Z,.18,1.09,d,cream);
    box(face+f*.49,3.11,Z,1.45,.19,d,blue);
    box(X,4,Z,w+.42,.24,d+.18,stone);
    solid(X,Z,w,d,4.12,0,3.88);
    doors.push([face,Z,0,2.5]);
    features.push({id:'bay-'+features.length,kind:'exit',name:'Courtyard',x:face,z:Z,outdoors:true,to:[]});
    if(use==='dining'){
      // Timber dado, panel joints, coved ceiling and frosted pendants.
      // Decorative joinery is interpretive, with no unverified portraits.
      for(const j of [-1,1]){
        const v=Z+j*(d/2-.132);
        box(X,.65,v,w-.2,.98,.094,0x986951);
        for(let i=0;i<14;i++)box(x+.5+i,.68,v-j*.054,.056,.96,.054,wood);
        for(const y of [.27,1.15,3.58])box(X,y,v-j*.052,w-.2,.093,.104,wood);
        box(X,3.75,v-j*.21,w-.2,.19,.49,cream);
        for(let k=-1;k<2;k++){
          const u=X+3.48*k;
          box(u,2.34,v-j*.043,2.83,1.75,.093,wood);
          box(u,2.34,v-j*.108,2.69,1.61,.045,0xe7d6af);
          for(let l=-4;l<=4;l++)for(const f of [-1,1]){
            box(u+l*.25,2.34+.19*f,v-j*.138,.027,1.25,.023,0x936540);
            box(u+l*.25,2.34+.16*f,v-j*.14,.295,.032,.024,0x936540);
          }
          for(let l=-2;l<=2;l++)box(u,2.34+.28*l,v-j*.145,2.68,.035,.027,wood);
        }
      }
      for(const j of [-1,1])for(const k of [-1,1]){
        const u=X+2.72*j,v=Z+k*4.7;
        disk(u,3.49,v,.024,.83,metal);
        disk(u,3.03,v,.38,.24,0xffefbb);
        for(const dy of [-.13,.13])disk(u,3.03+dy,v,.408,.048,wood);
        disk(u,3.8,v,.66,.12,cream);
        for(let i=-2;i<=2;i++)box(u+.21*i,3.688,v,.043,.14,1.02,wood);
      }
      box(back+.134,.66,Z,.09,.99,d,0x986951);
      box(back+.193,1.19,Z,.11,.08,d,wood);
      box(back+.173,3.65,Z,.22,.16,d,cream);
      for(let i=0;i<6;i++){
        const v=z+1.44+2.82*i;
        box(back+.112,2.42,v,.072,1.95,2.48,wood);
        box(back+.159,2.42,v,.045,1.78,2.32,glass);
        for(const k of [-1,0,1])box(back+.2,2.42,v+k*.58,.054,1.82,.054,white);
        box(back+.2,2.76,v,.06,.06,2.36,white);
      }

      for(const j of [-1,1])for(const k of [-1,1])table(X+2.72*j,Z+k*4.7);
      sign('식 당',face+.13,3.53,Z,3.2,.69,pi/2);
    }else{
      const u=back+1.05*f;
      slab(u,Z,1,d-1,.99,metal);
      furniture.push([u-.5,Z-(d-1)/2,1,d-1]);
      for(let i=-1;i<2;i++){
        const v=Z+i*(d-2.4)/3;
        if(use==='kitchen'){
          disk(u,1.13,v,.34,.29,stone);disk(u,1.3,v,.37,.05,metal);
          disk(u,1.35,v,.077,.07,wood);
          box(u,2.51,v,1.43,.38,1.39,stone);
        }else{
          box(u,1.26,v,.62,.55,.71,i===0?jade:wood);
          box(u,1.57,v,.7,.08,.74,cream);
        }
      }
      if(use==='staff'){slab(X,Z+2,1.8,.72,.95,wood);box(X,1.23,Z+2,.58,.54,.45,cream);}
      if(use==='stall'){
        slab(face-1.9*f,Z+1.92,1,2.3,1.19,wood);
        for(let l=0;l<4;l++)disk(face-1.9*f,1.27,Z+1.09+l*.48,.18,.19,white);
      }
    }
  }
  bay('Kitchen',-23,-62,6,5,1,'kitchen');
  bay('Dining room',-23,-57,14,17,1,'dining');
  bay('Staff room',-23,-40,6,6,1,'staff');
  bay('Pantry',35,-42,11,6,-1,'supply');
  bay('Refreshments',35,-36,11,8,-1,'stall');
  bay('Tea room',35,-28,11,9,-1,'stall');
  bay('Shop',35,-19,11,7,-1,'stall');
  for(const f of [-1,1]){
    box(40.5+f*3,4.95,-27,6.31,.18,31,0x618b84,0,-f*.26);
    for(let j=-42;j<=-12;j++)box(40.5+f*3,5.05,j,6.31,.06,.046,0x456d66,0,-f*.26);
  }
  box(40.5,5.79,-27,.32,.21,31,0x517570);
  for(const z of [-42.35,-11.65])tri.push([[34.5,4.1,z],[46.5,4.1,z],[40.5,5.72,z],cream]);
  for(let z=-54;z< -40;z+=6){
    box(-20,4.47,z,1.6,.72,1.45,metal);
    for(let i=0;i<5;i++)box(-20,4.22+i*.115,z+.75,1.5,.061,.078,cream);
  }
  // West-margin evergreens, small courtyard beds and low promenade lights.
  for(let i=-64;i<=32;i+=12){
    const x=26.7;
    post(x,i,3.2);
    disk(x,3.31,i,.26,.43,0xffefbc);
    disk(x,3.56,i,.33,.08,metal);
  }
  plant(T,root,coarse,(tree,bush,rand)=>{
    for(let i=-68;i< -10;i+=5.6)tree(-26.4,-.1,i,7+rand()*3,true);
    for(let i=-62;i<0;i+=7.7){
      const x=30+rand()*1.7;
      if(Math.abs(i+23.5)>5)tree(x,-.1,i,6.2+rand()*4,i< -23);
    }
    for(const z of [-68,-30,-14])for(const x of z===-30?[7,15]:[-16,-8,7,15]){
      for(let j=-2;j<=2;j++)bush(x+j,.21,z,.52+.33*rand());
    }
    for(let i=-21;i<19;i+=6.5)if(Math.abs(i)>4)tree(i,-.15,19.1,6+rand()*3,false);
  });
  const color=new T.Color(),obj=new T.Object3D();
  for(const [rows,g] of [[boxes,new T.BoxGeometry()],[round,new T.CylinderGeometry(1,1,1,coarse?12:24)]]){
    const mesh=new T.InstancedMesh(g,new T.MeshLambertMaterial(),rows.length);
    rows.forEach(([x,y,z,w,h,d,col,a,r],i)=>{
      obj.position.set(x,y,z);obj.rotation.set(0,a,r,'YXZ');obj.scale.set(w,h,d);
      obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,color.setHex(col));
    });
    mesh.castShadow=!coarse;mesh.receiveShadow=true;root.add(mesh);
  }
  const pos=[],rgb=[],g=new T.BufferGeometry();
  for(const [a,b,d,col] of tri){
    color.setHex(col);
    for(const p of [a,b,d]){pos.push(...p);rgb.push(color.r,color.g,color.b)}
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
  root.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
  const plans=[{id:'1',building:'rungra-court',revision:2,estimated:true,trainingEligible:false,
    source:'https://www.openstreetmap.org/node/3090689032',floorLabel:'Restaurant and stalls',y:0,rooms,furniture,doors,features}];
  function mapAt(e,n,h){
    const [x,z]=local(e,n);
    const current=rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d);
    if(!current||h<root.position.y-.5||h>root.position.y+4.15)return;
    return {name:'Rungra Island Restaurant',plans,id:'1',x,z,planAngle:-yaw,room:current.name,orientation:'Dolphinarium at bottom',obstacles:[]};
  }
  outline(-18.4,-9,18.4,9);
  threshold(0,-9,Math.PI);threshold(0,9,0);
  return {root,blocks,publicEntrances,rings,mapAt};
}
