import {channingReception} from './channingReception.js';
import * as T from 'three';
import {box,createStore,createSolids} from '../climb/solids.js';
import {miniature} from './miniatures.js';

// Illustrative layouts, not surveyed interiors. The host owns the doorway,
// floor height and camera. Local +x faces out, +z runs along the facade.
export function inferredRoom(origin,floor,site,yaw,name,{depth,width,ceiling,kind,level,tenant}){
  // interiorPilot shortens long names to 27 characters plus an ellipsis.
  // Channing street frontage only, excluding tenants and rear entrances.
  const rssb='Residential & Student Services Building';
  if(!tenant && !level && (name===rssb || name===rssb.slice(0,27)+'…') &&
      Math.sin(yaw)>.92 && depth>=5 && width>=5 && ceiling>=3){
    return channingReception(origin,floor,site,yaw,depth,width,ceiling);
  }
  const group=new T.Group(),store=createStore(),kit=miniature();
  const {box:slab,rod,bead}=kit,[x,z]=site(0),y=origin.y+floor;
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
    for(const sign of [-1,1])slab('#fffdf1',u,ceiling-.035,sign*half*.47,1.35,.065,.37);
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
      slab('#a1c8cf',u,(top+bottom)/2,s*(half-.07),w-.14,top-bottom-.14,.035);
      slab(cream,u,(top+bottom)/2,s*(half-.1),.05,top-bottom,.04);
    }
  }
  slab(accent,-.75,.005,0,1.42,.01,1.98);
  // EXIT in solid strokes, readable from inside with no texture or font load.
  const scale=Math.min(1,(ceiling-head-.02)/.42),signY=head+.01+.21*scale;
  slab('#096344',-.065,signY,0,.13,.42*scale,1.18*scale);
  const stroke=(v,h,w,d,r=0)=>slab('#fffdf3',-.14,signY+h*scale,v*scale,.025,d*scale,w*scale,r);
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
  if(hallway){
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
  mesh.material.emissive.setHex(0xffffff);
  mesh.material.emissiveIntensity=.09;
  return {group,store,floor,till,solids:createSolids([store]),dispose(){
    group.removeFromParent();
    mesh.geometry.dispose();mesh.material.dispose();
  }};
}
