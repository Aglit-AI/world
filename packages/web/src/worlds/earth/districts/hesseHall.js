// map-ref: cal-hesse-north · inspected 2026-12-28. UC Berkeley Mechanical
// Engineering emergency plan, May 11 2016, pp26–28. Circulation
// excerpt. ODAC lists four floors. No fourth level inferred. The
// hatched upper area and roof are not public routes. No lift inferred.
// https://odac.berkeley.edu/wayfinding/campus-buildings/hesse-hall
// model 57: north sill at midpoint of OSM edge 0, X east along it, Z inward.
// p27 crop 912×756 px scaled to 36.2×31.8 m. p28 west 1/3 aligned by both
// stair ends. Rise, partition widths, finishes and fixtures are estimates.
import * as T from 'three';
import {box as solid,createSolids,createStore} from '../../../mechanics/climb/solids.js';
import {miniature} from './miniatures.js';
import {buildCirculation} from '../../../maps/submaps/buildCirculation.js';

const source='https://me.berkeley.edu/wp-content/uploads/2019/05/Hesse-Hall-BEP-2016.pdf';
const rise=3.46,run=3.16,w=1.38,well=4.63,start=-10.79;
// BEP p26 has NORTH LEFT (legend), unlike pp27–28. Register the
// original basement, not the underground extension beneath the courtyard.
// 2800px crop at (210,1760): x=(341-py)*.06345, z=(px-129)*.0677.
// Fit the straight flight beside 34 to the p27 stair beside 136 by
// its upper opening. Source lengths disagree by ~1.1m, rise estimated.
const drop=2.92,topZ=19.2,toeZ=24.02,sx=5.13,width=1.46;
const stairs=[['nw',1.58],['sw',30.05]];
export function hessePlans(){
  return ['G','1','2'].map((id,n)=>{
    const i=n-1;
    const rooms=[],features=[],doors=[],furniture=[];
    function room(key,name,x,z,right,end,kind='hall'){
      rooms.push({id:key,name,x,z,w:right-x,d:end-z,kind});
    }
    if(i<0){
      // UC Berkeley p26. The public approach ends at the laboratory
      // thresholds. No through route to 60 or its external courtyard.
      room('34','34',1.68,16.72,sx-width/2,25.7);
      room('34-landing','',sx-width/2,toeZ,6,25.7);
      room('30','30',1.68,25.7,6,31.55);
      room('30-cross','',-.78,12.78,1.68,31.55);
      room('30-40','',-6,14.78,-.78,17.38);
      room('40-cross','',-11.1,14.48,-6,17.65);
      room('40','40',-13.68,.25,-11.1,31.55);
      doors.push([3.12,25.7,1.24,0],[1.68,21,0,1.36],[-6,16.02,0,1.39]);
    }else if(!i){
      // UC Berkeley p27. Center threshold opens into 130, turning west
      // into 140. The lab equipment rooms beyond are not public rooms.
      room('130','130',-1.88,0,1.88,14.5);
      room('130-cross','130',-6,14.5,6,19.2);
      room('140','140',-18,13.7,-6,28.6);
      room('140-west','',-18,8.1,-10.79,13.7);
      room('140-north','',-13.7,.1,-10.79,8.1);
      room('140-landing','',-13.1,28.6,start,31.55);
      room('wc','Men’s restroom',-18,28.6,-13.1,31.55,'restroom');
      features.push({id:'north',kind:'entrance',publicEntry:true,name:'North entrance',x:0,z:0},
        {id:'wc',kind:'restroom',name:'Men’s restroom',x:-14,z:30,estimated:true},
        {id:'west-egress',kind:'exit',name:'West bay exit',x:-12.1,z:.1,emergencyOnly:true});
      doors.push([0,0,2.4,0],[-6,16.2,0,2.2],[-12,28.6,1.78,0],[-13.1,30.1,0,1.18]);
    }else{
      // UC Berkeley p28. 247 is an open bay off 240. Enclosed office
      // door positions are retained as closed leaves, not travel targets.
      room('240','240',-12.57,.1,start,31.55);
      room('247','247',-18,13.92,-12.57,25.2,'room');
    }
    if(i<=0){
      room('central','',sx-width/2,topZ,sx+width/2,toeZ,'stairs');
      features.push({id:'central',name:'Central stairs',kind:'stairs',estimated:true,
        x:sx,z:i<0?toeZ+.64:topZ-.64,to:[i<0?'1':'G'],
        flights:i<0?[{to:'1',runs:[[sx,toeZ,sx,topZ,width,drop,17]]}]:[]});
      doors.push([sx,i<0?toeZ:topZ,width,0]);
    }
    if(i>=0)for(const [k,z] of stairs){
      room(k,'',start,z-w,start+well,z+w,'stairs');
      const to=i?'1':'2',m=start+run;
      doors.push([start,z,0,2*w]);
      features.push({id:k,kind:'stairs',name:k==='nw'?'North stairs':'South stairs',
        x:start-.68,z,estimated:true,to:[to],flights:i?[]:[{to,runs:[
          [start,z-w/2,m,z-w/2,w,rise/2,10],[m,z+w/2,start,z+w/2,w,rise/2,10]]}]});
    }
    return {id,floorLabel:i<0?'G':'F'+id,building:'campus-slot-57',revision:'north-v2',source:source+'#page='+(27+i),
      estimated:true,excerpt:true,trainingEligible:false,y:i<0?-drop:rise*i,rooms,features,doors,furniture};
  });
}

export function hesseHall(origin,floor,site,yaw){
  const group=new T.Group(),root=new T.Group(),store=createStore(),base=origin.y+floor;
  const [a,b]=site(0),plans=hessePlans(),obstacles=[];
  group.position.set(origin.x+a,base,origin.z+b);group.rotation.y=yaw;
  root.rotation.y=-Math.PI/2;group.add(root);group.name='Hesse Hall · north';
  const plaster=0xe3dbca,oak=0x7c5033,metal=0x495051,porcelain=0xebece6;
  const body=miniature(),box=body.boxAt,lamps=miniature();
  function wall(x,y,z,width,h,d,c=plaster){
    box(x,y+h/2,z,width,h,d,c);
    const [px,pz]=site(-z,x);
    store.add(solid(origin.x+px,origin.z+pz,d/2,width/2,yaw,base+y,base+y+h,'smooth',{noGrip:true}));
    obstacles.push([x,y,z,width,h,d]);
  }
  function slab(x,y,z,width,d){box(x,y-.09,z,width,.18,d,0xbfbab1)}
  // A single list of open spans controls both the drawn wall and the collision.
  for(const f of plans){
    const y=f.y,H=(f.id==='G'?drop:rise)-.2;
    for(const r of f.rooms){
      if(r.kind==='stairs')continue;
      const x=r.x+r.w/2,z=r.z+r.d/2;
      slab(x,y,z,r.w,r.d);
      for(let t=.64;t<r.d;t+=.64)box(x,y+.001,r.z+t,r.w,.003,.009,0x969287);
      for(let t=.64;t<r.w;t+=.64)box(r.x+t,y+.001,z,.009,.003,r.d,0x969287);
      box(x,y+H,z,r.w,.12,r.d,0xeeeae1);
      for(let i=.5,n=Math.ceil(r.d/4.5);i<n;i++){
        const p=r.z+r.d*i/n;
        box(x,y+H-.125,p,.48,.13,1.03,metal);
        lamps.boxAt(x,y+H-.202,p,.4,.035,.98,0xfff2d9);
      }
    }
    function line(along,k,p,q){
      let cut=p;
      function span(u,v){
        if(v-u<.01)return;
        const mid=(u+v)/2,x=along?mid:k,z=along?k:mid,d=along?.12:v-u,width=along?v-u:.12;
        wall(x,y,z,width,H,d);
        box(x,y+.075,z,width+.015,.15,d+.015,0x67645a);
        box(x,y+1.05,z,width+.014,.045,d+.014,0xa09d8e);
      }
      for(const [x,z,l,t] of f.doors){
        if(Math.abs((along?z:x)-k)>.001||!(along?l:t))continue;
        const c=along?x:z,h=(l+t)/2;
        if(c+h<p||c-h>q)continue;
        span(cut,c-h);cut=c+h;
      }
      span(cut,q);
    }
    const X=(x,a,b)=>line(false,x,a,b),Z=(z,a,b)=>line(true,z,a,b);
    if(f.id==='G'){
      // Keep both runs of corridor 40 clear. Closed lab leaves on this
      // route identify entrances, without modeling restricted labs as public.
      Z(16.72,1.68,sx-width/2);X(1.68,16.72,25.7);
      Z(25.7,1.68,6);X(6,toeZ,31.55);Z(31.55,-.78,6);
      X(1.68,12.78,16.72);Z(12.78,-.78,1.68);
      X(-.78,12.78,14.78);X(-.78,17.38,31.55);
      Z(14.78,-6,-.78);Z(17.38,-6,-.78);
      X(-6,14.48,17.65);Z(14.48,-11.1,-6);Z(17.65,-11.1,-6);
      X(-11.1,.25,14.48);X(-11.1,17.65,31.55);
      X(-13.68,.25,31.55);Z(.25,-13.68,-11.1);Z(31.55,-13.68,-11.1);
      for(const [x,z,dir] of [[-11.1,6.35,-1],[-13.68,7.85,1],[-13.68,18.43,1],[-11.1,24.76,-1],[-.78,22.96,1]]){
        box(x+dir*.087,y+1.09,z,.048,2.18,1.08,oak);
        box(x+dir*.143,y+1.02,z+.36,.082,.054,.21,metal);
      }
    }else if(f.id==='1'){
      Z(0,-1.88,1.88);
      X(-1.88,0,14.5);X(1.88,0,14.5);Z(14.5,-6,-1.88);Z(14.5,1.88,6);
      X(6,14.5,19.2);Z(19.2,-6,6);X(-6,13.7,28.6);
      Z(13.7,start,-6);X(start,.1,13.7);Z(.1,-13.7,start);
      X(-13.7,.1,8.1);Z(8.1,-18,-13.7);X(-18,8.1,31.55);
      Z(28.6,-18,-6);X(-13.1,28.6,31.55);X(start,28.6,31.55);Z(31.55,-18,start);
      for(const z of [29.28,30.77]){
        wall(-17.51,0,z,.75,.44,.48,porcelain);
        box(-17.78,.62,z,.19,.42,.49,porcelain);
        box(-17.37,.453,z,.34,.03,.32,0xaaa99e);
        f.furniture.push([-17.51,z,.75,.48]);
      }
      wall(-16.89,0,30.02,2.06,1.77,.065,0x829398);
      wall(-14.39,0,28.97,1.32,.83,.54,porcelain);
      box(-14.39,.84,28.97,.76,.02,.39,0xa9bfbe);
      box(-14.39,.95,28.79,.07,.22,.07,metal);
      f.furniture.push([-14.39,28.97,1.32,.54]);
      for(const z of [2.48,10.06])for(const side of [-1,1]){
        box(side*1.77,1.1,z,.105,2.2,1.01,oak);
        box(side*1.68,1.01,z+.33,.1,.05,.19,metal);
      }
      for(const z of [17.8,23.6]){
        box(-12,2.98,z,11.9,.31,.23,0x767973);
        for(const x of [-17.8,-6.2])wall(x,0,z,.26,3.02,.24,0xa9aaa1);
      }
    }else{
      X(start,.1,31.55);X(-12.57,.1,13.92);X(-12.57,25.2,31.55);
      Z(.1,-12.57,start);Z(31.55,-12.57,start);
      Z(13.92,-18,-12.57);Z(25.2,-18,-12.57);X(-18,13.92,25.2);
      // Historic office leaves. Timber and hardware estimated.
      for(const [s,z] of [[-1,6.98],[-1,10.22],[1,4.94],[1,9.48],[1,16],[1,22.5]]){
        const x=s<0?-12.57:start;
        box(x-s*.087,y+1.08,z,.044,2.16,1.01,oak);
        for(const h of [.54,1.62])box(x-s*.117,y+h,z,.025,.8,.79,0x69412a);
        box(x-s*.17,y+1.03,z+.32,.1,.05,.19,metal);
      }
    }
  }
  // Preserve full head clearance for the descent behind 130. The
  // slab ends at the first riser. Both guard rails follow the real slope.
  const length=toeZ-topZ,mid=(toeZ+topZ)/2;
  for(const side of [-1,1]){
    const x=sx+side*width/2;
    wall(x,-drop,mid,.09,drop+rise,length);
    body.rod(oak,[x-side*.093,.9,topZ],[x-side*.093,.9-drop,toeZ],.034);
  }
  box(sx,rise-.18,mid,width,.14,length,plaster);
  lamps.boxAt(sx,2.78,mid,.36,.08,.86,0xfff2d9);
  for(const [,z] of stairs){
    for(const s of [-1,1])wall(start+well/2,0,z+s*w,well,2*rise,.095);
    wall(start+well,0,z,.09,2*rise,2*w);
    wall(start+run/2,0,z,run,rise,.085,metal);
    wall(start,0,z+w/2,.09,1,w,metal);wall(start,rise,z-w/2,.09,1,w,metal);
    slab(start+(run+well)/2,rise/2,z,well-run,2*w);
    box(start+well/2,2*rise-.18,z,well,.14,2*w,plaster);
    for(const s of [-1,1]){
      const edge=z+s*(w-.1),h=rise*(s>0?.75:.25)+.89;
      body.rod(oak,[start,h+s*rise/4,edge],[start+run,h-s*rise/4,edge],.035);
    }
  }
  const circulation=buildCirculation(plans,{slab,wall,covered:(f,r)=>r.kind!=='stairs'});
  body.mesh(root).userData={glass:false,estimated:true};
  const lights=lamps.mesh(root);lights.material.emissive.setHex(0xffeed8);
  lights.userData={lightSource:true,glass:false,estimated:true};
  // Entrance leaf glazing uses openThreshold's moving clear pane. No
  // transparent skins are applied to unverified partition or office walls.
  const level=h=>h< -drop/2?plans[0]:h>rise/2?plans[2]:plans[1];
  return {group,store,seats:[],floor,solids:createSolids([store]),sweepEntry:true,
    glazedEntryId:'campus-slot-57-north',drop,totalHeight:2*rise,
    dimensions:{drop,depth:31.6,half:18,portico:true,glazedEntry:true,ceiling:3.18,ordinaryShell:false},
    contains:(u,v)=>u<=0&&u>=-31.6&&v>=-18.1&&v<=6.1,
    floorAt(u,v,h){
      const path=circulation.surface(v,-u,h-base);
      if(path!=null)return floor+path;
      if(v>=start+run&&v<=start+well&&stairs.some(([,z])=>Math.abs(z+u)<=w))return floor+rise/2;
      return floor+level(h-base).y;
    },
    mapAt(u,v,h){
      const f=level(h-base),r=f.rooms.find(r=>v>=r.x-.01&&v<=r.x+r.w+.01&&-u>=r.z-.01&&-u<=r.z+r.d+.01);
      if(!r&&u<0)return;
      return {plans,id:f.id,name:'Hesse Hall',room:r?.name||f.floorLabel,x:v,z:-u,planAngle:Math.PI/2-yaw,circulation,obstacles};
    },
    dispose(){group.removeFromParent();root.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})}
  };
}
