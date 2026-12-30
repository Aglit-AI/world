import * as T from 'three';
import {registerCampusArt} from './publicArt.js';
import {box,round} from '../../../mechanics/climb/solids.js';
import {miniature} from './miniatures.js';
import {goldenBear} from './goldenBear.js';

const pi=Math.PI,tau=2*pi;
const patina='#54a58e',green='#327966',edge='#92c9a9',recess='#1d5148';
const stone='#c9b9a8',light='#e0d5bf',granite='#a9988b',shadow='#85796d';
const arch=x=>5.23-.048*x*x;

// Follow the curve on both sides of the casting. Using actual typeset
// serifs keeps the name readable through the railings across the plaza.
function inscription(group){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=256;
  const ctx=canvas.getContext('2d');
  ctx.font='bold 95px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
  [...'SATHER GATE'].forEach((ch,i)=>{
    const x=512+(i-5)*90;
    ctx.fillStyle=recess;ctx.fillText(ch,x+3,72,86);
    ctx.fillStyle='#b7daba';ctx.fillText(ch,x,68,86);
  });
  // The dedications face Sproul. Use the same small atlas as the cast letters.
  ctx.font='bold 34px Georgia, serif';
  for(const [i,lines] of [['ERECTED BY','JANE K. SATHER'],['IN MEMORY OF','PEDER SATHER']].entries()){
    lines.forEach((line,j)=>{
      ctx.fillStyle='#eee2c9';ctx.fillText(line,i*512+256,179+38*j,472);
      ctx.fillStyle='#635a52';ctx.fillText(line,i*512+256,177+38*j,472);
    });
  }
  const map=new T.CanvasTexture(canvas),pos=[],uv=[],index=[];
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  for(const side of [-1,1])for(let i=0;i<=24;i++){
    const u=i/24,x=side*(u-.5)*4.79,k=pos.length/3;
    for(const v of [0,1]){
      pos.push(x,arch(x)+.027+.536*v,side*.185);
      uv.push(u,.5+.5*v);
    }
    if(i)index.push(k-2,k,k-1,k-1,k,k+1);
  }
  for(const side of [-1,1]){
    const k=pos.length/3;
    for(const u of [0,1])for(const v of [0,1]){
      pos.push(side*5.25+(u-.5)*1.29,3.36+.367*v,.716);
      uv.push((side+1)*.25+.5*u,v*.5);
    }
    index.push(k,k+2,k+1,k+1,k+2,k+3);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);
  const material=new T.MeshBasicMaterial({map,alphaTest:.29});
  group.add(new T.Mesh(geo,material));
  geo.addEventListener('dispose',()=>{material.dispose();map.dispose()});
}

function satherPanel(kit,x,h,z,half,sign,front,main){
  kit.box(shadow,x,h,z,half*2+.068,.969,.061);
  kit.box(granite,x,h,z+front*.03,half*2,.888,.055);
  // Eight shallow marble figures. Poses approximate the standing
  // silhouettes. Keep the relief inside each existing stone frame.
  // https://www.si.edu/object/sather-gate-sculpture%3Asiris_ari_336805
  const cream='#eee7d7',clay='#d3c9b7',f=z+front*.068;
  kit.box(clay,x,h,f,half*1.72,.843,.055);
  const turn=sign*front,shift=(main?.037:-.029)*turn;
  const limb=(a,b,u,v,width,tint)=>kit.rod(tint,[x+a,h+b,f+front*.046],
    [x+u,h+v,f+front*.046],width,true);
  kit.bead(cream,x+shift,h+.287,f+front*.054,.061,.079,.038);
  kit.bead(cream,x,h+.097,f+front*.044,main?.114:.096,.151,.044);
  kit.bead(light,x-shift,h-.036,f+front*.054,.092,.088,.036);
  for(const side of [-1,1]){
    const knee=side*.054-shift*.4;
    limb(side*.047-shift,-.062,knee,-.214,.047,cream);
    limb(knee,-.214,side*.061+shift,-.352,.032,light);
    const lift=side===turn?(main?.241:.036):-.035;
    limb(side*.078,.185,side*.147,lift,.031,cream);
    limb(side*.147,lift,side*(main?.179:.108),lift+(side===turn?.104:.068),.023,light);
  }
  kit.box(cream,x,h-.374,f+front*.049,half*1.26,.036,.071);
}

function satherGate(root,ground,origin,store){
  // Align across the mapped walk toward the next point at (-145.5,214.3).
  const X=-147.6,Z=202,Y=ground(X,Z),yaw=Math.atan2(2.1,12.3);
  const c=Math.cos(yaw),s=Math.sin(yaw),group=new T.Group(),kit=miniature(true);
  group.position.set(X,Y,Z);group.rotation.y=yaw;group.name='Sather Gate';root.add(group);
  registerCampusArt(group,'berkeley-sather-reliefs',[-7.1,7.1].map(d=>[X+c*d,Z-s*d,1.3]));
  function solid(x,hw,hd,lo,hi,kind='wall',z=0){
    store.add(box(origin.x+X+x*c+z*s,origin.z+Z-x*s+z*c,hw,hd,yaw,origin.y+Y+lo,origin.y+Y+hi,kind));
  }
  const floor=(x,z)=>ground(X+x*c+z*s,Z-x*s+z*c)-Y;
  // Main pylons and two smaller lantern piers, with level capstones even
  // where the bank falls away. Clear passages on either side of the arch.
  for(const sign of [-1,1])for(const main of [true,false]){
    const x=sign*(main?5.25:8.97),top=main?4.51:3.72,w=main?1.32:1.04;
    const b=ground(X+c*x,Z-s*x)-Y-.19;
    kit.box(shadow,x,(b+top)/2,0,w-.06,top-b,w-.06);
    for(let i=0;i<6;i++){
      const h=(top-b-.7)/6;
      kit.box(i%2?stone:'#d0c2b1',x,b+.4+(i+.5)*h,0,w,h-.015,w);
    }
    for(const [y,h,p,col] of [[b+.22,.44,.32,granite],[b+.48,.095,.22,light],
      [top-.365,.13,.15,granite],[top-.266,.07,.24,shadow],[top-.133,.222,.39,light],
      [top+.035,.102,.245,stone]])kit.box(col,x,y,0,w+p,h,w+p);
    solid(x,w/2+.083,w/2+.083,b,top+.086);
    for(const front of [-1,1]){
      const z=front*(w/2+.026),half=w*.302,h=main?2.38:top-1.3;
      if(main){
        kit.box(stone,x,3.54,front*.68,1.361,.595,.061);
        for(const y of [3.226,3.854])kit.box(light,x,y,front*.674,1.423,.05,.095);
      }
      satherPanel(kit,x,h,z,half,sign,front,main);
    }
    const lamp=top+.79;
    kit.rod(recess,[x,top+.08,0],[x,top+.313,0],.326,true);
    kit.rod(patina,[x,top+.49,0],[x,top+.283,0],.275,true);
    kit.bead('#fff1bf',x,lamp,0,.36,.406,.36);
    kit.hoop(green,x,lamp,0,.329,pi/2);
    kit.rod(green,[x,lamp+.33,0],[x,lamp+.44,0],.171,true);
    kit.bead(edge,x,lamp+.486,0,.088);
  }
  // Smaller arched transoms between the four piers. Double ribs frame
  // the radial fan and curled brackets without crossing either footpath.
  for(const sign of [-1,1]){
    const mid=7.055*sign,r=1.315,base=3.24;
    kit.box(recess,mid,base,0,r*2,.101,.255);
    kit.box(patina,mid,base+.085,0,r*2,.065,.292);
    const arc=(i,k)=>[mid+k*r*Math.cos(i*pi/20),base+.12+k*.95*Math.sin(i*pi/20),0];
    for(let i=0;i<20;i++){
      for(const k of [.72,1])kit.rod(k===1?green:patina,arc(i,k),arc(i+1,k),k===1?.066:.036);
      if(i%2===0)kit.rod(green,[mid,base+.12,0],arc(i,1),.029);
      kit.bead(edge,...arc(i+.5,.86),.059);
    }
    kit.hoop(green,mid,base+.316,0,.186);
    for(const side of [-1,1]){
      const flank=mid+side*1.123;
      kit.rod(green,[flank,base-.43,0],[mid+side*.585,base,0],.046);
      kit.hoop(patina,flank,base-.152,0,.107);
    }
    solid(mid,r,.15,base-.05,base+1.14,'roof');
    // Open iron leaves rest along the inside of the pier, parallel to
    // the crossing rather than across it. Folded bars follow local grade.
    const hinge=4.44*sign;
    for(const y of [.24,.51,1.95,2.34]){
      kit.box(y<1?recess:green,hinge,y,-2.27,.128,.075,4.49);
    }
    for(let i=0;i<=20;i++){
      const z=-.05-i*.222,h=2.405+.19*Math.cos(pi*i/10);
      kit.box(i%5?green:recess,hinge,(h+.2)/2,z,.062,h-.2,i%5?.038:.076);
      kit.bead(patina,hinge,h,z,.066,.137,.066);
      if(i%2)kit.hoop(patina,hinge,2.144,z,.162,0,pi/2);
    }
    solid(hinge,.08,2.26,.1,2.62,'wall',-2.27);
    // Continue the stone coping and bronze handrails down the outside
    // edges of the bridge. Sample the survey every bay across the bank.
    const x=sign*8.97;
    for(let i=0;i<6;i++){
      const z=-.48-i*3,a=floor(x,z),b=floor(x,z-3),m=(a+b)*.5;
      const tilt=Math.atan2(b-a,3),length=Math.hypot(3,b-a);
      for(const [y,w,h,col] of [[.012,.415,.5,granite],[.269,.478,.097,light],[.393,.104,.076,recess],[1.04,.147,.089,green]]){
        kit.box(col,x,m+y,z-1.5,w,h,length+.009,tilt);
      }
      for(let j=1;j<12;j++){
        const y=a+(b-a)*j/12;
        kit.box(patina,x,y+.694,z-j*.25,.052,.65,.049);
      }
      kit.box(stone,x,b+.417,z-3,.48,1.38,.48);
      kit.box(light,x,b+1.133,z-3,.568,.105,.568);
      solid(x,.226,1.51,Math.min(a,b)-.26,m+1.09,'wall',z-1.5);
    }
  }
  // The metalwork is built from short tangent sections on a shared curve.
  // Both the centre of the bridge and the two side walks stay unobstructed.
  function rail(a,b,h,t,d,col){
    const y=arch(a),dy=arch(b)-y;
    kit.box(col,(a+b)/2,y+dy/2+h,0,Math.hypot(b-a,dy)+.014,t,d,0,0,Math.atan2(dy,b-a));
  }
  for(let i=-16;i<16;i++){
    const a=i*.3,b=a+.3;
    rail(a,b,0,.112,.45,green);rail(a,b,.597,.089,.415,patina);
    rail(a,b,.936,.087,.296,edge);
    if(i>=-8&&i<8)rail(a,b,.296,.53,.334,green);
    else{
      kit.hoop(patina,a+.15,arch(a+.15)+.302,0,.146);
      kit.box(edge,a+.15,arch(a+.15)+.298,0,.22,.22,.057,0,0,pi/4);
    }
    const x=a+.15;
    kit.hoop(green,x,arch(x)+.769,0,.135);
    if(i%2===0)solid(a+.3,.3,.21,Math.min(arch(a),arch(a+.6))-.06,arch(a+.3)+.96,'roof');
  }
  // Curled braces support the spring of the arch. Broad edges lead back
  // to the piers and narrower tendrils spiral inward under each shoulder.
  for(const sign of [-1,1]){
    for(const [x,y,r] of [[4.02,3.67,.654],[3.182,4.382,.343],[2.57,4.649,.229]]){
      let p;
      for(let j=0;j<=22;j++){
        const t=j/22,a=t*2.61*pi,rad=r*(1-.84*t);
        const q=[sign*(x+rad*Math.cos(a)),y+rad*Math.sin(a),0];
        if(p)kit.rod(j%4===0?patina:green,p,q,.019+r*.058*(1-t*.53));
        p=q;
      }
      kit.bead(edge,...p,.084);
    }
    for(let j=0;j<5;j++){
      const x=2.06+j*.502;
      kit.rod(green,[sign*x,arch(x)-.071,0],[sign*(x+.53),arch(x+.53)-.26,0],.052);
    }
    // Sprays of cast leaves frame the sunburst seal.
    for(let j=0;j<11;j++){
      const t=j/10,a=t*1.53,x=sign*(.236+2.31*t),y=6.17+.777*Math.cos(a)-.31*t;
      kit.rod(green,[x,y,0],[x+sign*.243,y-.058-.119*t,0],.042);
      for(const k of [-1,1]){
        kit.rod(k===1?edge:patina,[x,y,0],[x+sign*(.083+.134*k),y+k*.217-.098*t,0],.069,true);
      }
    }
  }
  const sun=6.933;
  kit.hoop(green,0,sun,0,.683);kit.hoop(edge,0,sun,0,.548);
  for(let i=0;i<32;i++){
    const a=tau*i/32,u=Math.cos(a),v=Math.sin(a);
    kit.rod(i%2?patina:edge,[0,sun,0],[.542*u,sun+.542*v,0],i%2?.019:.031,true);
    kit.box(i%2?green:patina,.705*u,sun+.705*v,0,.148,.206,.177,0,0,a+.59);
  }
  // Raised five-pointed star on both faces of the sunburst.
  for(const side of [-1,1])for(let i=0;i<5;i++){
    const a=i*tau/5;
    kit.rod('#c2d8ad',[0,sun,.133*side],[.348*Math.sin(a),sun+.348*Math.cos(a),.133*side],.081,true);
  }
  kit.bead(edge,0,sun,0,.127,.127,.176);
  solid(0,.61,.122,sun-.78,sun+.78,'roof');
  kit.mesh(group);inscription(group);
}

// The Bancroft Strip marked a separate campus entrance after the end of
// Telegraph moved south. The archive describes low posts 26 ft inside the
// plaque line. Space the posts to fit today's walk, keeping the centre open.
// https://digicoll.lib.berkeley.edu/record/286509/files/brk00039654a.pdf#page=3
function bancroftEntrance(root,ground,origin,store){
  const yaw=Math.atan2(2.1,12.3),c=Math.cos(yaw),s=Math.sin(yaw);
  const plaques=151.42,posts=plaques-26*.3048;
  const x=-147.6+s*posts,z=202+c*posts,kit=miniature();
  // The MLK arcade projects over the western edge. Stop short of its
  // columns and keep clear of the last two pairs of pollarded street trees.
  for(const u of [-7.44,-4.96,-2.48,2.48,4.96,7.44,9.92,12.4]){
    const a=x+c*u,b=z-s*u,y=ground(a,b)+.041;
    const at=h=>[u,y+h,0];
    kit.rod('#71685e',at(-.12),at(.046),.32);
    kit.rod(granite,at(.046),at(.127),.288);
    kit.rod(stone,at(.127),at(.818),.273);
    kit.rod('#958a79',at(.818),at(.845),.263);
    kit.rod('#d5cbb8',at(.845),at(.909),.274);
    kit.rod(light,at(.909),at(.949),.274,true);
    store.add(round(origin.x+a,origin.z+b,.276,origin.y+y-.12,origin.y+y+.949,'thing'));
  }
  // Inlaid copper boundary plates. No barriers or collision across the paving.
  const v=plaques-posts;
  for(const u of [-6,-2,2,6,10]){
    const y=ground(x+c*u+s*v,z-s*u+c*v)+.041;
    kit.box('#534237',u,y+.004,v,.353,.022,.212);
    kit.box('#ad7551',u,y+.016,v,.325,.008,.186);
    for(const d of [-.042,0,.042])kit.box('#674832',u,y+.021,v+d,d?.22:.267,.004,.012);
  }
  const mesh=kit.mesh(root);
  mesh.position.set(x,0,z);mesh.rotation.y=yaw;mesh.name='Bancroft & Telegraph • south entrance';
}

// Paving memorial in fig. 18 of Berkeley's Making History survey
// https://rjcenter.berkeley.edu/sites/default/files/platt_makinghist_print_file_jan2022.pdf#page=11
// https://readtheplaque.com/plaque/ludwig-s-fountain
// Original lettering layout. Its precise angle in the stone inlay is estimated.
function ludwigPlaque(group,ground,X,Y,Z){
  const yaw=Math.atan2(2.1,12.3),s=Math.sin(yaw),c=Math.cos(yaw);
  const x=s*4.93,z=c*4.93;
  const floor=(u,v)=>ground(X+x+c*u+s*v,Z+z-s*u+c*v)-Y;
  const canvas=document.createElement('canvas');
  canvas.width=384;canvas.height=256;
  const ctx=canvas.getContext('2d'),bronze=ctx.createLinearGradient(0,0,310,256);
  bronze.addColorStop(0,'#495e52');bronze.addColorStop(.47,'#5f4c37');bronze.addColorStop(1,'#293937');
  ctx.fillStyle=bronze;ctx.fillRect(0,0,384,256);
  ctx.strokeStyle='#c6a873';ctx.lineWidth=5;ctx.strokeRect(5,5,374,246);
  ctx.lineWidth=1.5;ctx.strokeRect(13,13,358,230);
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(const [line,h,size] of [["LUDWIG’S FOUNTAIN",54,33],['Ludwig von Schwarenburg',112,24],
    ['C A M P U S   C A N I N E',150,19],['1968',210,23]]){
    ctx.font='bold '+size+'px Georgia, serif';
    ctx.fillStyle='#241e18';ctx.fillText(line,193,h+2,337);
    ctx.fillStyle='#f7dc9e';ctx.fillText(line,192,h,337);
  }
  for(const h of [84,181])ctx.fillRect(86,h,212,2);
  const texture=new T.CanvasTexture(canvas);
  texture.anisotropy=4;texture.colorSpace=T.SRGBColorSpace;
  // Project onto the plaza's actual grade. It stays flush on the downhill edge.
  const geo=new T.PlaneGeometry(.91,.607,2,2),pos=geo.attributes.position;
  geo.rotateX(-pi/2);
  for(let i=0;i<pos.count;i++)pos.setY(i,floor(pos.getX(i),pos.getZ(i))+.069);
  geo.computeVertexNormals();
  const mat=new T.MeshLambertMaterial({map:texture});
  const plate=new T.Mesh(geo,mat);
  plate.name='Ludwig • Campus Canine';plate.rotation.y=yaw;plate.position.set(x,0,z);
  group.add(plate);
  geo.addEventListener('dispose',()=>{mat.dispose();texture.dispose()});
}

function ludwigsFountain(root,ground,origin,store,preview=false){
  const X=-145.5,Z=276.7,Y=ground(X,Z),group=new T.Group(),kit=miniature();
  group.name="Ludwig's Fountain";group.position.set(X,Y,Z);root.add(group);
  // The broad stone coping is a real low seat. The water stays lower than
  // the rim. Use a small number of colliders, independent of render detail.
  ludwigPlaque(group,ground,X,Y,Z);
  if(!preview)registerCampusArt(group,'berkeley-ludwig',[[X+.83,Z+4.86,1.3]]);
  const sectors=72;
  for(let i=0;i<sectors;i++){
    const a=i*tau/sectors,x=Math.sin(a),z=Math.cos(a);
    function slab(r,w,y,h,col,gap=0){
      kit.box(col,x*r,y,z*r,(r+w*.5)*2*Math.tan(pi/sectors)-gap,h,w,0,a);
    }
    slab(3.83,.369,.069,.65,granite);
    slab(3.83,.436,.317,.105,shadow);
    slab(3.83,.556,.416,.145,i%4===0?light:'#d6c8b7',.009);
    slab(4.23,.302,.08,.067,i%2?'#957a66':'#aa8a6d');
    if(store&&i%3===0){
      const b=a+tau/sectors;
      store.add(box(origin.x+X+Math.sin(b)*3.83,origin.z+Z+Math.cos(b)*3.83,
        .536,.279,b,origin.y+Y-.23,origin.y+Y+.489,'thing'));
    }
  }
  if(store)store.add(round(origin.x+X,origin.z+Z,3.6,origin.y+Y-.15,origin.y+Y+.252,'thing'));
  // Keep water and spray in the original batches.
  const surface=new T.CircleGeometry(3.695,72);
  surface.rotateX(-pi/2);
  const pool=new T.MeshLambertMaterial({color:'#479dbe'}),clock={value:0};
  pool.onBeforeCompile=shader=>{
    shader.uniforms.mistTime=clock;
    shader.vertexShader='varying vec2 poolXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npoolXZ=position.xz;');
    shader.fragmentShader='varying vec2 poolXZ; uniform float mistTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float r=length(poolXZ);
      float wave=sin(17.0*r-6.0*mistTime+.52*sin(9.0*poolXZ.x+mistTime));
      float glint=sin(11.0*poolXZ.y-2.0*mistTime)*sin(6.0*poolXZ.x+3.0*mistTime);
      // Fold into an eighth of a turn. A single distance field covers all
      // eight satellite jets plus the taller central jet.
      vec2 q=abs(poolXZ);
      vec2 p=vec2(max(q.x,q.y),min(q.x,q.y));
      float splash=min(r*.64,min(length(p-vec2(1.13,0.)),length(q-vec2(.79903))));
      float swell=sin(31.*splash-8.*mistTime+.47*glint);
      float froth=1.-smoothstep(.07,.43,splash+.055*wave);
      float rim=smoothstep(3.19,3.61,r);
      float ring=(1.-smoothstep(.21,.75,splash))*smoothstep(.62,.99,swell);
      diffuseColor.rgb*=(.93+.09*wave+.19*glint)*(1.-.37*rim);
      diffuseColor.rgb+=vec3(.46,.65,.69)*smoothstep(1.21,1.98,wave+glint);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.96,1.),.71*froth+.19*ring);
    `);
  };
  const water=new T.Mesh(surface,pool);water.position.y=.252;
  water.onBeforeRender=()=>{clock.value=(performance.now()*.001)%1024};
  group.add(water);
  // Each nozzle emits a small core and a fan of droplets on ballistic
  // arcs, advanced in the vertex shader only when the fountain is visible.
  const drop=new T.IcosahedronGeometry(.043,0),flight=[];
  const jets=new T.InstancedMesh(drop,new T.MeshLambertMaterial({color:'#e0fbff'}),9*15);
  const frame=new T.Matrix4();
  for(let i=0;i<9;i++){
    const a=i*pi/4,x=i?1.13*Math.sin(a):0,z=i?1.13*Math.cos(a):0,h=i?.8:1.54;
    kit.rod('#a2d9e3',[x,.253,z],[x,.26+h*.76,z],i?.068:.119,true);
    // Shader rings at the base replace static white toruses. A narrow
    // sunlit edge keeps the central plume bright from across the square.
    kit.rod('#edffff',[x-.04,.26,z+.022],[x-.017,.26+h*.72,z+.028],i?.028:.049,true);
    for(let j=0;j<15;j++){
      const t=j*2.4+a,r=(.14+(j%6)*.046)*(i?1:1.48);
      jets.setMatrixAt(i*15+j,frame.makeTranslation(x,.263,z));
      flight.push(r*Math.cos(t),h*(.706+j%5*.062),r*Math.sin(t),(j*.38197+i*.137)%1);
    }
  }
  kit.mesh(group);
  drop.setAttribute('flight',new T.InstancedBufferAttribute(new Float32Array(flight),4));
  jets.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),2.1);
  group.add(jets);
  jets.material.onBeforeCompile=shader=>{
    shader.uniforms.mistTime=clock;
    shader.vertexShader='attribute vec4 flight; uniform float mistTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float t=fract(mistTime*sqrt(1.22625/flight.y)+flight.w);
      // Offset from the core and stretch vertically with fall speed.
      transformed.y*=.8+abs(t-.5)*2.9;
      transformed.xz+=flight.xz*t;
      transformed.y+=flight.y*4.0*t*(1.0-t);
    `);
  };
}

export function sproulFigure(parent,id){
  if(id==='berkeley-sather-reliefs'){
    // Show one relief at full size, even on a narrow phone.
    const kit=miniature(true);
    satherPanel(kit,0,0,0,1.32*.302,1,1,true);
    kit.mesh(parent);
    return;
  }
  ludwigsFountain(parent,()=>0,null,null,true);
  parent.children[0].position.set(0,0,0);
}

export function sproulLandmarks(root,ground,origin,store){
  satherGate(root,ground,origin,store);
  bancroftEntrance(root,ground,origin,store);
  goldenBear(root,ground,origin,store);
  ludwigsFountain(root,ground,origin,store);
}
