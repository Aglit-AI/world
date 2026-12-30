// Campus entrances on the original OpenStreetMap building outlines.
// https://www.openstreetmap.org/way/406923885
// https://today.usc.edu/bovard-administration-building-a-usc-campus-cornerstone/
// https://international.usc.edu/economics-popular-major-dornsife/
// https://www.openstreetmap.org/way/422876632
// https://alc.ucla.edu/undergraduate/contract-courses/attachment/royce-hall-vertical/
// https://www.capitalprograms.ucla.edu/file/pdf/SeismicSafety/ROYCEHALL.pdf
import {arcade,royceFront,royceStairs} from './royceArcade.js';
import {box as courtBox,round as courtRound} from '../../../../../mechanics/climb/solids.js';
import {LANTERN} from '../../../../../characters/look/palette.js';
import {surface} from '../../../../../buildings/architecture/masonry.js';
import {bovardWindows,bovardLanterns} from '../../../districts/bovardWindows.js';

const pale='#f4d8a8',trim='#d7ac7e',sill='#875445',glass='#354253',tile='#ab4b36';
export function bovard(data,frame){
  hall(data,frame,false,34.020987,-118.285575,34.020895,-118.285361,34.1);
}
export function royce(data,frame){
  hall(data,frame,true,34.072917,-118.442194,34.072483,-118.442182,35.6);
  dicksonPlaza(data,frame);
}

function hall(data,frame,ucla,lat,lon,frontLat,frontLon,peak){
  const [cx,cz]=frame.position(lat,lon),[fx,fz]=frame.position(frontLat,frontLon);
  for(const part of data.cells.values())for(const h of part.houses){
    if(h.part||h.lift||h.size<1500||Math.hypot(h.x-cx,h.z-cz)>13)continue;
    const ring=h.rim[0],edge=ring.findIndex(([x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length];
      return Math.abs(Math.hypot(u-x,v-z)-(ucla?32.6:12.6))<2.5&&
        Math.hypot((x+u)/2-fx,(z+v)/2-fz)<3;
    });
    if(edge<0)continue;
    const [a,c]=ring[edge],[u,v]=ring[(edge+1)%ring.length],l=Math.hypot(u-a,v-c);
    const dx=(u-a)/l,dz=(v-c)/l,anchor={x:(u+a)/2,z:(v+c)/2};
    const at=(along,out)=>[anchor.x+dx*along+dz*out,anchor.z+dz*along-dx*out];
    const towerSize=ucla?l*.223:l,body=ucla?18.4:15.9,opening=l-(ucla?2*towerSize:0);
    const common={anchor,tiered:true,unknown:false,colour:ucla?'#bc674e':'#a45441',
      metadata:{'building:material':'brick'},shape:'flat',tile};
    const name=ucla?'Royce Hall':'Bovard Auditorium';
    Object.assign(h,common,{height:body,name,levels:3,
      campusArt:{wall:facade,fixtures:!ucla,drawElevation:ucla?null:bovardWindows,entryId:ucla?"ucla-royce-south":"usc-bovard-east",edge,ucla,opening,dx,dz,roof:ucla?gable:null}});
    if(!data.names.some(([n])=>n===name))data.names.push([name,anchor.x,anchor.z,true]);
    // Keep the original walls below the roof. Upper levels use the same
    // floor, wall, and climbing system as other stacked building parts.
    function piece(s,d,w,t,fields){
      const [x,z]=at(s,d);
      const r=[at(s-w/2,d+t/2),at(s+w/2,d+t/2),at(s+w/2,d-t/2),at(s-w/2,d-t/2)];
      part.houses.push({...common,x,z,rim:[r],size:w*t,...fields});
    }
    for(const side of ucla?[-1,1]:[0]){
      piece(side*(l-towerSize)/2,-towerSize/2,towerSize,towerSize,{
        lift:body,height:peak-(ucla?1.8:0),levels:2,
        campusArt:{wall:belfry,towerFront:!ucla,drawElevation:ucla?null:bovardWindows,ucla,side,dx,dz,roof:ucla?hip:null}});
    }
    if(ucla)arcade(h,at,piece);
    const run=ucla?4.8:3.2;
    piece(0,run/2,opening,run,{steps:{w:opening,dx,dz,run,flight:ucla?royceStairs:null},part:'stairs',
      height:ucla?1.22:.88,levels:1,colour:trim});
    return;
  }
}

function facade(b,kit){
  const {i,x,z,u,v,l,wall,base,signs}=kit;
  if(l<1.5)return;
  const {ucla,edge,opening}=b.campusArt,dx=(u-x)/l,dz=(v-z)/l;
  const {arch,band}=surface(x,z,dx,dz,kit),c=l/2;
  if(ucla&&!kit.courtyard&&Math.abs(i-edge)<=2)return royceFront(b,kit);
  band(c,wall-.32,.12,l+.18,.4,.56,trim);
  band(c,wall-.68,.06,l,.15,.24,sill);
  band(c,base+.62,.06,l,1.32,.2,trim);
  if(!ucla&&!kit.courtyard&&i!==edge&&l>16&&l<23&&dx*b.campusArt.dx+dz*b.campusArt.dz>.97){
    // BAEx-10 and BaEx-23: open-looking ground arcade with paired upper lights.
    for(let j=0;j<5;j++){
      const a=(j+.5)*l/5;
      arch(a,base+.86,base+4.15,1.12,.2,.16,'#452926');
      for(const h of [base+7.1,base+11.15]){
        for(const s of [-1,1])arch(a+s*.54,h,h+1.47,.42,.12,.13,glass);
        band(a,h,.2,2.36,.16,.3,pale);
      }
    }
    return;
  }
  if(i!==edge||kit.courtyard){
    if(l<3.4)return;
    const n=Math.floor(l/3.85)||1;
    for(let j=0;j<n;j++){
      const a=(j+.5)*l/n;
      for(const y of [base+3.2,base+7.35]){
        band(a,y,.07,1.54,2.7,.1,glass,'pane');
        band(a,y,.15,.09,2.7,.1,trim);
        band(a,y-1.32,.12,1.9,.2,.26,pale);
      }
      arch(a,wall-5.35,wall-2.45,.85,.27,.08,glass);
    }
    band(c,wall-5.52,.1,l,.24,.36,pale);
    return;
  }
  b.doors.push({x:(x+u)/2,z:(z+v)/2,normal:Math.atan2(dz,-dx),length:opening,primary:true,
    ...(!ucla&&{id:'usc-bovard-east',chemSill:base+.88})});
  const floor=base+(ucla?1.22:.88);
  if(ucla){
    for(const side of [-1,1]){
      const a=c+side*(l+opening)/4;
      band(a,base+8,.06,.98,14,.17,trim);
      arch(a,base+3.3,base+6.6,.7,.23,.22,glass);
      for(const j of [-1,1])arch(a+j*1.15,base+11.2,base+14.4,.66,.22,.22,glass);
    }
    for(let j=-2;j<=2;j++){
      const h=1.75-.5*Math.abs(j);
      arch(c+j*3.45,base+9.8,base+13.65+h,1.32,.33,.24,'#503638',true);
      band(c+j*3.45,base+11.4,.35,.19,3.2,.25,pale);
    }
  }else{
    if(kit.fixtureKit)bovardLanterns(kit.fixtureKit,surface(x,z,dx,dz,kit).p,c,base);
    arch(c,floor-.08,base+4.25,4.36,.87,.17,'#612d27',true);
    for(const side of [-1,1])band(c+5.45*side,base+5.2,.28,.72,10,.75,pale);
    if(!kit.cutPair)for(const s of [-1,1])arch(c+s*1.07,base+11.53,base+14.12,.88,.23,.19,glass);
  }
  for(const j of [-1,0,1]){
    const a=c+j*(ucla?opening/3:2.65);
    arch(a,floor-.12,floor+(ucla?3.73:2.92),ucla?2.35:1.09,ucla?.53:.22,.41,'#3b2526',true);
    for(const s of [-1,1]){
      band(a+s*.455,floor+1.49,.48,.86,3,.08,'#75402e');
      for(let k=0;k<3;k++)band(a+s*.455,floor+.51+.97*k,.54,.68,.79,.07,'#492823');
      band(a+s*.15,floor+1.15,.6,.055,.48,.08,'#daa34f');
    }
  }
  const plaque=base+(ucla?8.73:10.17);
  band(c,plaque,.23,opening,1.21,.53,pale);
  for(const y of [-.68,.68])band(c,plaque+y,.3,opening+.12,.13,.65,trim);
  signs.push({name:ucla?'ROYCE HALL':'BOVARD AUDITORIUM',engraved:true,theme:{tint:pale},
    plaque,letterHeight:1.04,projection:.52,front:{a:(x+u)/2,c:(z+v)/2,nx:dz,nz:-dx,l:8.6}});
}

function belfry(b,kit){
  const {x,z,u,v,l,wall,base}=kit,{ucla,side}=b.campusArt;
  const {arch,band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const c=l/2,n=ucla?(side>0?3:2):5,pitch=(l-1.3)/n;
  for(const h of [base+.26,wall-8.3,wall-1.47,wall-.19])
    band(c,h,.09,l+.49,.31,.53,pale);
  for(let j=0;j<n;j++){
    const a=ucla?.65+pitch*(j+.5):c+(j-2)*1.38;
    arch(a,wall-7.95,wall-3.69,ucla?pitch*.348:.56,.18,.095,'#382d30');
    if(!ucla)band(a,wall-5.6,.18,.12,4.85,.18,trim);
    if(ucla){
      band(a-pitch/2,wall-10.15,.09,.16,4.15,.24,pale);
      for(let k=0;k<3;k++)band(a+(k-1)*pitch*.31,wall-8.65,.09,.18,.33,.23,trim);
    }
  }
  if(!ucla){
    arch(c,base+1.2,base+6.72,2.74,.42,.08,'#563025',true,kit.cutPair);
    if(!kit.cutPair)for(const s of [-1,1]){
      arch(c+s*1.12,base+1.25,base+5.65,.94,.18,.33,glass);
      band(c+s*1.12,base+3.72,.46,.1,4.8,.14,pale);
    }
  }
  for(let j=0;j<13;j++)band((j+.5)*l/13,wall-.84,.09,.26,.54,.28,trim);
  for(const s of [-1,1]){
    const a=c+s*(c-.35);
    band(a,(base+wall)/2,.13,.55,wall-base,.42,trim);
    if(ucla)continue;
    // Two pale carved silhouettes per side recall the eight tower figures.
    band(a,wall-6.41,.38,1.15,.43,.94,pale);
    band(a,wall-4.76,.35,.65,3.06,.69,pale);
    band(a,wall-3.32,.42,.87,.47,.69,pale);
    band(a,wall-2.75,.42,.52,.7,.55,pale);
  }
}

function hip(b,top,{tri}){
  const ring=b.rim[0],w=Math.hypot(ring[1][0]-ring[0][0],ring[1][1]-ring[0][1])/2;
  const {x,z}=b,{dx,dz}=b.campusArt;
  for(let i=0;i<4;i++){
    const [a,c]=ring[i],[u,v]=ring[(i+1)%4];
    tri([a,top,c],[x,top+1.8,z],[u,top,v],tile,true);
  }
  return {x,z,w,d:w,yaw:-Math.atan2(dz,dx),top:top+1.8,height(a,c){
    const m=a-x,n=c-z;
    return top+1.8*Math.max(0,1-Math.max(Math.abs(m*dx+n*dz),Math.abs(m*dz-n*dx))/w);
  }};
}

function gable(b,top,kit){
  const {dx,dz,opening}=b.campusArt,{x,z}=b.anchor;
  const {p,yaw,band}=surface(x,z,dx,dz,kit),w=opening/2,d=8,rise=4.2;
  for(const s of [-1,1]){
    const a=p(0,top+rise,0),c=p(w*s,top,0),e=p(w*s,top,-2*d),f=p(0,top+rise,-2*d);
    kit.tri(a,c,e,tile,true);kit.tri(a,e,f,tile,true);
    for(const j of [0,.34,.68])kit.quad(p(0,top+rise-j,.17),p(w*s,top-j,.17),
      p(w*s,top-j-.24,.17),p(0,top+rise-j-.24,.17),j===.34?sill:pale);
    for(let j=0;j<8;j++)band(s*(j+.5),top+rise*(1-(j+.5)/w)-1.07,.11,.32,.52,.37,trim);
  }
  for(const out of [0,-2*d])kit.tri(p(-w,top,out),p(0,top+rise,out),p(w,top,out),b.colour);
  const [a,,c]=p(0,top,-d);
  return {x:a,z:c,w,d,yaw,top:top+rise,height(u,v){
    return top+rise*Math.max(0,1-Math.abs((u-a)*dx+(v-c)*dz)/w);
  }};
}


// Dickson Plaza. Local east/south metres from the south face of Royce.
// OFM 20261227_080001_pt 14/2801/6540: lawns 135480113, paths 44630167,
// 30931468, 10677332592, pool 44653986. Widths and finishes estimated.
// https://newsroom.ucla.edu/file?fid=68b0e3ce2cfac25c872c7ea5
// https://events.ucla.edu/sites/default/files/media/images/Royce%20Hall%20Hero.jpg
// Preserve the axis to Powell, both lawn crossings, the turn above Janss
// and the eastern flag court. Path finish shares the pavement height mask.
function dicksonPlaza(data,frame){
  const [x,z]=frame.position(34.072483,-118.442182);
  const key=(a,d)=>Math.floor((x+a)/128)+','+Math.floor((z+d)/128);
  const cell=k=>{
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]});
    return data.cells.get(k);
  };
  wilsonPlaza(data,x,z,cell,key);
  const id='ucla-royce-south/dickson';
  const at=(a,d)=>[x+a,z+d];
  const rect=(w,n,e,s)=>[[w,n],[e,n],[e,s],[w,s]];
  const walks=[
    rect(-9.9,4.8,9.4,57.45),rect(-41.5,5.9,-9.9,11.7),rect(9.4,5.9,123,11.7),
    rect(-41.5,51.8,-9.9,57.45),rect(9.4,51.8,123,57.45),rect(47.3,11.7,52.7,51.8),
    rect(-41.5,11.7,-34.4,19.4),rect(-41.5,43.6,-34.4,51.8),rect(-41.5,19.4,-40.2,43.6),
    [[-51.5,5.9],[-41.5,5.9],[-41.5,57.45],[-51.9,57.45],[-51.9,43.9],
      [-56.4,43.4],[-58.9,41.9],[-63.3,35.5],[-63.3,28.6],[-61.8,25.1],[-57.4,21.1],[-51.4,19.2]],
  ];
  walks.push(rect(-110.3,28.8,-91.5,35.2),rect(-79.1,28.8,-75.2,35.2),
    rect(-132.6,28.8,-125.1,35.2));
  walks.push(rect(118.2,11.7,123,20.6),rect(118.2,42.4,123,51.8),
    [...Array.from({length:17},(_,i)=>[118.2-10.9*Math.sin(i*Math.PI/16),31.5-10.9*Math.cos(i*Math.PI/16)]),
     ...Array.from({length:17},(_,i)=>[118.2-7.8*Math.sin(i*Math.PI/16),31.5+7.8*Math.cos(i*Math.PI/16)])]);
  for(const [i,ring] of walks.entries()){
    const paths=[ring.map(([a,d])=>at(a,d))];
    const xs=ring.map(q=>q[0]),zs=ring.map(q=>q[1]);
    const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...zs),e=Math.max(...zs);
    const plaza={paths,surface:'paved',component:{id:id+'/walk-'+i,glass:false,lightSource:false},
      finish(ctx){
        ctx.save();ctx.translate(x,z);ctx.beginPath();
        for(const [u,v] of ring)ctx.lineTo(u,v);
        ctx.closePath();ctx.clip();
        ctx.fillStyle='#ddc7ad';ctx.fillRect(a,c,b-a,e-c);
        // Brick inlay and pale concrete panels. Keep one grid phase across
        // all intersections even when adjacent pavement patches unload.
        ctx.fillStyle='#a86750';
        for(let u=2.3*Math.floor(a/2.3);u<=b;u+=2.3)ctx.fillRect(u-.16,c,.32,e-c);
        for(let v=2.3*Math.floor(c/2.3);v<=e;v+=2.3)ctx.fillRect(a,v-.16,b-a,.32);
        if(i===0)for(const u of [-4.6,4.6])ctx.fillRect(u-.22,c,.44,e-c);
        ctx.restore();
      }};
    for(let u=Math.floor((x+a)/128);u*128<x+b;u++)for(let v=Math.floor((z+c)/128);v*128<z+e;v++){
      const sites=cell(u+','+v).sites;
      sites.push({kind:'plaza',plaza,x0:Math.max(x+a,u*128),x1:Math.min(x+b,(u+1)*128),
        z0:Math.max(z+c,v*128),z1:Math.min(z+e,(v+1)*128)});
    }
  }
  // Replace only generated scatter on the photographed open lawns.
  // Preserve mapped trunks and keep both crossing paths clear.
  for(const part of data.cells.values())if(part.trees?.length)
    part.trees=part.trees.filter(([u,v,kind])=>kind==='mapped'||u<x-52||u>x+118||v<z+5||v>z+57.45);
  for(const [a,d,height] of [[-29,15,16],[-22,46,14],[17,45,17],[73,15,18],[93,48,15],[110,14,12]]){
    const part=cell(key(a,d));
    if(!part.trees.some(([u,v])=>Math.hypot(u-x-a,v-z-d)<3))
      part.trees.push([x+a,z+d,'garden',{kind:'tree_round_a',height}]);
  }
  function site(a,d,name,draw,parts){
    const sites=cell(key(a,d)).sites,ref=id+'/'+name;
    if(sites.some(s=>s.id===ref))return;
    sites.push({id:ref,x:x+a,z:z+d,kind:'monument',type:'dickson',draw,
      components:parts.map(k=>({id:ref+'/'+k,glass:false,lightSource:false}))});
  }
  // Small ornamental basin, with a masonry bed rather than a swimming
  // surface. Match only this mapped water envelope, never adjacent water.
  if(data.mask?.water)data.mask.water=data.mask.water.filter(w=>
    Math.abs((w.left+w.right)/2-x+34.9)>2||Math.abs((w.top+w.bottom)/2-z-31.5)>2||
    Math.abs(w.right-w.left-9.4)>3||Math.abs(w.bottom-w.top-22.8)>3);
  site(-94,32,'janss',janssWalk,['treads','coping','balustrade']);
  for(const side of [-1,1])for(const a of [-122,-110.4,-91.6,-79.2,-67]){
    const [u,v]=at(a,32+side*5.12);
    const sites=cell(key(a,32+side*5.12)).sites;
    if(sites.some(s=>s.kind==='lamp'&&Math.hypot(s.x-u,s.z-v)<3))continue;
    const ref=id+'/janss/lamp-'+a+'-'+side;
    sites.push({kind:'lamp',id:ref,x:u,z:v,streetStyle:{pole:'#393932',lampHeight:3.9},
      components:[{id:ref+'/housing',glass:false,lightSource:false},
        {id:ref+'/globe',glass:true,lightSource:true,light:{kind:'lantern',floor:'outdoor',control:'dusk',group:'janss'}}]});
  }
  site(-35,31.8,'shapiro',shapiroFountain,['coping','weirs','pool','channels']);
  for(const side of [-1,1]){
    site(side*19,4.1,'hedge-'+side,royceGarden,['hedge','flower-bed']);
    for(const d of [12.65,50.75])site(side*10.9,d,'lamp-'+side+'-'+d,courtLamp,['shaft','arms','banner']);
  }
  site(117.7,31.5,'flagstaff',courtFlags,['foot','mast','flags']);
}

// https://pharmacology.ucla.edu/people/staff
// https://law.ucla.edu/news/memoriam-ralph-shapiro-58
// Looking west: semicircular pool, shallow stepped spillway, red brick
// cheek walls with a broad buff cap. Keep the water horizontal.
function shapiroFountain({x,z},ground,{box,quad,tri},store,o){
  const y=ground(x,z),stone='#e6cfaa',brick='#ad674c';
  function block(a,d,w,l,top,color,support=true,yaw=0){
    const u=x+a,v=z+d,bottom=Math.min(y-.35,ground(u,v)-.23);
    box(u,(bottom+y+top)/2,v,w,y+top-bottom,l,yaw,color);
    if(support&&store&&o)store.add(courtBox(o.x+u,o.z+v,w/2,l/2,yaw,o.y+bottom,o.y+y+top,'smooth',{noGrip:true}));
  }
  const p=(t,r,h)=>[x+r*Math.cos(t),y+h,z+r*Math.sin(t)];
  for(let j=0;j<32;j++){
    const a=-Math.PI/2+j*Math.PI/32,b=a+Math.PI/32,m=(a+b)/2;
    for(const [r,h,R,H,c] of [[4.58,.08,4.58,.43,brick],[4.58,.43,4.58,.58,stone],
        [4.58,.58,5.18,.58,j%3?stone:'#dac09c'],[5.18,.58,5.18,.43,stone],[5.18,.43,5.18,-.65,brick]])
      quad(p(a,r,h),p(b,r,h),p(b,R,H),p(a,R,H),c);
    if(store&&o)store.add(courtBox(o.x+x+4.88*Math.cos(m),o.z+z+4.88*Math.sin(m),
      .3,.243,-m,o.y+y-.65,o.y+y+.58,'smooth',{noGrip:true}));
    tri([x,y+.19,z],p(b,4.58,.19),p(a,4.58,.19),'#436266');
    for(let k=0;k<4;k++){
      const r=1.05+k*.93+.24*Math.sin(j*8+k*6),t=a+.058;
      quad(p(a,r,.197),p(t,r,.197),p(t,r+.035,.197),p(a,r+.035,.197),k%2?'#739191':'#98aaaa');
    }
  }
  // Keep the pool bed inside the east half. The rear terrace is dry.
  for(let j=0;j<24&&store&&o;j++){
    const a=(j+.5)*4.58/24;
    store.add(courtBox(o.x+x+a,o.z+z,4.58/48,Math.sqrt(4.58**2-a*a),0,
      o.y+y-.42,o.y+y+.18,'smooth',{noGrip:true}));
  }
  for(let k=0;k<4;k++){
    const h=.27+k*.095;
    block(-.22-k*.44,0,.44,8.96,h,'#587579');
    box(x-k*.44-.034,y+h+.004,z,.075,.019,8.96,0,'#cadad1');
    for(let j=0;j<33;j++){
      const d=-4.37+j*.27+.04*Math.sin(j+k);
      box(x-k*.44+.014,y+h-.038,z+d,.038,.086,.09+.05*Math.cos(7*j+k),0,'#adc6c5');
    }
  }
  block(-2.28,0,1.04,9,.56,'#405f62');
  for(const side of [-1,1]){
    block(-1.54,side*7.98,.85,6.94,.49,'#4c6867');
    for(const a of [-.86,-2.2]){
      block(a,side*8,.51,7.25,.69,brick);
      box(x+a,y+.622,z+side*8,.59,.14,7.29,0,stone);
    }
    block(-1.4,side*11.6,1.93,.44,.66,stone);
    block(-.62,side*4.86,1.24,.58,.58,stone);
  }
  block(-3.14,0,.68,9.9,.72,stone);
}

// UCLA Asian Languages and Cultures, RoyceHall1 and ASUCLA Powell view.
// Low clipped plantings behind the pink foreground beds. The deep joints
// between hedge runs leave the full stair apron and crosswalk open.
function royceGarden({x,z},ground,{box,tri},store,o){
  for(let j=0;j<18;j++){
    const u=x+j-8.5,y=ground(u,z),h=.78+.038*Math.sin(j*1.7);
    box(u,y+h/2-.09,z,1.01,h+.18,1.52,0,['#405627','#485f2a','#3a5626'][j%3]);
    if(store&&o)store.add(courtBox(o.x+u,o.z+z,.5,.76,0,o.y+y-.22,o.y+y+h,'plant',{noGrip:true}));
    for(let k=0;k<6;k++){
      const a=u+(k-2.5)*.16,d=z+.96+.11*Math.sin(k*13+j);
      const b=ground(a,d)+.32+.12*Math.cos(k*17+j*7);
      tri([a-.18,b-.39,d],[a,b+.085,d-.09],[a+.2,b-.38,d+.09],k%2?'#637932':'#527032');
      tri([a,b-.35,d+.18],[a+.12,b,d],[a,b-.38,d-.18],'#426638');
      const pink=['#e88d93','#c85361','#edafac','#c75472'][(k+3*j)%4];
      tri([a-.097,b,d],[a,b+.105,d+.05],[a+.098,b,d],pink);
      tri([a,b,d-.1],[a,b+.118,d],[a,b,d+.09],pink);
    }
  }
}

function courtLamp(site,ground,{box},store,o){
  const {x,z}=site,y=ground(x,z),iron='#393932';
  const part=(a,h,w,t,d,c=iron)=>box(x+a,y+h,z,w,t,d,0,c);
  part(0,.22,.44,.67,.44);
  part(0,2.54,.125,4.6,.125);
  for(const h of [.55,.71,3.6,4.12])part(0,h,.195,.105,.195);
  if(store&&o)store.add(courtRound(o.x+x,o.z+z,.21,o.y+y-.14,o.y+y+4.86,'smooth',{noGrip:true}));
  for(const side of [-1,1]){
    for(let k=0;k<5;k++)part(side*(.07+.11*k),4.1+.025*k*k,.14,.115+.041*k,.10);
    part(side*.53,4.56,.26,.14,.26);
    part(side*.53,4.83,.29,.43,.29,LANTERN);
    part(side*.53,5.07,.32,.08,.32);
    const id=site.id+'/opal-'+side;
    if(!site.components.some(c=>c.id===id))site.components.push({id,glass:true,lightSource:true,
      light:{kind:'lantern',position:[x+side*.53,y+4.83,z],floor:'outdoor',color:'#ffebbf',control:'dusk',group:'dickson-walk'}});
  }
  part(0,3.69,1.34,.043,.05);
  for(const side of [-1,1]){
    part(side*.36,3.02,.54,1.27,.027,'#245185');
    part(side*.36,2.49,.55,.17,.032,'#dbaa40');
  }
}

// East terminus. UCLA Collections of Photos (June 2018). The flag folds
// and dimensions are visual estimates. Keep the surrounding drive clear.
function courtFlags({x,z},ground,{box,quad},store,o){
  const y=ground(x,z);
  box(x,y+.23,z,1.1,.57,1.1,0,'#c7ae8a');
  box(x,y+9.7,z,.147,19,.147,0,'#aaa8a0');
  box(x,y+19.29,z,.23,.23,.23,0,'#c59e51');
  if(store&&o){
    store.add(courtBox(o.x+x,o.z+z,.55,.55,0,o.y+y-.1,o.y+y+.515,'smooth'));
    store.add(courtRound(o.x+x,o.z+z,.085,o.y+y+.5,o.y+y+19.4,'smooth'));
  }
  for(const h of [19,16.65]){
    const p=(i,j)=>[x-i*.255,y+h-j*.15-.14*Math.sin(i*.54)-i*.024,
      z+.24*Math.sin(i*.8+j*.085)];
    for(let i=0;i<13;i++)for(let j=0;j<13;j++){
      const paint=h===19?(i<5&&j<7?'#2b4364':j%2?'#fff3dc':'#ad4443'):
        j>10?'#ac4543':j===9&&i>=3&&i<10?'#557345':j>=6&&j<9&&i>=4&&i<9?'#774f36':'#eee6cc';
      quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),paint);
    }
  }
}



// UCLA Admissions, uphill from Wilson Plaza, shows three brick flights,
// light coping, terrace balusters and single globes above grass banks.
// https://admission.ucla.edu/sites/default/files/slider-mid/03-janss-steps%402x.jpg
// https://www.asucla.ucla.edu/ucla/ucla-janss-steps
// 87 steps total. OFM 44631299 and 44630165 establish endpoints.
// Division by run, width and riser heights inferred. Fit individual
// courses to loaded grade instead of imposing one fixed campus slope.
function janssWalk({x,z},ground,{box},store,o){
  x+=94; // Recover the Royce origin from the stair site before applying west offsets.
  const grade=ground.pavingBase??ground;
  const buff='#e2caa2',clay=['#ad614a','#b56a50','#ad634e'];
  const part=(u,v,w,d,lo,hi,color)=>{
    box(u,(hi+lo)*.5,v,w,hi-lo,d,0,color);
    if(store&&o)store.add(courtBox(o.x+u,o.z+v,w/2,d/2,0,o.y+lo,o.y+hi,'smooth',{noGrip:true}));
  };
  // Narrow strips follow the transverse slope. Landings share the pavement mesh.
  const runs=[[125.1,110.3,33],[91.5,79.1,27],[75.2,63.3,27]];
  for(const [west,east,n] of runs){
    const pitch=(west-east)/n;
    for(let j=0;j<n;j++){
      const u=x-west+pitch*(j+.5),a=u-pitch/2,b=u+pitch/2;
      for(let k=-2;k<=2;k++){
        const v=z+k*1.28;
        const h=Math.max(grade(a,v),grade(b,v),grade(u,v-.64),grade(u,v+.64))+.108;
        part(u,v,pitch,1.28,h-.45,h,clay[(j+k+3)%3]);
        box(a+.036,h+.002,v,.072,.005,1.28,0,'#d08a68');
      }
      for(const s of [-1,1]){
        const v=z+s*3.5,h=grade(u,v)+(j===0||j===n-1 ? .82 : .5);
        part(u,v,pitch,.59,h-1.07,h,buff);
        box(u,h-.05,v,pitch+.01,.10,.65,0,'#eed9b1');
      }
    }
  }
  // The head of the stairs stays open between two curved returns.
  for(const s of [-1,1]){
    const corners=[[63.3,3.62],[61.8,6.9],[57.4,10.9],[51.8,12.6]];
    for(let j=1;j<corners.length;j++){
      const [a,b]=corners[j-1],[c,d]=corners[j];
      const l=Math.hypot(a-c,d-b),yaw=-Math.atan2(s*(d-b),a-c),n=Math.round(l/.39);
      const p=t=>[x-a+(a-c)*t,z+s*(b+(d-b)*t)];
      for(let m=0;m<n;m++){
        const [u,v]=p((m+.5)/n),y=grade(u,v);
        for(const [w,h,t,r] of [[.2,.56,.89,.2],[.29,.33,.12,.29],[.28,.89,.16,.28],[l/n+.03,1.08,.17,.47],[l/n+.03,.13,.24,.42]])
          box(u,y+h,v,w,t,r,yaw,buff);
        if(o&&store)store.add(courtBox(o.x+u,o.z+v,l/(2*n),.23,yaw,o.y+y-.1,o.y+y+1.165,'smooth',{noGrip:true}));
      }
      const [u,v]=p(0),h=grade(u,v);
      box(u,h+.64,v,.7,1.28,.7,yaw,'#d7b68d');
      box(u,h+1.3,v,.81,.17,.81,yaw,buff);
    }
  }
}


// Wilson Plaza, west from Royce. Same metres and cell ownership as Dickson.
// https://commons.wikimedia.org/wiki/File:UCLA-Wilson_Plaza.jpg
// https://newsletter.alumni.ucla.edu/connect/2019/aug/slider/default.htm
// https://www.anderson.ucla.edu/sites/default/files/images/2017/news-media/downloads/janss-steps-lrg.jpg
// OFM 20261227_080001_pt 14/2801/6540, grass 2936134092, path 309314680,
// 446313000, 446301650, 8106210240, 1281375180. Widths, trunk heights,
// border courses and pier sizes inferred from photos and aerial imagery.
function wilsonPlaza(data,x,z,cell,key){
  const prefix='ucla-royce-south/wilson/';
  const lane=(a,b,c,d,width,style='walk')=>{
    const angle=Math.atan2(d-b,c-a),l=Math.hypot(c-a,d-b),r=width/2;
    const u=Math.cos(angle),v=Math.sin(angle);
    const ring=[[a+v*r,b-u*r],[c+v*r,d-u*r],[c-v*r,d+u*r],[a-v*r,b+u*r]];
    return {ring,paint(ctx){
      ctx.translate(a,b);ctx.rotate(angle);
      ctx.fillStyle=style==='field'?'#c6b79f':'#dbc9b1';
      ctx.fillRect(0,-r,l,width);
      ctx.fillStyle='#bda991';
      for(let j=1;j<4;j++)ctx.fillRect(0,-r+width*j/4-.022,l,.044);
      for(let i=0;i<l;i+=1.48)ctx.fillRect(i,-r,.049,width);
      if(style==='field')return;
      ctx.fillStyle='#aa6852';
      for(const t of [-r,r-.25])ctx.fillRect(0,t,l,.25);
      // Brick transverse panels with pale mortar through the walk.
      for(let i=1.4;i<l;i+=5.92){
        for(const t of [-.43,.43])ctx.fillRect(i+t,-r,.17,width);
        ctx.fillRect(i-.28,-r,.59,width);
        ctx.fillStyle='#d7b599';
        for(let k=1;k<6;k++)ctx.fillRect(i-.28+.099*k,-r,.021,width);
        for(let j=-r;j<r;j+=.25)ctx.fillRect(i-.43,j,1.03,.028);
        ctx.fillStyle='#aa6852';
      }
    }};
  };
  const strips=[
    lane(-250.8,32.5,-250.8,65.6,3.9),lane(-250.8,1.8,-250.8,32.5,3.9),
    lane(-250.8,1.8,-133.1,1.8,3.9),lane(-250.8,65.6,-133.6,65.2,3.8),
    lane(-133.1,1.8,-132.6,32,4.4),lane(-132.6,32,-133.6,65.2,4.4),
    lane(-248.3,10.3,-226.5,61.7,3.15),lane(-251.3,5.3,-248.3,10.3,3.15),
    lane(-226.5,61.7,-226,77.5,3.15),lane(-217.1,1.8,-217.1,65.7,5.9),
    lane(-217.1,65.7,-216.7,75.5,4.1),lane(-216.7,75.5,-216.2,130,4.1),
    lane(-226,77.5,-226,127.9,3.2),lane(-226,98.8,-216.7,99.3,2.8),
    lane(-226,127.9,-221.6,134.9,3.2),lane(-216.2,130,-221.6,134.9,4.1),
    lane(-221.6,134.9,-228.5,137.9,3.9),lane(-228.5,137.9,-234,143,3.9),
    // Leave the Bruin Plaza paving and bear entirely with their owner.
    lane(-355.2,49.8,-250.8,49.8,2.7,'field'),
    lane(-177.1,1.8,-177.1,65.2,5.6),lane(-254.8,32.5,-133.9,32,5.85),
    lane(-133.6,65.2,-134.5,98.8,3.35),lane(-134.5,98.8,-134,139.8,3.35)
  ];
  const cx=-177.1,cz=32.2;
  const octagon=r=>Array.from({length:8},(_,j)=>{
    const t=(j+.5)*Math.PI/4;
    return [cx+r*Math.cos(t),cz+r*Math.sin(t)];
  });
  function outline(ctx,ring){
    ctx.beginPath();
    for(const [u,v] of ring)ctx.lineTo(u,v);
    ctx.closePath();
  }
  strips.push({ring:octagon(8.95),paint(ctx){
    for(const [r,color] of [[8.95,'#ad654c'],[8.7,'#dec6aa'],[8.23,'#af6952'],
      [7.98,'#ddc9ae'],[6.94,'#af6d56'],[6.73,'#e0ceb6'],[3.44,'#a76047'],
      [3.10,'#dfc4a9'],[2.85,'#b67659'],[2.62,'#e5d1b5']]){
      outline(ctx,octagon(r));ctx.fillStyle=color;ctx.fill();
    }
    ctx.translate(cx,cz);ctx.rotate(Math.PI/4);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      ctx.fillStyle=(i+j)%2?'#d8b08f':'#b4755a';
      ctx.fillRect(i*1.13-.54,j*1.13-.54,1.08,1.08);
    }
  }});
  for(const [index,{ring,paint}] of strips.entries()){
    const xs=ring.map(q=>x+q[0]),zs=ring.map(q=>z+q[1]);
    const lo=Math.min(...xs),hi=Math.max(...xs),north=Math.min(...zs),south=Math.max(...zs);
    const plaza={paths:[ring.map(([u,v])=>[x+u,z+v])],surface:'paved',
      component:{id:prefix+'walk-'+index,glass:false,lightSource:false},
      finish(ctx){ctx.save();ctx.translate(x,z);outline(ctx,ring);ctx.clip();paint(ctx);ctx.restore()}};
    for(let i=Math.floor(lo/128);i*128<hi;i++)for(let j=Math.floor(north/128);j*128<south;j++){
      cell(i+','+j).sites.push({kind:'plaza',plaza,x0:Math.max(lo,i*128),x1:Math.min(hi,(i+1)*128),
        z0:Math.max(north,j*128),z1:Math.min(south,(j+1)*128)});
    }
  }
  // Wilson's open turf and walk, leaving named/mapped specimens intact.
  for(const c of data.cells.values())if(c.trees?.length)c.trees=c.trees.filter(([u,v,kind])=>
    kind==='mapped'||kind==='garden'||u<x-253||u>x-130||v<z||v>z+67);
  const crowns=[[-245,10,12],[-224,11,15],[-201,10,11],[-160,10,16],
    [-245,55,15],[-224,56,12],[-202,54,15],[-158,55,16],
    [-224,81,13],[-220.9,92,12],[-221.5,111,17],[-221.6,122,13],
    [-128.6,81,13],[-129.4,92,12],[-129.3,117,15],[-129.8,127,14]];
  for(const [u,v,height] of crowns){
    const part=cell(key(u,v));
    if(!part.trees.some(([a,b])=>Math.hypot(x+u-a,z+v-b)<3.4))
      part.trees.push([x+u,z+v,'garden',{kind:'tree_round_a',height}]);
  }
  // Clipped planting returns as seen below the paired field piers.
  // Preserve the 12 m entry gap and the field-side pedestrian route.
  for(const [first,last] of [[3,26],[39.7,46.1]])for(let d=first;d<=last;d+=1.35){
    const a=-253.66;
    cell(key(a,d)).trees.push([x+a,z+d,'garden',{kind:'shrub',height:1.07+.055*Math.cos(d)}]);
  }
  // Single globes along the low wall at the base of the steps.
  for(const d of [6.6,17.2,46.8,57.4]){
    const u=x-129.3,v=z+d,sites=cell(key(-129.3,d)).sites;
    if(sites.some(s=>s.kind==='lamp'&&Math.hypot(s.x-u,s.z-v)<3))continue;
    const id=prefix+'walk-lamp-'+d;
    sites.push({kind:'lamp',id,x:u,z:v,streetStyle:{pole:'#353631',lampHeight:3.86},
      components:[{id:id+'/iron',glass:false,lightSource:false},
        {id:id+'/globe',glass:true,lightSource:true,light:{kind:'lantern',floor:'outdoor',
          position:null,control:'dusk',group:'wilson'}}]});
  }
  function fixture(a,d,name,draw){
    const id=prefix+name,sites=cell(key(a,d)).sites;
    if(sites.some(s=>s.id===id))return;
    sites.push({id,x:x+a,z:z+d,kind:'monument',type:'wilson',draw,
      components:[{id:id+'/stone',glass:false,lightSource:false}]});
  }
  for(const side of [-1,1]){
    fixture(-254.6,32.5+side*2.74,'field-pier-'+side,wilsonPier);
    fixture(-129.9,32+side*16.7,'bank-'+side,wilsonBank);
  }
}
// Paired brick posts flank the walk in UCLA Alumni's westward view.
// Keep the axis passable and the Annenberg pitch boundary independent.
function wilsonPier({x,z},ground,{box},store,o){
  const y=ground(x,z);
  box(x,y+.09,z,1.47,.45,1.47,0,'#d3bc9c');
  for(let j=0;j<32;j++)box(x,y+.365+j*.1,z,1.25,.101,1.25,0,j%3?'#a95b42':'#b16a51');
  box(x,y+3.55,z,1.43,.14,1.43,0,'#d8c2a2');
  box(x,y+3.67,z,1.52,.10,1.52,0,'#ebd9bb');
  if(store&&o)store.add(courtBox(o.x+x,o.z+z,.735,.735,0,o.y+y-.14,o.y+y+3.72,'smooth',{noGrip:true}));
}
function wilsonBank({x,z},ground,{box},store,o){
  for(let j=-11;j<=11;j++){
    const v=z+j,base=ground(x,v);
    box(x,base+.14,v,.38,.76,.997,0,'#dfc9af');
    box(x,base+.572,v,.46,.104,.997,0,'#f2dab6');
    if(store&&o)store.add(courtBox(o.x+x,o.z+v,.23,.5,0,o.y+base-.24,o.y+base+.624,'smooth',{noGrip:true}));
  }
}
