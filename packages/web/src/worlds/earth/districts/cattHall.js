// Carrie Chapman Catt Hall, Iowa State University. Local axes east/south,
// origin on the south arcade. Dimensions from USGS IA_NorthCentral_2_2020.
// South & east composition from Iowa State University Photographs, ISU
// Library Digital Collections, RS 4/8 ib006i001 and ib006i002 (1998).
// Back and west openings, trim, planting sizes and paving pattern estimated.
// © OpenStreetMap contributors, ODbL 1.0. Building 158023214, stair
// 183322967 and bench ways 1214867686–88. No images or training input.
import {box as solid} from '../../../mechanics/climb/solids.js';

const brick='#9c5036',darkBrick='#733e30',sand='#d4b890',light='#e6d1ab';
const stone='#baa17d',slate='#474d52',wood='#49362d',iron='#343334';
const sill=4.72,eave=16.55;
export function cattHall(data,frame,key){
  const [ax,az]=frame.position(42.027233,-93.648072),ox=ax+197.6,oz=az-63.75;
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.part||h.lift||h.campusArt||h.model||h.authored||h.rim?.length!==1||
      h.size<590||h.size>730||Math.hypot(h.x-ox-1.3,h.z-oz+10)>3)continue;
    const r=h.rim[0];
    if(r.length===4&&[[182.3,-83.9],[215.45,-83.9],[215.45,-63.7],[182.3,-63.7]]
      .every(([a,b])=>r.some(([x,z])=>Math.hypot(x-ax-a,z-az-b)<1)))matches.push([h,cell]);
  }
  if(matches.length!==1)return;
  const [h,owner]=matches[0],world=([x,z])=>[ox+x,oz+z];
  // Recess the actual walkable porch, so upper and lower openings have depth.
  const rim=[[[-15.9,-19.8],[15.9,-19.8],[15.9,0],[9,0],[9,-3.5],
    [-9,-3.5],[-9,0],[-15.9,0]].map(world)];
  Object.assign(h,{rim,x:ox,z:oz-10.8,size:31.8*19.8-18*3.5,name:'Catt Hall',
    anchor:{x:ox,z:oz},shape:'flat',height:eave,levels:4,tiered:true,pitched:false,
    unknown:false,colour:brick,tile:slate,campusArt:{ox,oz,wall,roof,skyline,
      entryId:'isu-catt-south',approach:45,pitch:-.15}});
  const name=data.names.find(([n,x,z])=>n==='Catt Hall'&&Math.hypot(x-h.x,z-h.z)<20);
  if(name)name[6]=rim;
  else data.names.push([h.name,h.x,h.z,true,'building',undefined,rim]);
  const part=data.cells.get(key(ox,oz))||owner;
  part.sites.push({kind:'monument',x:ox,z:oz,draw:plaza,
    ring:[[-9,-3.5],[9,-3.5],[10.5,8],[12,11],[6,16.5],[1,17],[-5,16.4],[-12,11],[-10,8]].map(world)});
  // Remove generated trees only on the plaza and central lawn sightline.
  for(const c of data.cells.values())if(c.trees?.some(([x,z])=>Math.abs(x-ox)<11&&z>=oz&&z<=oz+44))c.trees=c.trees.filter(([x,z,k])=>
    k==='mapped'||z<oz||z>oz+44||Math.abs(x-ox)>(z<oz+17?10:5));
  for(const [a,b,height] of [[176.31,-45.01,14],[210.82,-45.96,15],[203.59,-39.71,9],
    [182.5,-62.07,2.7],[185.61,-60.05,2.5],[210.12,-58.15,2.1],[214.2,-60.28,2.4]]){
    const x=ax+a,z=az+b,c=data.cells.get(key(x,z));
    if(c&&!c.trees.some(([u,v])=>Math.hypot(u-x,v-z)<1.6))
      c.trees.push([x,z,'mapped',{kind:height>10?'tree_twisted_b':'tree_round_a',height}]);
  }
}

function wall(b,{i,x,z,u,v,l,base,box,quad,tri}){
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx);
  const at=(s,y,d)=>[(x+u)/2+dx*s+dz*d,base+y,(z+v)/2+dz*s-dx*d];
  const bar=(s,y,d,w,h,t,c)=>box(...at(s,y,d),w,h,t,yaw,c);
  // Keep the main panes visible after the trim batch drops out.
  const panel=(s,y,d,w,h,c)=>quad(at(s-w/2,y+h/2,d),at(s+w/2,y+h/2,d),
    at(s+w/2,y-h/2,d),at(s-w/2,y-h/2,d),c);
  const tower=i===2||i===6,front=i===4,side=i===1||i===7;
  bar(0,1.78,.035,l,5.72,.21,stone);
  for(let j=0;j<10;j++)bar(0,.16+j*.46,.122,l,.4,.09,j%3===1?'#c5a77d':sand);
  bar(0,4.67,.08,l+.06,.28,.38,light);
  if(i===3||i===5)return;
  bar(0,12.98,.04,l,.16,.26,darkBrick);
  bar(0,16.45,.06,l+.14,.24,.42,wood);
  if(tower||side){
    const n=Math.round(l/.68);
    for(let j=0;j<n;j++)bar(l*((j+.5)/n-.5),15.84,.09,.29,.86,.35,brick);
    bar(0,15.35,.06,l,.12,.27,darkBrick);
  }
  function pane(s,y,w,h,low=false){
    const d=low?.18:.018;
    panel(s,y,d,w+.18,h+.16,low?'#846547':wood);
    panel(s,y,d+.018,w,h,front?'#21262c':low?'#3d4241':'#38404a');
    panel(s,y+h*.32,d+.026,w,.32*h,front?'#303743':'#58606a');
    bar(s,y+h*.15,d+.046,w,.075,.065,wood);
    bar(s,y-h/2-.12,d+.055,w+.32,.13,.21,low?light:sand);
    if(!front){
      for(const sign of [-1,1])bar(s+sign*(w/2+.122),y,d+.025,.096,h+.26,.19,low?sand:darkBrick);
      bar(s,y+h/2+.11,d+.04,w+.32,.14,.18,low?light:darkBrick);
    }
  }
  if(front){
    // Full-height shadow beneath the two open galleries.
    panel(0,9.3,.006,17.98,9,'#57382d');
    panel(0,2.04,.175,17.98,4.5,'#4a392e');
    for(const s of [-6.4,-4.6,4.6,6.4]){
      pane(s,6.65,1.26,2.48);pane(s,11.14,1.26,2.57);
    }
    for(const s of [-1.87,0,1.87])pane(s,11.14,1.23,2.57);
    for(const s of [-1.86,0,1.86]){
      const w=s?1.34:1.78;
      bar(s,6.12,.11,w,2.82,.22,wood);
      panel(s,6.64,.235,w-.23,1.4,'#222930');
      const fan=t=>at(s+w*.48*Math.cos(t),7.51+.69*Math.sin(t),.24);
      for(let j=0;j<8;j++)tri(at(s,7.51,.24),fan(j*Math.PI/8),fan((j+1)*Math.PI/8),'#414347');
    }
    bar(0,6.1,.26,.084,2.81,.08,wood);
    for(const s of [-.13,.13])bar(s,5.87,.31,.055,.46,.08,'#ba9662');
    const {ox,oz}=b.campusArt;
    b.doors.push({x:ox,z:oz-3.5,primary:true,length:1.78,normal:0});
    porch(ox,base,oz,box,tri,quad);
    return;
  }
  const groups=tower?[0]:side?[-6.6,0,6.6]:[-12.4,-6.3,0,6.3,12.4];
  for(const s of groups){
    for(const d of [-.84,.84]){
      pane(s+d,2.56,1.02,2.27,true);
      pane(s+d,6.85,1.31,2.74);
      pane(s+d,11.05,1.31,2.74);
    }
    if(tower)for(const d of [-1.39,0,1.39])pane(s+d,14.23,.99,1.44);
    else if(side)pane(s,14.24,1.12,1.41);
  }
}

function porch(x,y,z,box,tri,quad){
  const p=(a,b,c)=>[x+a,y+b,z+c];
  const block=(a,b,c,w,h,d,t)=>box(...p(a,b,c),w,h,d,0,t);
  block(0,9.02,-1.67,18.1,.37,3.73,wood);
  block(0,8.94,.22,18.1,.11,.18,sand);
  block(0,13.45,-1.67,18.2,.27,3.94,wood);
  block(0,13.64,.24,18.2,.18,.36,darkBrick);
  for(const a of [-8.69,-2.93,2.93,8.69]){
    for(const b of [sill,9.2]){
      block(a,b+2.04,-.17,.57,4.14,.6,brick);
      block(a,b+.13,-.17,.79,.26,.77,sand);
      block(a,b+4.02,-.17,.88,.19,.9,stone);
      block(a,b+3.83,-.17,.71,.19,.75,darkBrick);
    }
  }
  for(const a of [-5.81,0,5.81]){
    block(a,9.96,.03,5.3,.11,.17,'#9a8056');
    for(let j=-9;j<=9;j++)block(a+j*.27,9.57,.03,.066,.76,.066,iron);
  }
  for(const sign of [-1,1]){
    const a=sign*5.55;
    block(sign*8.53,1.9,-.23,.97,5.03,.66,sand);
    block(sign*2.57,1.9,-.23,.97,5.03,.66,sand);
    block(a,4.52,-.13,6.93,.31,.8,light);
    // Segmental openings in the rusticated basement. Visible inner soffit.
    const pt=(j,d,r)=>p(a+(2.51+r)*Math.cos(j*Math.PI/14),
      2.23+(1.25+r)*Math.sin(j*Math.PI/14),d);
    for(let j=0;j<14;j++){
      const a0=pt(j,.1,0),a1=pt(j+1,.1,0);
      quad(a0,a1,pt(j+1,-.62,0),pt(j,-.62,0),stone);
      quad(a0,[a0[0],y+4.38,a0[2]],[a1[0],y+4.38,a1[2]],a1,sand);
      quad(pt(j,.14,0),pt(j,.14,.29),pt(j+1,.14,.29),pt(j+1,.14,0),j%2?stone:light);
    }
  }
}

function skyline(b,cap,triangle){roof(b,cap,{tri:triangle})}
function roof(b,cap,{tri,box}){
  const {ox,oz}=b.campusArt,base=cap-eave;
  const p=(x,y,z)=>[ox+x,base+y,oz+z];
  const face=(a,b,c,d,t)=>{
    tri(a,b,c,t,true);
    if(d)tri(a,c,d,t,true);
  };
  // Hip ridge at survey south -75.4. Two taller corner caps flank a
  // separate shallow porch pitch. The same surfaces draw in the skyline.
  const nw=p(-16.15,eave,-20.1),ne=p(16.15,eave,-20.1);
  const sw=p(-16.15,eave,-3.43),se=p(16.15,eave,-3.43);
  const a=p(-8.25,24.02,-11.65),b1=p(8.25,24.02,-11.65);
  face(nw,a,b1,ne,slate);face(sw,se,b1,a,'#53585d');
  face(nw,sw,a,null,'#373f46');face(ne,b1,se,null,slate);
  face(p(-9,13.74,.45),p(9,13.74,.45),p(9,eave,-3.5),p(-9,eave,-3.5),slate);
  for(const s of [-12.45,12.45]){
    const top=p(s,22.66,-3.62);
    const corners=[[-3.72,-7.38],[-3.72,.29],[3.72,.29],[3.72,-7.38]];
    for(let j=0;j<4;j++){
      const pt=k=>p(s+corners[k][0],17.98,corners[k][1]);
      const low=k=>p(s+corners[k][0],16.54,corners[k][1]);
      face(pt(j),pt((j+1)%4),top,null,j===1?'#565858':slate);
      face(low(j),low((j+1)%4),pt((j+1)%4),pt(j),brick);
    }
    if(box){
      box(...p(s,17.95,-3.55),7.63,.27,7.86,0,wood);
      box(...p(s,23.32,-3.62),.1,1.55,.1,0,iron);
      box(...p(s,23.69,-3.62),.36,.36,.36,0,iron);
      for(let j=-4;j<=4;j++)box(...p(s+j*.74,17.14,.31),.32,.91,.31,0,darkBrick);
    }
  }
  for(const s of [-5.42,0,5.42]){
    const w=s?1.52:2.23,lo=16.25,hi=s?18.64:19.48,peak=s?20.56:22.16;
    const l=p(s-w,hi,-3.95),r=p(s+w,hi,-3.95),top=p(s,peak,-6.7);
    face(l,r,top,null,slate);
    for(const d of [-1,1]){
      const j=p(s+d*w,hi,-7.48);
      face(d>0?r:j,d>0?j:l,top,null,slate);
    }
    if(box){
      box(...p(s,(lo+hi)/2,-5.71),w*2-.16,hi-lo,3.51,0,wood);
      box(...p(s,hi,-4.05),w*2+.1,.16,.43,0,iron);
      for(let j=-1;j<=1;j++){
        const x=s+j*w*.58;
        box(...p(x,(lo+hi)/2,-3.98),w*.46,hi-lo-.39,.21,0,'#364451');
        box(...p(x,(lo+hi)/2,-3.85),w*.49,.075,.08,0,sand);
      }
    }
  }
  return {x:ox,z:oz-9.9,w:16.15,d:10.2,yaw:0,top:base+24.02,height(x,z){
    const u=Math.abs(x-ox),v=z-oz;
    const hip=24.02-7.47*Math.max(0,(u-8.25)/7.9,(-11.65-v)/8.45,(v+11.65)/8.22);
    const tower=Math.max(Math.abs(u-12.45)/3.72,Math.abs(v+3.62)/3.85);
    if(v>-3.5&&u<8.73)return base+13.74+2.81*(.45-v)/3.95;
    return base+Math.max(hip,eave,tower<=1?22.66-4.68*tower:0);
  }};
}

function plaza({x,z},ground,{box,quad},store,offset){
  const floor=ground(x,z)+sill,low=ground(x,z+8);
  function slab(a,b,w,d,y,t,yaw=0){
    const u=x+a,v=z+b,f=Math.min(y-.14,ground(u,v)-.45);
    box(u,(f+y)/2,v,w,y-f,d,yaw,t);
    if(store)store.add(solid(offset.x+u,offset.z+v,w/2,d/2,yaw,-Infinity,offset.y+y,'roof'));
  }
  // Keep both vaults open. Solid treads meet the recessed entrance.
  box(x,floor-.17,z-1.59,18,.34,3.82,0,light);
  if(store)store.add(solid(offset.x+x,offset.z+z-1.59,9,1.91,0,offset.y+floor-.34,offset.y+floor,'roof'));
  slab(0,-.1,4.2,.85,floor,sand);
  const count=24,run=7.7/count;
  for(let j=0;j<count;j++){
    const v=.3+(j+.5)*run,y=floor+(low-floor)*(j+1)/(count+1);
    slab(0,v,4.22,run,y,j%2?sand:light);
    if(j%2===0)for(const sign of [-1,1]){
      const a=sign*2.34;
      slab(a,v+run/2,.48,2*run,y+.68,stone);
      box(x+a,y+.72,z+v+run/2,.56,.11,2*run,0,light);
    }
  }
  // Plaza of Heroines, brick with granite inserts. No fabricated inscriptions.
  const p=(u,v,h=.095)=>[x+u,ground(x+u,z+v)+h,z+v];
  function paving(a,b,c,d,t,h){
    quad(p(a,c,h),p(a,d,h),p(b,d,h),p(b,c,h),t);
  }
  for(let j=0;j<16;j++){
    const v=8+j*.53,w=10-Math.max(0,j-6)*.5;
    for(let i=-w;i<w;i+=1)
      paving(i,i+1,v,v+.53,Math.abs(i+.5)>w-1?'#beb29e':['#a2634d','#ad7259','#985743'][(i+w+2*j)%3]);
  }
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
    paving(i*.91-.44,i*.91+.44,11.8+j*.91,12.68+j*.91,i||j?'#b4a38f':'#897d70',.135);
  for(const path of [[[192.98,-48.25],[195.66,-47.39],[198.69,-47.2],[201.3,-47.58],[203.2,-48.32]],
    [[189.21,-63.7],[188.32,-61.86],[187.68,-59.21],[187.84,-56.92]],
    [[206.45,-63.71],[207.12,-62.27],[207.83,-60.07],[208.32,-57.13]]]){
    for(let j=1;j<path.length;j++){
      const [a,b]=path[j-1],[u,v]=path[j],s=(a+u)/2-197.6,r=(b+v)/2+63.75;
      slab(s,r,Math.hypot(u-a,v-b),.55,ground(x+s,z+r)+.45,'#afa597',Math.atan2(b-v,u-a));
    }
  }
}
