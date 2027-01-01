// Berkeley's south court, at the end of the surveyed 2.1 m walk.
// https://odac.berkeley.edu/navigating-cal/buildings/alumni-house
// https://alumni.berkeley.edu/cal-spirit/alumni-house-rental/
// The university confirms a south entrance and paired doors. The threshold
// follows the path endpoint. Mullions, ornament, planting and heights are art.
import {winding} from './shops.js';

// Toll is on the visitor's right, i.e. negative lateral in site coordinates.
// https://nassrberkeley2016.wordpress.com/directions-and-venues/
// https://alumni.berkeley.edu/cal-spirit/alumni-house-rental/
// Only the south portion of the event space. Meeting layout and opening
// offsets are estimates, with no new exterior route or implied patio access.
export async function alumniReception(origin,floor,site,yaw){
  const [{inferredRoom},{miniature},{box},T]=await Promise.all([
    import('./inferredRoom.js'),import('./miniatures.js'),import('../../../mechanics/climb/solids.js'),import('three')
  ]);
  const wing={side:-1,near:.35,far:6.95,span:19},half=4,depth=7,ceiling=3.22;
  const room=inferredRoom(origin,floor,site,yaw,'Alumni House',{
    depth,width:half*2,ceiling,kind:'hall',ordinary:true,wing
  });
  // The undecorated hall template supplies no seating until furnished.
  room.seats??=[];
  const {group,store,seats}=room,base=group.position.y,kit=miniature();
  const id='cal-alumni-south',outer=-half-wing.span,pass=(wing.near+wing.far)/2;
  const rooms=[
    {id:'welcome',name:'Reception',kind:'hall',x:-half,z:0,w:half*2,d:depth},
    {id:'toll',name:'Toll Room',kind:'hall',x:outer,z:wing.near,w:wing.span,d:wing.far-wing.near}
  ];
  const fixed=[],footprints=[];
  function mark(u,v,w,d,h){
    fixed.push([v,0,-u,d,h,w]);
    footprints.push({kind:h>2?'partition':'furniture',points:[
      [v-d/2,-u-w/2],[v+d/2,-u-w/2],[v+d/2,-u+w/2],[v-d/2,-u+w/2]]});
  }
  // Existing welcome desk and upholstered bench belong to inferredRoom.
  mark(-depth+.92,0,.74,2.48,1.04);
  mark(-2.29,half-.49,1.72,.59,.49);
  function contact(u,v,w,d,h){
    const [x,z]=site(u,v);
    store.add(box(origin.x+x,origin.z+z,w/2,d/2,yaw,base,base+h,'smooth',{noGrip:true}));
    mark(u,v,w,d,h);
  }
  const bronze='#51463a',wood='#a35e36',linen='#ebddc9',pine='#426e64';
  // Two seating banks, facing the lectern, leave the entry axis clear.
  for(const v of [-7,-9,-11,-13,-15,-17])for(const u of [-1.37,-2.13,-5.17,-5.93]){
    for(const a of [-1,1])for(const b of [-1,1])
      kit.box(bronze,u+a*.2,.21,v+b*.19,.04,.42,.04);
    kit.box(pine,u,.44,v,.54,.08,.51);
    kit.box(wood,u,.69,v+.23,.53,.45,.05);
    contact(u,v,.54,.51,.48);
    contact(u,v+.23,.53,.05,.915);
    seats.push({x:u,y:0,z:v,yaw:Math.PI,width:.54,height:.48});
  }
  kit.box(wood,-pass,.55,-20,.85,1.1,.55);
  kit.box(bronze,-pass,1.13,-20,.96,.07,.63);
  contact(-pass,-20,.96,.63,1.165);
  for(let n=0;n<18;n++)kit.box(wood,-.82-n*.33,1.62,outer+.04,.22,3.16,.075);
  for(const v of [-6,-10,-17,-21]){
    kit.box(bronze,-pass,ceiling-.055,v,6.18,.11,.14);
    for(const u of [-1.91,-5.39]){
      kit.box(bronze,u,ceiling-.22,v,.035,.27,.035);
      kit.box(linen,u,ceiling-.37,v,1.04,.12,.31);
    }
    const bulb=new T.PointLight(0xffe7c0,11,6,2);
    bulb.position.set(v===-6||v===-17?-1.91:-5.39,ceiling-.47,v);
    group.add(bulb);
  }
  const meshes=[kit.mesh(group)],leaves=[];
  const glass=new T.MeshStandardMaterial({color:0xbddad9,transparent:true,opacity:.24,depthWrite:false});
  const pane=new T.BoxGeometry(.026,2.38,1.02);
  // Plan axes are (v,-u). Only the map receives the moving pair.
  // Do not bake a closed leaf into the permanent floor footprints.
  const hinge=1.19,setback=.12,reach=.5925,skin=.042,height=2.74;
  function bounds(row,k,a){
    const c=Math.cos(a),s=Math.sin(a);
    row[0]=k*(hinge-reach*c);
    row[2]=setback+k*reach*s;
    row[3]=2*(reach*Math.abs(c)+skin*Math.abs(s));
    row[5]=2*(reach*Math.abs(s)+skin*Math.abs(c));
    return row;
  }
  for(const k of [-1,1]){
    const pivot=new T.Group(),frame=miniature();
    pivot.position.set(-setback,0,k*hinge);
    group.add(pivot);
    for(const z of [.04,1.145])frame.box(bronze,0,1.37,-k*z,.084,2.74,.08);
    for(const h of [.09,1.04,2.65])frame.box(bronze,0,h,-k*.5925,.084,.18,1.025);
    meshes.push(frame.mesh(pivot));
    const window=new T.Mesh(pane,glass);
    window.position.set(0,1.37,-k*.5925);
    window.userData.glass=true;
    pivot.add(window);
    const row=bounds([0,0,0,0,height,0],k,0);
    const open=bounds(row.slice(),k,k*Math.PI/2);
    const [x,z]=site(-row[2],row[0]);
    const hit=store.add(box(origin.x+x,origin.z+z,skin,reach,yaw,base,base+height,'smooth',
      {noGrip:true,sweepRadius:2.55}));
    leaves.push({k,pivot,hit,row,open});
  }
  const obstacles=fixed.concat(leaves.map(p=>p.row));
  const reviewObstacles=()=>fixed.concat(leaves.map(p=>p.open));
  room.setEntranceProgress=t=>{
    for(const {k,pivot,hit,row} of leaves){
      const a=pivot.rotation.y=k*t*Math.PI/2;
      bounds(row,k,a);
      const [x,z]=site(-row[2],row[0]);
      hit.c=Math.cos(yaw+a);
      hit.s=Math.sin(yaw+a);
      hit.x=origin.x+x;
      hit.z=origin.z+z;
    }
  };
  const plans=[{id:'1',building:id,floorLabel:'1',y:0,estimated:true,partial:true,revision:3,
    source:'https://alumni.berkeley.edu/cal-spirit/alumni-house-rental/',
    rooms,doors:[[0,0,2.4,0],[-half,pass,0,2.1]],windows:[],footprints,obstacles:fixed,furniture:[],
    features:[{kind:'exit',name:'South entrance',x:0,z:0,to:[],outdoors:true,publicEntry:true},
      {kind:'service',name:'Reception',x:0,z:depth-1.94,to:[]}]}];
  room.roomName=(u,v)=>rooms[v< -half?1:0].name;
  room.mapAt=(u,v)=>({plans,id:'1',building:id,name:'Alumni House',room:room.roomName(u,v),
    x:v,z:-u,planAngle:Math.PI/2-yaw,obstacles,reviewObstacles});
  const dispose=room.dispose;
  room.dispose=()=>{
    for(const m of meshes){m.geometry.dispose();m.material.dispose()}
    pane.dispose();glass.dispose();dispose();
  };
  return room;
}


export function alumniHouse(b,ground,roofs){
  const r=b.rim[0],corner=r[13];
  if(r.length!==16||Math.hypot(corner[0]+311,corner[1]-268.3)>.5)return;
  // A tree crown was part of the roof returns over the west wing.
  const [x,z]=corner,y=ground(x,z),top=y+3.72;
  const turn=winding(r);
  const axis=Math.atan2(r[14][0]-r[12][0],r[12][1]-r[14][1]);
  const nx=Math.cos(axis),nz=Math.sin(axis);
  const X=(u,v)=>x+nz*u+nx*v,Z=(u,v)=>z-nx*u+nz*v;
  const normal=Math.atan2(nx,nz);
  // ODAC entrance photo above, reviewed 2026, high confidence ground-level pair.
  // Estimated 2.4 x 2.76 m opening matches inferredRoom, not a survey.
  // https://www.openstreetmap.org/way/24025427 v17 (2025) two levels, medium confidence.
  b.entry={id:'cal-alumni-south',x,y,z,normal,length:2.4,approach:6.4,glazedEntry:true,doorType:'hinged',side:'South entrance',
    evidence:'photo and mapped path',primary:true};
  Object.assign(b,{height:top-b.base,eave:top,shape:'flat',pitched:false,colour:'#d8c5a7',
    tile:'#80766a',outlets:[],campusArt:{wall},front:null});
  const bronze='#51463a',sand='#e5d2ac',steel='#2c343c',brick='#964f3d';
  function wall(h,{i,x:a,z:c,u,v,l,box,quad,tri,signs}){
    const dx=(u-a)/l,dz=(v-c)/l,yaw=-Math.atan2(dz,dx);
    function band(t,j,w,d,color,o=.11,thick=.12){
      box(a+dx*t+dz*turn*o,j,c+dz*t-dx*turn*o,w,d,thick,yaw,color);
    }
    band(l/2,top-.13,l+.25,.25,sand,.15,.41);
    band(l/2,top-.32,l+.12,.10,bronze,.12,.29);
    if(i===12){court(box,tri,quad,signs);h.doors.push({...h.entry});return}
    if(i===13)return;
    // The end walls of each wing are warm brick. Stagger the joints on the
    // courtyard returns only, where they are seen at arm's length.
    if([10,11,14,15,6,7,8].includes(i)){
      band(l/2,top-2.58,l,4.38,brick);
      if(i===11||i===14)for(let j=0;j<27;j++){
        const mid=top-.43-j*.135;
        band(l/2,mid,l,.012,'#ca9681',.18,.013);
        for(let k=.17+(j%2)*.18;k<l;k+=.72)band(k,mid-.068,.013,.123,'#b77b63',.18,.013);
      }
      return;
    }
    // Tall steel-framed patio glazing contrasts with the solid brick wings.
    const n=Math.max(1,Math.round(l/1.95)),bay=l/n;
    band(l/2,y+1.73,l,3.2,'#2c474e',.12,.14);
    for(let k=0;k<n;k++){
      band((k+.5)*bay,y+1.96,bay-.09,2.53,k%3?'#607a77':'#4f666d',.2,.04);
      band(k*bay,y+1.68,.096,3.38,steel,.23,.12);
    }
    band(l/2,y+2.74,l,.095,steel,.24);
    band(l/2,y+.4,l,.51,bronze,.24);
  }
  function court(box,tri,quad,signs){
    const slab=(u,v,j,w,d,h,col)=>box(X(u,v),y+j,Z(u,v),w,h,d,normal,col);
    slab(.24,.99,3.36,15.9,2.06,.19,'#baa68a');
    slab(.24,2,3.47,16,.15,.25,sand);
    slab(.24,1.98,3.6,16,.24,.06,bronze);
    for(const k of [-6.9,-3.75,3.5,7.25]){
      slab(k,1.68,1.65,.24,.24,3.31,sand);
      slab(k,1.68,.13,.3,.3,.25,bronze);
    }
    const panes=[-7.25,-5.55,-3.7,-1.2,0,1.2,3.35,5.6,7.9];
    for(let j=1;j<panes.length;j++){
      const a=panes[j-1],b=panes[j],mid=(a+b)/2;
      if(j===4||j===5){
        slab(mid,.18,3.04,b-a,.24,.56,steel);
        slab(mid,.315,3.04,b-a-.09,.04,.46,bronze);
        continue;
      }
      slab(mid,.18,1.68,b-a,.24,3.32,steel);
      slab(mid,.315,1.33,b-a-.09,.04,2.48,j===3||j===7?'#958b75':j===4||j===5?'#344857':'#4d6866');
      slab(mid,.315,2.98,b-a-.09,.04,.55,'#384952');
      if(j===3||j===7)for(let n=0;n<21;n++)slab(mid,.35,.21+n*.11,b-a-.13,.032,.026,'#c6bda5');
      else slab(mid,.35,2.19,b-a-.09,.03,.06,'#849a98');
    }
    for(const k of [-1,1]){
      slab(k*2.5,1.12,3.27,.34,.34,.035,'#fff0ca');
    }
    signs.push({name:'A L U M N I   H O U S E',engraved:true,theme:{tint:sand},
      front:{a:x,c:z,nx,nz,l:2.78},plaque:y+3.46,letterHeight:.21,projection:2.085});
    // Small sign across the bed on the left and the shade tree to the right.
    const a=X(-2.65,5.5),c=Z(-2.65,5.5),base=ground(a,c);
    box(a,base+.64,c,2.62,.49,.13,normal,'#594132');
    for(const k of [-3.81,-1.49])slab(k,5.5,base-y+.33,.12,.14,.91,'#514033');
    signs.push({name:'ALUMNI HOUSE',engraved:true,theme:{tint:'#826550'},light:true,
      front:{a,c,nx,nz,l:2.36},plaque:base+.64,letterHeight:.32,projection:.071});
    const put=(name,u,v,s,tint)=>roofs.put(name,X(u,v),ground(X(u,v),Z(u,v)),Z(u,v),normal,s,s,s,tint);
    put('tree_round_b',2.72,4.56,1.22,'#648447');
    for(const k of [-6.2,-5.12,-4,-2.6,-1.8])put('bush',k,3.75,.78,'#597449');
    for(let k=1;k<10;k++)put('bush',6.92,k*.78,.47,'#3b633c');
    // Broken joints and cool flagstones wrap the central planting. Follow
    // the walk mesh per corner instead of setting a floating level slab.
    const p=(u,v,rise=.044)=>[X(u,v),ground(X(u,v),Z(u,v))+rise,Z(u,v)];
    const stone=['#abaea4','#b9b5a8','#a9a597','#c4bfb2','#adaeaa'];
    for(let j=0;j<14;j++)for(let k=-10;k<=9;k++){
      const l=k*.71+j%2*.35,t=.32+j*.54;
      if(t>2.4&&!(l>=-1.25&&l<.75||l>3.43&&l<5.76||t>5.94||t<3.23&&l>=.75))continue;
      if(l< -6.75||l>6.03)continue;
      quad(p(l,t),p(l,t+.526),p(l+.697,t+.526),p(l+.697,t),stone[(j*7+k*3+40)%5]);
    }
    // Blue-eyed grass and woodland strawberry are campus habitat references,
    // not surveyed individuals. Low clumps leave the door and walk clear.
    for(let i=0;i<46;i++){
      const u=i<23?-6.38+(i%23)*.21:5.59+(i%3)*.24;
      const v=i<23?4.62+.39*Math.sin(i*3.9):.69+(i%23)*.29;
      const h=.22+.10*Math.sin(i*4.1),q=p(u,v,h);
      for(let j=0;j<6;j++){
        const a=i*2+j*1.047,du=Math.cos(a),dv=Math.sin(a);
        tri(p(u-.04*dv,v+.04*du,.03),p(u+.04*dv,v-.04*du,.03),p(u+.14*du,v+.14*dv,h*.91),j%2?'#607940':'#84974d');
        tri(q,p(u+.08*du-.034*dv,v+.08*dv+.034*du,h+.044),p(u+.08*du+.034*dv,v+.08*dv-.034*du,h+.044),i<23?'#9992e7':'#fff2d8');
      }
      tri(p(u-.025,v-.025,h+.014),p(u,v+.031,h+.014),p(u+.025,v-.025,h+.014),'#f2b639');
    }
  }
}
