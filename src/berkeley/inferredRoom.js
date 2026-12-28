import {creekReception} from './creeksideEast.js';
import {foyerMaterials} from './foyerMaterials.js';
import {northGatePress} from './northGatePress.js';
import {handmade} from './handmade.js';
import {wallDetail} from './wallDetail.js';
import {channingReception} from './channingReception.js';
import * as T from 'three';
import {box,createStore,createSolids} from '../climb/solids.js';
import {miniature} from './miniatures.js';

// Illustrative layouts, not surveyed interiors. The host owns the doorway,
// floor height and camera. Local +x faces out, +z runs along the facade.
export function inferredRoom(origin,floor,site,yaw,name,optionsOrSignal,options=optionsOrSignal){
  // The street pilot passes an AbortSignal before the room dimensions.
  const {depth,width,ceiling,kind,level,tenant}=options;
  if(!tenant&&!level&&name==='Creekside Center'&&Math.abs(yaw)<.01&&depth>=5&&width>=5&&
     Math.hypot(site(0)[0]+291.41,site(0)[1]-189.3)<.1)
    return creekReception(origin,floor,site,yaw,depth,width,ceiling);
  // interiorPilot shortens long names to 27 characters plus an ellipsis.
  // Channing street frontage only, excluding tenants and rear entrances.
  const rssb='Residential & Student Services Building';
  if(!tenant && !level && (name===rssb || name===rssb.slice(0,27)+'…') &&
      Math.sin(yaw)>.92 && depth>=5 && width>=5 && ceiling>=3){
    return channingReception(origin,floor,site,yaw,depth,width,ceiling);
  }
  const group=new T.Group(),store=createStore(),kit=miniature();
  const marks=foyerMaterials(kit,name);
  const {box:slab,rod,bead,panel=slab,globe=bead,sign:exitFace=slab,inset=slab}=marks,[x,z]=site(0),y=origin.y+floor;
  group.name=name+' · Inferred interior';
  group.position.set(origin.x+x,y,origin.z+z);
  group.rotation.y=yaw;
  function solid(u,v,w,d,top=Infinity,lo=-Infinity){
    const [a,b]=site(u,v);
    store.add(box(origin.x+a,origin.z+b,w/2,d/2,yaw,y+lo,y+top,'smooth'));
  }
  const half=width/2,back=-depth,mid=back/2;
  const use=String(kind).toLowerCase();
  const library=/library|bookstore|books/.test(use);
  const school=!library&&/school|college|university|academic|education|classroom/.test(use);
  const food=/cafe|café|coffee|restaurant|bakery|dining|food|pub/.test(use);
  const shop=!food&&!library&&/shop|market|retail|store|pharmacy/.test(use);
  const office=/office|bank|hotel|clinic|hospital|business|civic/.test(use);
  const cream='#fff3da',oak='#bf8858',dark='#50382e',iron='#30404a',gold='#efb957';
  const hallway=use==='hallway';
  const accent=hallway?'#295658':library?'#733d46':school?'#21594e':shop?'#305b72':food?'#a64c34':office?'#274263':'#456760';

  slab(library||food?'#c69769':'#cec5b5',mid,-.09,0,depth,.18,width);
  slab(cream,mid,ceiling+.09,0,depth,.18,width);
  solid(mid,0,depth,width,ceiling+.18,ceiling);
  slab(accent,back-.1,ceiling/2,0,.2,ceiling,width);
  solid(back-.1,0,.2,width);
  // V&A clearance. The host owns the moving leaves and threshold blocker.
  const opening=2.4,head=2.76,wing=(width-opening)/2;
  for(const side of [-1,1]){
    const v=side*(opening+wing)/2;
    slab(cream,.1,ceiling/2,v,.2,ceiling,wing);
    solid(.1,v,.2,wing,ceiling,0);
    slab(dark,-.04,head/2,side*(opening/2+.05),.08,head,.1);
  }
  slab(cream,.1,(head+ceiling)/2,0,.2,ceiling-head,opening);
  solid(.1,0,.2,opening,ceiling,head);
  const lights=Math.ceil(depth/3.5);
  for(let i=0;i<lights;i++){
    const u=-(i+.5)*depth/lights;
    for(const sign of [-1,1])panel('#fffdf1',u,ceiling-.035,sign*half*.47,1.35,.065,.37);
  }
  for(const s of [-1,1]){
    const v=s*(half+.1);
    slab('#ebddc9',mid,ceiling/2,v,depth,ceiling,.2);
    solid(mid,v,depth,.2);
    slab(dark,mid,.09,s*(half-.02),depth,.18,.04);
    // Clerestories above merchandise, taller panes above the seats.
    const bottom=library||shop?2.12:.94,top=ceiling-.32;
    const bays=Math.floor(depth/2.3);
    for(let i=0;i<bays;i++){
      const u=-(i+.5)*depth/bays,w=depth/bays-.45;
      slab(oak,u,(top+bottom)/2,s*(half-.03),w,top-bottom,.06);
      inset('#a1c8cf',u,(top+bottom)/2,s*(half-.07),w-.14,top-bottom-.14,.035);
      slab(cream,u,(top+bottom)/2,s*(half-.1),.05,top-bottom,.04);
    }
  }
  slab(accent,-.75,.005,0,1.42,.01,1.98);
  // EXIT in solid strokes, readable from inside with no texture or font load.
  const scale=Math.min(1,(ceiling-head-.02)/.42),signY=head+.01+.21*scale;
  exitFace('#096344',-.065,signY,0,.13,.42*scale,1.18*scale);
  const stroke=(v,h,w,d,r=0)=>exitFace('#fffdf3',-.14,signY+h*scale,v*scale,.025,d*scale,w*scale,r);
  stroke(-.45,0,.04,.26);
  for(const h of [-.11,0,.11])stroke(-.38,h,.17,.04);
  for(const r of [-.59,.59])stroke(-.115,0,.046,.295,r);
  stroke(.115,0,.045,.26);
  stroke(.366,0,.045,.26);
  stroke(.366,.11,.22,.04);

  function bench(u,v,len,s){
    slab(dark,u,.19,v,len,.38,.65);
    slab(accent,u,.436,v,len,.112,.68);
    slab(accent,u,.68,v+s*.275,len,.41,.13);
    solid(u,v,len,.68,.492);
    solid(u,v+s*.275,len,.13,.885);
  }
  function desk(u,v,w,d){
    slab(oak,u,.705,v,w,.07,d);
    for(const s of [-1,1])slab(iron,u,.335,v+s*(d/2-.08),w-.1,.67,.06);
    solid(u,v,w,d,.74);
  }
  function chair(u,v){
    slab(iron,u,.21,v,.36,.42,.4);
    slab(accent,u,.446,v,.43,.052,.44);
    slab(accent,u+.19,.66,v,.05,.43,.44);
    solid(u,v,.43,.44,.472);
    solid(u+.19,v,.05,.44,.875);
  }
  function rack(u,s,index){
    const v=s*(half-.34),tones=[accent,gold,'#a65036','#4e8171',cream];
    slab(dark,u,1,s*(half-.14),1.7,2,.07);
    for(const i of [-1,1])slab(oak,u+i*.82,1,v,.06,2,.44);
    for(let i=0;i<=4;i++){
      const h=.14+i*.454;
      slab(oak,u,h,v,1.64,.052,.44);
      if(i===4)break;
      const n=library?10:5;
      for(let j=0;j<n;j++){
        const a=u+1.53*((j+.5)/n-.5),size=.23+.043*((i+j+index)%4);
        slab(tones[(2*i+3*j+index)%5],a,h+.026+size/2,v,1.53/n-.016,size,.29);
        if(!library)slab(cream,a,h+.15,v-s*.15,.19,.078,.014);
      }
    }
    solid(u,v,1.7,.48,2);
  }
  let till;
  function counter(u,v,len){
    till=site(u,v);
    slab(accent,u,.475,v,.78,.95,len-.1);
    slab(oak,u,.997,v,.88,.094,len);
    slab(gold,u+.398,.82,v,.024,.036,len-.12);
    slab(iron,u,1.154,v,.15,.22,.09);
    slab(iron,u,1.36,v,.08,.32,.51);
    slab('#91bfd0',u+.044,1.36,v,.014,.264,.46);
    solid(u,v,.88,len,1.044);
    solid(u,v,.15,.51,1.52,1.044);
  }
  function plant(u,v){
    rod('#b36142',[u,0,v],[u,.48,v],.25);
    for(const s of [-1,0,1]){
      rod('#395137',[u,.46,v],[u+s*.18,.95,v+s*.12],.025);
      bead(s?'#52805a':'#396a4c',u+s*.18,s?.93:1.18,v+s*.12,.21,.36,.19);
    }
    solid(u,v,.53,.53,.48);
  }

  // Keep the 2.4 m centre aisle clear up to the counter or back wall.
  let seats;
  // Bind the surveyed south court only, never the other three doors.
  if(!tenant&&!level&&name==='North Gate Hall'&&Math.hypot(x+164.6,z+321.2)<.35&&depth>=5.25&&width>=5){
    seats=northGatePress({slab,panel,half,depth,ceiling,thing(u,v,w,d,h,wall=false){
      const [a,b]=site(u,v);
      store.add(box(origin.x+a,origin.z+b,w/2,d/2,yaw,y,y+h,wall?'wall':'thing',{noGrip:wall}));
    }});
    group.userData.estimate={id:'cal-north-gate-south/press',revision:1,confidence:1,trainingEligible:false};
  }else if(!tenant&&!level&&depth>=5.25&&width>=5&&(
      (name==='Alumni House'&&Math.hypot(x+311,z-268.3)<.25)||
      (name==='Blum Hall'&&Math.hypot(x+69,z+331.7)<.25))){
    const alumni=name==='Alumni House';
    const id=alumni?'cal-alumni-south/welcome':'cal-blum-east/arrival';
    group.userData.estimate={id,revision:1,confidence:1,trainingEligible:false};
    const prop=(u,v,w,d,h)=>{
      const [a,b]=site(u,v);
      store.add(box(origin.x+a,origin.z+b,w/2,d/2,yaw,y,y+h,'thing',{noGrip:false}));
    };
    seats=[];
    if(alumni){
      // South portico palette. Keep the middle clear to the check-in point.
      const bronze='#4e4235',brick='#a5553f',linen='#e4d5b7';
      for(let row=0;row<Math.floor((ceiling-.12)/.15);row++){
        for(let i=-4;i<=4;i++){
          const v=(i+(row%2)*.5)*.44;
          slab((i+row)%3?brick:'#964936',back+.025,.09+row*.15,v,.05,.138,.427);
        }
      }
      const deskX=back+.92;
      slab(bronze,deskX,.47,0,.64,.94,2.38);
      slab(linen,deskX,.99,0,.74,.1,2.48);
      for(let i=-10;i<=10;i++)slab(oak,deskX+.33,.49,i*.108,.035,.79,.064);
      prop(deskX,0,.74,2.48,1.04);
      const v=half-.49;
      slab(bronze,-2.29,.2,v,1.61,.4,.53);
      slab('#577968',-2.29,.44,v,1.72,.1,.59);
      prop(-2.29,v,1.72,.59,.49);
      seats.push({x:-2.29,y:0,z:v,yaw:Math.PI,width:1.72,height:.49});
      for(const s of [-1,1])rod(linen,[-1.7,0,s*(half-.18)],[-1.7,ceiling,s*(half-.18)],.11);
    }else{
      // East arrival only. Keep the internal stair out of the exterior mesh.
      const ash='#c78755',silver='#a2a6a3';
      for(let i=0;i<Math.floor(depth/.32);i++){
        slab(i%3?ash:'#bc7e4c',-.16-i*.32,.006,0,.315,.012,width-.12);
      }
      for(let u=-1.5;u>back+.6;u-=1.68){
        slab(silver,u,ceiling/2,half-.14,.08,ceiling,.1);
        for(let i=0;i<14;i++)slab(ash,u,.37+i*.16,half-.2,.43,.035,.12);
      }
      const v=1.65;
      slab(silver,back+.56,.035,v,.52,.07,.74);
      slab(iron,back+.56,.97,v,.055,1.87,.065);
      slab(cream,back+.59,1.46,v,.07,1.14,.72);
      for(let i=-2;i<=2;i++)slab(i%2?gold:iron,back+.635,1.46+i*.18,v,.025,.14,.42+i*.068);
      prop(back+.56,v,.52,.74,2.03);
    }
  }else if(!tenant&&!level&&name==='Anthony Hall'&&Math.hypot(x+30.8,z-161.8)<.25&&width>=5&&depth>=5.25){
    // South community foyer. Leave the current occupant and meeting space unspecified.
    group.userData.estimate={id:'cal-pelican-south/foyer',revision:1,confidence:1,trainingEligible:false};
    const clay='#a24e3a',pearl='#efdfbc',pine='#5f372a';
    seats=[];
    for(const side of [-1,1]){
      const u=back*.54,v=side*(half-.51),len=Math.min(3.4,depth-3.2);
      slab(clay,mid,.44,side*(half-.06),depth,.87,.1);
      slab(pine,mid,.89,side*(half-.1),depth,.08,.17);
      for(let i=0;i<5;i++)slab(i%2?oak:pine,u,.44,v+(i-2)*.11,len,.08,.1);
      for(const end of [-1,1])slab(iron,u+end*(len/2-.16),.2,v,.1,.4,.51);
      const [a,b]=site(u,v);
      store.add(box(origin.x+a,origin.z+b,len/2,.27,yaw,y,y+.48,'thing',{noGrip:false}));
      seats.push({x:u,y:0,z:v,yaw:side>0?Math.PI:0,width:len,height:.48});
      for(let i=0;i<3;i++){
        const at=-(i+.5)*depth/3;
        slab(pine,at,ceiling-.1,side*half/2,.12,.2,half);
        panel(pearl,at,ceiling-.22,side*.86,.44,.055,.44);
      }
    }
    slab(clay,back+.02,1.42,0,.04,1.42,2.94);
    for(let i=-2;i<=2;i++){
      slab(pearl,back+.05,1.5,i*.54,.02,.76,.44);
      slab(i%2?iron:gold,back+.07,1.62,i*.54,.02,.28,.36);
      for(let k=0;k<3;k++)slab(pine,back+.07,1.39-.07*k,i*.54,.02,.02,.31);
    }
  }else if(!tenant&&!level&&name==='South Hall'&&Math.hypot(x+53.8,z-77.55)<.18&&width>=8&&depth>=8){
    // campusFronts east arch. The photographed flight has no level tie.
    group.userData.estimate={id:'cal-south-east/vestibule',revision:1,confidence:1,trainingEligible:false};
    const walnut='#60351f',honey='#b87543',parchment='#ffe9c0';
    seats=[];
    for(const s of [-1,1]){
      const edge=s*(half-.16),v=s*(half-.61);
      slab(walnut,mid,.43,edge,depth,.86,.12);
      slab(honey,mid,.86,edge,.99*depth,.07,.2);
      for(let u=-.48;u>back+.32;u-=.66){
        slab(honey,u,.43,edge-s*.07,.55,.6,.04);
        slab(walnut,u,.43,edge-s*.096,.47,.51,.025);
      }
      const u=mid+.4;
      slab(walnut,u,.47,v,2.42,.1,.58);
      slab(honey,u,.75,v+s*.26,2.42,.5,.08);
      for(const t of [-1,1]){
        slab(walnut,u+t*1.09,.21,v,.15,.42,.48);
        slab(walnut,u+t*1.09,.79,v+s*.23,.14,.58,.14);
        bead(honey,u+t*1.09,1.1,v+s*.23,.1,.1,.1);
      }
      const [a,c]=site(u,v);
      store.add(box(origin.x+a,origin.z+c,1.21,.29,yaw,y,y+.52,'thing',{noGrip:false}));
      solid(u,v+s*.26,2.42,.08,1,.52);
      seats.push({x:u,y:0,z:v,yaw:s>0?Math.PI:0,width:2.42,height:.52});
      for(let i=1;i<=3;i++){
        const at=back*i/4;
        rod(walnut,[at,ceiling,s*1.5],[at,ceiling-.36,s*1.5],.025);
        globe(parchment,at,ceiling-.48,s*1.5,.17,.18,.17);
      }
    }
    for(let i=-2;i<=2;i++){
      slab(walnut,back+.065,1.46,i*.84,.13,1.68,.78);
      slab(parchment,back+.14,1.46,i*.84,.025,1.53,.64);
      for(let j=0;j<5;j++)slab(j?walnut:gold,back+.16,1.92-j*.18,i*.84,.02,j?.025:.12,.42);
    }
  }else if(hallway){
    // A level marker faces the arrival. Use the existing mesh so the
    // arrival corridor adds no textures, extra draw calls or travel links.
    slab(iron,back+.045,1.83,0,.09,2.08,1.44);
    const bar=(v,h,w,d)=>slab(gold,back+.105,1.83+h,v,.05,d,w);
    bar(-.36,0,.15,1.52);
    bar(0,0,.82,.15);
    if(level===3){
      bar(0,.69,.82,.15);
      bar(0,-.69,.82,.15);
    }else bar(.36,.35,.15,.84);
    for(const s of [-1,1]){
      slab('#9f8972',mid,.004,s*1.35,depth,.008,.085);
      slab(oak,mid,.86,s*(half-.09),depth,.11,.17);
      plant(back+.76,s*(half-.58));
      for(let u=-3.45;u>back+2.15;u-=4.25)bench(u,s*(half-.49),2.15,s);
    }
  }else if(school){
    const span=Math.min(5,width-.9);
    slab(oak,back+.055,1.67,0,.11,1.62,span);
    slab('#173d39',back+.12,1.67,0,.025,1.49,span-.14);
    slab(cream,back+.18,.9,0,.22,.05,span-.1);
    for(let u=-2.12;u>back+1.46;u-=1.85){
      for(const s of [-1,1])for(let v=1.75;v<half-.55;v+=1.48){
        desk(u,s*v,.64,1.08);
        chair(u+.64,s*v);
        slab(cream,u,.755,s*v,.28,.03,.21);
      }
    }
  }else if(library||shop){
    const count=Math.floor((depth-1.1)/1.92);
    for(const s of [-1,1])for(let i=0;i<count;i++)rack(-1.32-i*1.92,s,i);
    if(shop)counter(back+1.15,0,Math.min(3,width-2.8));
    else if(width>=7){
      for(let u=-2.55;u>back+1.3;u-=2.3){
        desk(u,-1.96,.86,1.48);
        chair(u+.74,-1.96);
        slab(cream,u,.76,-1.96,.3,.04,.44);
      }
    }else bench(back+1,Math.max(1.55,half-1.1),1.65,1);
  }else if(food){
    counter(back+1.22,0,Math.min(4,width-1.4));
    for(const s of [-1,1])for(let u=-1.52;u>back+2.55;u-=2.2){
      bench(u,s*(half-.48),1.66,s);
      const d=Math.min(.6,half-2.07),v=s*(half-.87-d/2);
      desk(u,v,.96,d);
      rod(cream,[u,.74,v],[u,.86,v],.078);
    }
  }else{
    if(office)counter(back+1.28,0,Math.min(4,width-1.8));
    else{
      slab(oak,back+.055,1.68,0,.11,1.4,2.48);
      slab(cream,back+.12,1.68,0,.03,1.25,2.32);
      for(const i of [-1,0,1])slab(i?accent:gold,back+.15,1.68,i*.7,.035,i?.84:1.08,.54);
    }
    for(const s of [-1,1]){
      plant(-.72,s*(half-.57));
      for(let u=-2.43;u>back+(office?2.5:1.16);u-=2.48)bench(u,s*(half-.5),1.94,s);
    }
  }
  if(tenant&&!till)counter(back+1.15,0,1.7);
  const mesh=kit.mesh(group);
  if(['cal-north-gate-south/press','cal-alumni-south/welcome','cal-blum-east/arrival','cal-pelican-south/foyer','cal-south-east/vestibule'].includes(group.userData.estimate?.id)){
    Object.assign(group.userData,handmade);
    marks.bind(mesh,group.userData.estimate);
    const {position:p,normal:n}=mesh.geometry.attributes;
    const uv=new Float32Array(p.count*2);
    for(let i=0;i<p.count;i++){
      const x=Math.abs(n.getX(i)),y=Math.abs(n.getY(i)),z=Math.abs(n.getZ(i));
      uv[i*2]=x>Math.max(y,z)?p.getZ(i):p.getX(i);
      uv[i*2+1]=y>=Math.max(x,z)?p.getZ(i):p.getY(i);
    }
    mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    mesh.material.map=wallDetail();
    mesh.material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
        'diffuseColor.rgb *= 0.79+0.42*texture2D(map,vMapUv).r;');
    };
  }
  mesh.material.emissive.setHex(0xffffff);
  mesh.material.emissiveIntensity=.09;
  return {group,store,floor,till,seats,solids:createSolids([store]),dispose(){
    group.removeFromParent();
    mesh.geometry.dispose();mesh.material.dispose();
  }};
}
