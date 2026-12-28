import {creekReception} from './creeksideEast.js';
import {foyerMaterials} from './foyerMaterials.js';
import {northGatePress} from './northGatePress.js';
import {handmade} from './handmade.js';
import {wallDetail} from './wallDetail.js';
import {channingReception} from './channingReception.js';
import * as T from 'three';
import {roomFinish} from './roomFinish.js';
import {box,createStore,createSolids} from '../climb/solids.js';
import {miniature} from './miniatures.js';
import {glazing} from './glazing.js';

// The bounds are local to a single entrance. A fixed uniform layout lets
// different streets share the same shader, including the shadow variant.
export function streetWindows(group,openings,key){
  const bays=Array.from({length:12},()=>new T.Vector4(0,-1,0,0));
  group.userData.entrance=key;
  // Fitted shop displays project farther out than residential sashes.
  // Cut through the opaque backing and leave the sill and lintel intact.
  const storefront=openings.some(p=>p.framed);
  const reach=storefront ? .66 : openings.some(p=>p.display)?1.08:openings.some(p=>p.bay)?.84:.46;
  const planes=new Float32Array(bays.length),depths=new Float32Array(bays.length);
  const windows=glazing(group,`
    if(p.y>0.0 && p.y<5.1 && p.x<1.1 && p.x> -14.5)
    for(int i=0;i<12;i++){
      vec4 b=glazingBays[i];
      if(b.y<0.0)break;
      float axis=glazingPlanes[i];
      float along=axis==0.0?p.z:p.x;
      float normal=axis==0.0?p.x:sign(axis)*(p.z-axis);
      if(normal>-.24 && normal<glazingDepths[i] &&
         abs(along-b.x)<b.y && p.y>b.z && p.y<b.w){
        discard;
      }
    }`,undefined,bays,planes,depths);
  const iron='#343649';
  openings.forEach(({id,v,lo,hi,width,pair,rail,side,plane},i)=>{
    const half=width/2,cy=(lo+hi)/2,h=hi-lo;
    const wood=openings[i].lit?'#61435a':'#433a55';
    bays[i].set(v,half,lo,hi);
    const face=openings[i].face;
    // Stop just past the opaque insert. Original rails and decorative
    // ironwork in front of the pane survive the wall cut.
    depths[i]=side?.46:face!=null?face+.005:reach;
    if(side){
      planes[i]=plane;
      const z=plane+side*.155;
      windows.limit([v-half,lo,plane-.46],[v+half,hi,plane+.46]);
      windows.pane('bay-'+id,v,lo,hi,z,width);
      const block=windows.frame.box;
      for(const s of [-1,1]){
        block(iron,v+s*half,cy,z,.065,h+.07,.085);
        block(iron,v,cy+s*h/2,z,width+.07,.065,.085);
      }
      if(pair)block(iron,v,cy,z,.055,h,.085);
      if(rail!=null)block(iron,v,rail,z,width,.055,.085);
      return;
    }
    windows.limit([-.24,lo,v-half],[depths[i],hi,v+half]);
    if(face!=null){
      windows.pane('bay-'+id,face,lo,hi,v,width,true);
      return;
    }
    const block=windows.frame.box;
    if(openings[i].framed){
      // The jambs, rails and posts already belong to the exterior.
      windows.pane('bay-'+id,.63,lo,hi,v,width,true);
      return;
    }
    windows.pane('bay-'+id,.155,lo,hi,v,width,true);
    for(const sign of [-1,1]){
      block(wood,.105,cy,v+sign*half,.26,h+.07,.074);
      block(wood,.105,cy+sign*h/2,v,.26,.074,width+.07);
    }
    block(iron,.085,lo-.045,v,.35,.065,width+.15);
    if(pair)block(wood,.15,cy,v,.09,h,.065);
    if(rail!=null)block(wood,.15,rail,v,.095,.064,width);
  });
  const {glass,trim}=windows.install();
  Object.assign(glass.userData.glazing,{evidence:openings.some(p=>p.face!=null)?
    'Estimated from registered facade panes':'Procedural street frontage',estimated:true,training:false});
  // Keep one neutral transmission while approaching the real room.
  glass.material.dispose();
  glass.material=new T.MeshBasicMaterial({color:0xa6d4e3,transparent:true,
    opacity:.115,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
  windows.street=true;
  windows.dispose=()=>{
    for(const m of [glass,trim]){m.geometry.dispose();m.material.dispose()}
  };
  return windows;
}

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
  // Generated shop bays belong to their street tile. Run the same layout
  // for both passes. The tile owns structural boxes, the visitor owns
  // only small props and the collision store. Never emit a box twice.
  const bake=options.bakeShop;
  const group=bake?null:new T.Group(),store=bake?null:createStore(),kit=bake?null:miniature();
  const marks=options.fixedShop?{
    box(color,u,h,v,w,t,d,rx=0,ry=0,rz=0){
      if(!rx&&!ry&&!rz&&Math.max(w,t,d)>=.54)bake?.(color,u,h,v,w,t,d);
      else if(!bake)kit.box(color,u,h,v,w,t,d,rx,ry,rz);
    },
    rod:kit?.rod??(()=>{}),bead:kit?.bead??(()=>{})
  }:foyerMaterials(kit,name);
  const {box:slab,rod,bead,panel=slab,globe=bead,sign:exitFace=slab,inset=slab}=marks,[x,z]=site(0),y=origin.y+floor;
  if(group){
    group.name=name+' · Inferred interior';
    group.position.set(origin.x+x,y,origin.z+z);
    group.rotation.y=yaw;
  }
  function solid(u,v,w,d,top=Infinity,lo=-Infinity){
    if(bake)return;
    const [a,b]=site(u,v);
    store.add(box(origin.x+a,origin.z+b,w/2,d/2,yaw,y+lo,y+top,'smooth'));
  }
  const half=width/2,back=-depth,mid=back/2;
  const use=String(kind).toLowerCase();
  const {theme,compact,seed=0}=options;
  const furniture=[];
  // Floor plan axes are across the entrance and inward from the street.
  const mark=(u,v,w,d)=>!bake&&furniture.push([v,-u,d,w]);
  const stock=theme?.stock||use;
  const home=use==='house',residential=home||use==='residential';
  const library=/library|bookstore|books/.test(use);
  const school=!library&&/school|college|university|academic|education|classroom/.test(use);
  const food=/cafe|café|coffee|restaurant|bakery|dining|food|pub|noodles|icecream|^tea$|^bar$/.test(use);
  const shop=!food&&!library&&(tenant||/shop|market|retail|store|pharmacy/.test(use));
  const office=/office|bank|hotel|clinic|hospital|business|civic/.test(use);
  const cream='#fff3da',oak='#bf8858',dark='#50382e',iron='#30404a',gold='#efb957';
  const hallway=use==='hallway';
  const accent=theme?.tint||(residential?['#456760','#864e42','#4b5e72','#816443'][(seed>>>8)&3]:hallway?'#295658':library?'#733d46':school?'#21594e':shop?'#305b72':food?'#a64c34':office?'#274263':'#456760');

  const local=options.ordinary&&options.fabric;
  const tileFloor=local==='plaza'||local==='terracotta';
  const flooring=tileFloor&&(food||residential)?'#c79779':
    local==='compact'&&residential?'#d1b78e':local==='stone'&&residential?'#c9bca8':
    local==='canal'&&(residential||library)?'#9d7859':
    library||food||residential||stock==='fashion'?'#c69769':
    stock==='devices'||stock==='salon'?'#b4c4c4':'#cec5b5';
  slab(flooring,mid,-.09,0,depth,.18,width);
  slab(cream,mid,ceiling+.09,0,depth,.18,width);
  solid(mid,0,depth,width,ceiling+.18,ceiling);
  // Fit dimensions are the available envelope, not an allowance to
  // extend return walls past the footprint and cover the outdoor finish.
  slab(accent,options.ordinary?back+.055:back-.1,ceiling/2,0,options.ordinary?.09:.2,ceiling,width);
  solid(back-.1,0,.2,width);
  // V&A clearance. The host owns the moving leaves and threshold blocker.
  const opening=2.4,head=2.76,wing=(width-opening)/2;
  const press=!tenant&&!level&&name==='North Gate Hall'&&Math.hypot(x+164.6,z+321.2)<.35&&depth>=5.25&&width>=5;
  // Positive u faces the street. Keep the entire 20 cm lining behind
  // the facade, including the lintel and the strips around each window.
  // Keep collision on the original wall so the sidewalk and sill do not move.
  const lining=press||options.ordinary?-.11:.1;
  const contact=press?-.11:.1;
  // Pane heights are in district metres. Keep complete bays only, clear
  // of the moving leaves, jamb colliders, room corners and ceiling.
  const apertures=[];
  for(const p of options.streetPanes||[]){
    const {v,width}=p,lo=Math.max(.2,p.lo-floor),hi=Math.min(ceiling-.1,p.hi-floor);
    if(!Number.isFinite(v+width+lo+hi)||width<.45||hi-lo<.5||lo<.2||hi>ceiling-.08||
       (p.side?v+width/2>-.26||v-width/2< -depth+.22:Math.abs(v)-width/2<(p.face!=null?1.35:1.55)||Math.abs(v)+width/2>half-.1)||
       apertures.some(q=>q.side===p.side&&Math.abs(q.v-v)<(q.width+width)/2+.08))continue;
    apertures.push({...p,lo,hi,rail:p.rail==null?null:p.rail-floor});
    if(apertures.length===12)break;
  }
  apertures.sort((a,b)=>a.v-b.v);
  for(const side of [-1,1]){
    const v=side*(opening+wing)/2;
    const left=v-wing/2,right=v+wing/2;
    let start=left;
    for(const pane of apertures){
      if(options.shellGlass||pane.side||side*pane.v<0)continue;
      const edge=pane.v-pane.width/2;
      slab(cream,lining,ceiling/2,(start+edge)/2,.2,ceiling,edge-start);
      slab(cream,lining,pane.lo/2,pane.v,.2,pane.lo,pane.width);
      slab(cream,lining,(ceiling+pane.hi)/2,pane.v,.2,ceiling-pane.hi,pane.width);
      start=edge+pane.width;
    }
    // The perforated exterior already owns this face, including partial
    // panes crossing the room boundary. Retain the full contact surface.
    if(!options.shellGlass)slab(cream,lining,ceiling/2,(start+right)/2,.2,ceiling,right-start);
    // Glass stays solid. Only the doorway is walkable.
    solid(contact,v,.2,wing,ceiling,0);
    slab(dark,-.04,head/2,side*(opening/2+.05),.08,head,.1);
  }
  if(!options.shellGlass)slab(cream,lining,(head+ceiling)/2,0,.2,ceiling-head,opening);
  solid(contact,0,.2,opening,ceiling,head);
  const sideBay=options.ordinary&&!tenant&&!level&&!press?options.wing:null;
  const lights=Math.ceil(depth/3.5);
  for(let i=0;i<lights;i++){
    const u=-(i+.5)*depth/lights;
    for(const sign of [-1,1])panel('#fffdf1',u,ceiling-.035,sign*half*.47,1.35,.065,.37);
  }
  for(const s of [-1,1]){
    const v=s*(half+.1);
    if(sideBay?.side===s){
      const {near,far,span}=sideBay;
      const u=-(near+far)/2,len=far-near,center=s*(half+span/2);
      // Continuous floor through a 2.1 m passage. Split the wall and
      // contact volumes at the same jambs, including the high lintel.
      for(const [lo,hi] of [[0,-u-1.05],[-u+1.05,depth]]){
        slab('#ebddc9',-(lo+hi)/2,ceiling/2,v,hi-lo,ceiling,.2);
        solid(-(lo+hi)/2,v,hi-lo,.2);
      }
      slab(oak,u,(ceiling+2.5)/2,v,2.1,ceiling-2.5,.2);
      solid(u,v,2.1,.2,ceiling,2.5);
      slab(flooring,u,-.09,center,len,.18,span);
      slab(cream,u,ceiling+.09,center,len,.18,span);
      solid(u,center,len,span,ceiling+.18,ceiling);
      for(const edge of [-near+.1,-far-.1]){
        slab(cream,edge,ceiling/2,center,.2,ceiling,span);
        solid(edge,center,.2,span);
      }
      const end=s*(half+span+.1);
      slab(accent,u,ceiling/2,end,len+.4,ceiling,.2);
      solid(u,end,len+.4,.2);
      panel('#fff5dc',u,ceiling-.04,center,1.45,.07,.42);
      continue;
    }
    if(options.ordinary){
      // Build the reveals around real side panes, keeping the collision
      // surface continuous. The outer face stays behind the side facade.
      const wall=s*(half-.055);
      let start=-depth;
      for(const p of apertures){
        if(p.side!==s)continue;
        const edge=p.v-p.width/2;
        if(edge>start)slab('#ebddc9',(start+edge)/2,ceiling/2,wall,edge-start,ceiling,.09);
        slab('#ebddc9',p.v,p.lo/2,wall,p.width,p.lo,.09);
        slab('#ebddc9',p.v,(ceiling+p.hi)/2,wall,p.width,ceiling-p.hi,.09);
        start=edge+p.width;
      }
      if(start<0)slab('#ebddc9',start/2,ceiling/2,wall,-start,ceiling,.09);
    }else slab('#ebddc9',mid,ceiling/2,v,depth,ceiling,.2);
    solid(mid,v,depth,.2);
    slab(dark,mid,.09,s*(half-.02),depth,.18,.04);
    // A room boundary inside a building is not an exterior facade.
    if(options.ordinary||options.streetPanes||theme?.estimated||compact)continue;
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
    mark(u,v,len,.68);
    slab(dark,u,.19,v,len,.38,.65);
    slab(accent,u,.436,v,len,.112,.68);
    slab(accent,u,.68,v+s*.275,len,.41,.13);
    solid(u,v,len,.68,.492);
    solid(u,v+s*.275,len,.13,.885);
  }
  function desk(u,v,w,d){
    mark(u,v,w,d);
    slab(oak,u,.705,v,w,.07,d);
    for(const s of [-1,1])slab(iron,u,.335,v+s*(d/2-.08),w-.1,.67,.06);
    solid(u,v,w,d,.74);
  }
  function chair(u,v){
    mark(u,v,.43,.44);
    slab(iron,u,.21,v,.36,.42,.4);
    slab(accent,u,.446,v,.43,.052,.44);
    slab(accent,u+.19,.66,v,.05,.43,.44);
    solid(u,v,.43,.44,.472);
    solid(u+.19,v,.05,.44,.875);
  }
  function rack(u,s,index){
    mark(u,s*(half-.34),1.7,.48);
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
    mark(u,v,.88,len);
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
    mark(u,v,.53,.53);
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
  if(press){
    seats=northGatePress({slab,panel,half,depth,ceiling,thing(u,v,w,d,h,wall=false){
      const [a,b]=site(u,v);
      store.add(box(origin.x+a,origin.z+b,w/2,d/2,yaw,y,y+h,wall?'wall':'thing',{noGrip:wall}));
    }});
    group.userData.estimate={id:'cal-north-gate-south/press',revision:2,confidence:1,trainingEligible:false};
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
  }else if(sideBay){
    const {near,far,span,side}=sideBay;
    const u=-(near+far)/2,end=side*(half+span-.48);
    // The connecting aisle stays clear even when the entrance is narrow.
    if(half>=2.2)bench(u,-side*(half-.5),Math.min(2.6,depth-.8),-side);
    if(residential){
      bench(u,end,Math.min(3,far-near-.6),side);
      plant(-near-.48,side*(half+.62));
    }else{
      const count=Math.min(3,Math.floor((far-near)/1.85));
      for(let i=0;i<count;i++){
        const at=-near-(i+.5)*(far-near)/count;
        desk(at,end,1.38,.74);
        chair(at,end-side*.76+(span<3?side*.13:0));
        slab(cream,at,.76,end,.39,.036,.28);
      }
    }
    if(half>=2.5)plant(back+.52,-side*(half-.56));
    slab(oak,back+.08,1.62,0,.16,1.15,Math.min(width-1,2.8));
    for(let k=-1;k<=1;k++)slab(k?cream:accent,back+.17,1.61,k*.57,.03,.89,.48);
  }else if(compact){
    // The narrowest entrance keeps the entire centreline free. The
    // counter rests against the rear instead of spanning the threshold.
    if(tenant||office)counter(back+.64,0,Math.min(width-1,2.4));
    else if(width>=4.2)bench(back+1,half-.47,1.45,1);
    else{
      // Slim rear console, leaving the full doorway and turning area clear.
      desk(back+.42,0,.55,width-1.1);
      slab(accent,back+.43,.83,0,.31,.18,.44);
    }
    if(tenant||library){
      // Trade displays also fit behind a compact counter.
      const count=Math.max(3,Math.min(9,Math.floor((width-.55)/.42)));
      for(let row=0;row<2;row++){
        const h=1.62+row*.46;
        slab(oak,back+.12,h,0,.24,.052,count*.42);
        for(let i=0;i<count;i++){
          const v=(i-(count-1)/2)*.42;
          if(food)rod(i%2?cream:accent,[back+.13,h+.03,v],[back+.13,h+.26,v],.093);
          else if(library)for(let k=-1;k<=1;k++)
            slab([gold,accent,cream][(i+k+1)%3],back+.12,h+.18,v+k*.12,.21,.3,.1);
          else slab(i%2?cream:gold,back+.12,h+.16,v,.16,.26,.23);
        }
      }
    }else{
      const n=Math.max(2,Math.floor((width-.5)/.85));
      for(let i=0;i<n;i++){
        const v=(i-(n-1)/2)*(width-.48)/n;
        slab(dark,back+.055,1.98,v,.1,.77,.62);
        slab(i%2?cream:gold,back+.12,1.98,v,.045,.61,.5);
      }
    }
    if(depth>5&&half>=2)plant(back+1.84,-half+.42);
  }else if(home){
    // A generic shared living area. No claims about private rooms.
    const side=seed&1?1:-1;
    const living=depth>=8?2.3:Math.min(3.3,depth*.47);
    bench(-living,side*(half-.5),width>7?2.64:2.18,side);
    slab(accent,-living,.012,side*(half-1.13),width>7?3.05:2.65,.02,1.94);
    if(width>=6)desk(-living,side*(half-1.39),1.22,.58);
    plant(-1.16,-side*(half-.52));
    const dining=depth>=8&&width>=6;
    if(dining){
      // Half walls frame a clear central passage to the dining area.
      for(const k of [-1,1]){
        const v=k*(half+1.22)/2,len=half-1.22;
        slab(cream,-4.16,.78,v,.15,1.56,len);
        slab(oak,-4.16,1.6,v,.2,.08,len);
        mark(-4.16,v,.2,len);solid(-4.16,v,.2,len,1.64);
      }
      const u=back+1.92,v=-side*(half-1.33);
      desk(u,v,1.02,1.64);
      for(const k of [-1,1])chair(u+.81,v+k*.46);
    }
    desk(back+.48,side*(half-1.29),.6,2.12);
    slab(iron,back+.1,1.83,side*(half-1.29),.16,1.15,1.69);
    slab(cream,back+.2,1.83,side*(half-1.29),.042,.96,1.49);
  }else if(residential){
    // A common entrance lobby only. No guessed apartment doors or stairs.
    const side=seed&1?1:-1;
    const slots=Math.min(local==='compact'||local==='central'?7:width<7?5:6,Math.floor((width-1)/.51));
    for(let row=0;row<3;row++)for(let i=0;i<slots;i++){
      const v=(i-(slots-1)/2)*.51,h=1.06+.32*row;
      slab(iron,back+.073,h,v,.14,.3,.49);
      slab(gold,back+.15,h+.04,v,.025,.038,.31);
    }
    bench(-depth*.53,side*(half-.48),Math.min(3.1,depth*.44),side);
    plant(back+.68,-side*(half-.56));
    slab(accent,mid,.009,0,depth-.9,.015,1.62);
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
  }else if(options.ordinary&&!tenant&&(office||school)&&depth>=7.5&&width>=5.5){
    // A waiting area opens to a work room. Centre the second opening
    // slightly off axis on broad plans while retaining a straight path.
    const split=Math.min(depth-3.65,Math.max(3.45,depth*(width>depth ? .52 : .4)));
    const side=(seed&1)?1:-1,at=side*Math.min(.62,(half-2.75)*.4);
    for(const [l,r] of [[-half,at-1.15],[at+1.15,half]]){
      slab(cream,-split,ceiling/2,(l+r)/2,.16,ceiling,r-l);
      solid(-split,(l+r)/2,.16,r-l);
      slab(accent,-split+.09,1.45,(l+r)/2,.025,.56,r-l-.18);
    }
    slab(dark,-split,(ceiling+2.54)/2,at,.16,ceiling-2.54,2.3);
    solid(-split,at,.16,2.3,ceiling,2.54);
    bench(-split/2,side*(half-.47),Math.min(2.4,split-1.1),side);
    plant(-1.02,-side*(half-.53));
    const length=Math.min(3.3,width-2.4);
    desk(back+1.12,0,.95,length);
    for(const s of [-1,1])chair(back+1.95,s*length*.28);
    slab(iron,back+.06,1.6,0,.12,1.24,length);
    slab('#b1d4cc',back+.13,1.6,0,.02,1.1,length-.14);
  }else if(school&&!options.ordinary){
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
  }else if(shop&&['fashion','salon','shoes','jewelry','devices'].includes(stock)){
    const count=Math.max(1,Math.min(5,Math.floor((depth-1.65)/1.84)));
    for(const sign of [-1,1])for(let j=0;j<count;j++){
      const u=-1.43-j*1.84,v=sign*(half-.38);
      if(stock==='fashion'){
        for(const end of [-1,1])slab(iron,u+end*.76,.89,v,.055,1.78,.055);
        slab(iron,u,1.76,v,1.58,.055,.055);
        for(let k=-3;k<=3;k++){
          const tone=[accent,cream,'#c29974','#789294'][(k+3+j)&3];
          slab(tone,u+.19*k,1.2,v,.134,1.04,.44);
          slab(iron,u+.19*k,1.73,v,.03,.12,.04);
        }
        solid(u,v,1.58,.5,1.8);mark(u,v,1.58,.5);
      }else if(stock==='salon'){
        slab(iron,u,1.55,sign*(half-.07),1.04,1.41,.13);
        slab('#b1cacf',u,1.55,sign*(half-.15),.91,1.28,.045);
        desk(u,v,1.4,.59);
        if(half>=2.8)chair(u,sign*(half-1.15));
      }else{
        const jewelry=stock==='jewelry',layers=jewelry?1:3;
        slab(accent,u,.41,v,1.59,.82,.61);
        for(let row=0;row<layers;row++){
          const h=.84+row*.39;
          slab(oak,u,h,v,1.62,.06,.63);
          for(let k=-1;k<=1;k++){
            const a=u+.46*k;
            if(jewelry){
              slab(dark,a,h+.065,v,.34,.076,.33);
              bead(gold,a,h+.16,v,.086,.07,.086);
            }else if(stock==='devices'){
              slab(iron,a,h+.16,v,.19,.26,.06);
              slab('#81bccf',a,h+.16,v-sign*.033,.16,.21,.013);
            }else{
              slab(k?accent:dark,a,h+.12,v,.33,.12,.18);
              slab(cream,a,h+.06,v,.37,.05,.2);
            }
          }
        }
        mark(u,v,1.62,.63);solid(u,v,1.62,.63,jewelry?1.06:1.94);
      }
    }
    counter(back+.86,0,Math.min(3,width-2.8));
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
  }else if(food&&tenant&&theme?.service&&depth>=8.4&&width>=5.6){
    // The shop's display, counter and customer area share its service type.
    // Keep a wide path around the till to the rear of the leased bay.
    const tableService=theme.service==='dining'||theme.service==='noodle';
    const frozen=theme.service==='dessert';
    const side=theme.service==='noodle'||frozen?-1:1;
    const reach=tableService?depth*.68:frozen?depth*.39:depth*.48;
    const run=Math.min(width*.53,3.45),v=side*(half-run/2-.18);
    counter(-reach,v,run);
    for(let u=-1.55;u>-reach+1.3;u-=2.3){
      for(const s of tableService?[-1,1]:[-side]){
        bench(u,s*(half-.46),1.58,s);
        desk(u,s*(half-1.16),.91,.55);
      }
    }
    // A short return separates the work bay without crossing the aisle.
    const divide=reach+1.62;
    slab(accent,-divide,1.05,v,.14,2.1,run);
    solid(-divide,v,.14,run,2.1);
    desk(back+.52,0,.74,width-1.12);
    for(let i=-1;i<=1;i++){
      const at=i*(width-1.84)/3;
      slab(iron,back+.12,1.58,at,.21,1.08,1.24);
      slab(frozen?['#f8b2b7','#b2dfc8','#f2d098'][i+1]:cream,back+.24,1.58,at,.035,.84,1);
    }
    if(depth-divide>4.5)bench(-(divide+1.62),-side*(half-.45),2.05,-side);
  }else if(food){
    const single=options.ordinary&&width<6.5&&depth>=6;
    const side=seed&1?1:-1;
    counter(back+1.22,single?side*.44:0,Math.min(single?3:4,width-1.4));
    for(const s of single?[-side]:[-1,1])for(let u=-1.52;u>back+2.55;u+=tileFloor?-2.42:-2.2){
      bench(u,s*(half-.48),tileFloor?1.84:1.66,s);
      const d=Math.min(.6,half-2.07),v=s*(half-.87-d/2);
      desk(u,v,.96,d);
      rod(cream,[u,.74,v],[u,.86,v],.078);
      // Keep tabletop details in the existing furniture batch, near
      // the storefront and clear of the central path to the counter.
      if(options.ordinary&&tenant&&/^(coffee|cafe|bakery)$/.test(use)&&u> -4.5&&d>=.4){
        slab('#efe3cb',u+.22,.752,v,.31,.024,.26);
        bead('#c4773e',u+.22,.81,v,.105,.05,.085);
        rod('#553427',[u,.86,v],[u,.863,v],.063);
        rod(accent,[u-.21,.74,v],[u-.21,.895,v],.067);
        slab(cream,u-.21,.902,v,.15,.016,.15);
      }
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
  if(bake)return;
  if(options.ordinary&&!group.userData.estimate)
    group.userData.estimate={source:'footprint',estimated:true,trainingEligible:false};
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
  if(!mesh.material.map)roomFinish(mesh.material);
  mesh.material.emissive.setHex(0xffffff);
  mesh.material.emissiveIntensity=.09;
  const windows=apertures.length&&!options.shellGlass&&!options.fixedShop?streetWindows(group,apertures,
    'street/'+Math.round(x*100)+'/'+Math.round(z*100)):null;
  const extendsRoom=sideBay?(u,v)=>-u>=sideBay.near&&-u<=sideBay.far&&
    v*sideBay.side>=half&&v*sideBay.side<=half+sideBay.span:undefined;
  return {group,store,floor,till,seats,windows,furniture,sideBay,extendsRoom,sweepEntry:true,floorAt:()=>floor,solids:createSolids([store]),dispose(){
    windows?.dispose();
    group.removeFromParent();
    mesh.geometry.dispose();mesh.material.dispose();
  }};
}
