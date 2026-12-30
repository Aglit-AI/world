import {stanfordOval} from './stanfordOval.js';
import {bindVisitSlab} from '../../../../../berkeley/terrain.js';
import {addBench} from '../../../benches.js';
import {quadElevation,sideClerestory} from './stanfordGlass.js';
import {cantor} from '../../../../../berkeley/cantorLobby.js';
export {cantorFront} from '../../../../../berkeley/cantorLobby.js';
import {box as contact,round as circleContact} from '../../../../../mechanics/climb/solids.js';
import {t} from '../../../../../i18n.js';
import {surface} from '../berkeley/campusMasonry.js';
import {G} from '../../../../../core.js';
import {installLifts,liftMounts} from '../../../../../berkeley/libraryLifts.js';
import {handmade} from '../../../../../berkeley/handmade.js';
// Stanford Main Quad, matched against the streamed building outlines.
// Facade proportions and materials from Stanford's architectural history:
// https://orsl.stanford.edu/memorial-church-history
// https://web.stanford.edu/~siegelr/stanford/memchu.html
// https://med.stanford.edu/content/dam/sm/ctsurgery/documents/2019/sandstone-and-tile-2019.pdf
// The post-earthquake church has no tall clock spire. The mosaic here
// is an original geometric interpretation, rendered with the block mesh.
const stone='#e4b881',cream='#f5d9ab',clay='#ba563c',shade='#71493a';
const gold='#edb84e',walkHeight=8.1;

// OpenFreeMap 14/2631/6352 footway 89637170, steps 3073827080;
// 14/2632/6352 steps 5803370700. Run is mapped. Rises and tread
// divisions are visual estimates. Use the same top for feet and stone.
function outside(kit,origin,dx,dz){
  const {p,band,yaw}=surface(...origin,dx,dz,kit);
  const block=(a,y,d,w,h,depth,tint)=>{
    band(a,y,d,w,h,depth,tint);
    if(!kit.store||!kit.offset)return;
    const [x,,z]=p(a,y,d),o=kit.offset;
    kit.store.add(contact(o.x+x,o.z+z,w/2,depth/2,yaw,o.y+y-h/2,o.y+y+h/2,'smooth'));
  };
  return {p,band,block,yaw};
}
function stoop({block},base,width,run,landing,count,rise){
  const step=(run-landing)/count;
  for(let i=0;i<count;i++){
    const h=rise*(i+1)/count,d=run-(i+.5)*step;
    block(0,base+h/2-.18,d,width,h+.36,step,i%3===1?'#baaf9d':'#c6baa7');
  }
  block(0,base+rise/2-.18,landing/2,width,rise+.36,landing,'#d1c5b3');
}

// Follow the existing ground mesh. These are paved exterior approaches,
// never routing links or surveyed slopes. Split the same outline at every
// streamed 128 m cell so a seam cannot remove the far end of the path.
function approachPaving(data,point,outline,id){
  const ring=outline.map(([u,v])=>point(u,v));
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
  const left=Math.min(...xs),right=Math.max(...xs),near=Math.min(...zs),far=Math.max(...zs);
  const plaza={paths:[ring],surface:'paved',component:{id,glass:false,lightSource:false}};
  for(let i=Math.floor(left/128);128*i<right;i++)for(let j=Math.floor(near/128);128*j<far;j++){
    const key=i+','+j;
    let part=data.cells.get(key);
    // An otherwise empty neighbor can still contain the far end of the
    // paving. Use the same bare tile-cell fields as the street decoder.
    if(!part){
      part={houses:[],roads:[],rails:[],trees:[],sites:[]};
      data.cells.set(key,part);
    }
    if(!part.sites)continue;
    part.sites.push({kind:'plaza',plaza,x0:Math.max(left,128*i),x1:Math.min(right,128*i+128),
      z0:Math.max(near,128*j),z1:Math.min(far,128*j+128)});
    // Remove only generated trunks within the new paving. Preserve mapped
    // trees for review if survey and site plan disagree.
    if(part.trees?.length)part.trees=part.trees.filter(([x,z,kind])=>{
      if(kind==='mapped'||x<left||x>right||z<near||z>far)return true;
      let inside=false;
      for(let n=0,k=ring.length-1;n<ring.length;k=n++){
        const [a,b]=ring[n],[c,d]=ring[k];
        if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside;
      }
      return !inside;
    });
  }
}

export function stanford(data,frame){
  stanfordOval(data,frame,approachPaving);
  cantor(data,frame,approachPaving);
  const [cx,cz]=frame.position(37.426918,-122.170506);
  const [fx,fz]=frame.position(37.427163,-122.170360);
  const [qx,qz]=frame.position(37.427487,-122.170262);
  const shells=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!h.lift&&!h.part&&!h.campusArt&&!h.authored&&!h.model&&h.size>600&&Math.hypot(h.x-cx,h.z-cz)<210)shells.push(h);
  }
  const church=shells.find(h=>h.size<4000&&Math.hypot(h.x-cx,h.z-cz)<22&&
    h.rim[0].length>=12); // A tenant or library can supply the POI label. Check the actual facade below.
  if(!church)return;
  const ring=church.rim[0];
  const edge=ring.findIndex(([x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z);
    return l>21&&l<30&&u>x&&Math.hypot((x+u)/2-fx,(z+v)/2-fz)<5;
  });
  if(edge<0)return;
  const [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length],length=Math.hypot(u-x,v-z);
  const door={x:(x+u)/2,z:(z+v)/2,dx:(u-x)/length,dz:(v-z)/length,length};
  // Some tiles put the entire church inside the adjacent quad building.
  // Share one ground datum and stack the upper nave above its arcade.
  const courtyard=(r,j)=>{
    if(!j||r.length!==4)return false;
    const tx=r.reduce((a,p)=>a+p[0]/4,0),tz=r.reduce((a,p)=>a+p[1]/4,0);
    return Math.hypot(tx-qx,tz-qz)<6&&r.every(([a,b])=>Math.hypot(a-tx,b-tz)>80);
  };
  const main=shells.find(h=>h.size>20000&&h.rim.some(courtyard));
  const common={colour:stone,tile:clay,shape:'flat',unknown:false,anchor:{x:door.x,z:door.z},
    pitched:false,tiered:true,metadata:{'building:material':'sandstone'}};
  let mapAt,entry;
  if(main){
    Object.assign(main,common,{name:'Main Quad',height:walkHeight,levels:1,
      campusArt:{door,drawElevation:quadElevation,wall:quadWall}});
    // Load both parts as one unit. The map can split them at a block edge.
    let from,to;
    for(const cell of data.cells.values()){
      if(cell.houses.includes(church))from=cell.houses;
      if(cell.houses.includes(main))to=cell.houses;
    }
    if(from!==to){from.splice(from.indexOf(church),1);to.push(church)}
    const court=main.rim.find(courtyard);
    const courtPlan=court.slice();
    gallery(to,court,common,door);
    entry=northDoors(door);
    entry.east=eastDoors(door,entry);
    mapAt=sanctuary(court,to,common,door,entry);
    if(mapAt){
      classWalk(data,door);
      northPassage(data,main,court,to,common,door);
      buildingTenArcade(data,main,to,common,door);
      if(cutEast(main,to,door,common))entry.connectEast();
      anthropologyBay(main,door,data);
      physicsHip(main,door);
      // OSM 31705924 and 696250799. Only the eastern branch connects
      // through the wall. The approach profile follows local terrain.
      const local=(a,d)=>[door.x+a*door.dx-d*door.dz,door.z+a*door.dz+d*door.dx];
      approachPaving(data,local,[
        [25.724,49.839],[25.476,51.561],[13.877,49.867],[13.754,48.131]
      ],'stanford-memorial-north/east/approach');
      approachPaving(data,local,[
        [-31.003,44.71],[-29.997,43.29],[-23.205,48.231],[-24.801,48.922]
      ],'stanford-memorial-north/west/approach');
    }
    gardens(data,qx,qz,courtPlan,door);
  }
  Object.assign(church,common,{name:'Memorial Church',height:16.6,lift:main?walkHeight:0,
    levels:2,campusArt:{door,edge,mapAt,tickEntry:mapAt?(u,v)=>{entry.tickEntry(u,v);entry.east.tick(u,v)}:null,fixtures:true,drawElevation:churchElevation,art:{id:'stanford-memorial-mosaic',x:door.x+door.dz*6,z:door.z-door.dx*6,radius:2.4},entryId:"stanford-memorial-north",approach:36,pitch:-.23,roof:nave,skyline:naveSky,wall:churchWall}});
}

// First stretch of the class walk outside Memorial Church.
// https://view.publitas.com/stanford-undergrad/approaching-stanford-student-handbook-2026/page/14
// https://orsl.stanford.edu/sites/g/files/sbiybj15891/files/media/file/memchuself-guidedtourfy23.docx.pdf#page=1
// Later plate used for the border motif only. Pitch and lettering estimated.
// https://www.wisdomportal.com/Numbers-96/Number96-Preface.html
function classWalk({cells},door){
  const {dx,dz}=door;
  for(let year=1892;year<=1900;year++){
    const u=(1896-year)*.89;
    const x=door.x+u*dx+2.46*dz,z=door.z+u*dz-2.46*dx;
    const sites=cells.get(Math.floor(x/128)+','+Math.floor(z/128))?.sites;
    const id='stanford-main-quad/class-'+year;
    if(!sites||sites.some(s=>s.id===id))continue;
    sites.push({id,x,z,dx,dz,year,kind:'monument',type:'classPlate',draw:classPlate,
      components:[{id,glass:false,lightSource:false}]});
  }
}

// Follow the paved walk underfoot. Read left to right facing the church.
// Cast edging and numerals share the paving contact, with no new step.
function classPlate({x,z,dx,dz,year},ground,{quad}){
  // pavement.js raises the remote path 82 mm above its terrain datum.
  const paving=ground.pavingBase??ground;
  const point=(a,b,h)=>{
    const u=x-a*dx-b*dz,v=z-a*dz+b*dx;
    return [u,paving(u,v)+.082+(h-.038)+.007,v];
  };
  const brass='#e3bc79',patina=['#795536','#785335','#695039'][year%3];
  function diamond(r,h){
    return [[0,r],[-r,0],[0,-r],[r,0]].map(([a,b])=>point(a,b,h));
  }
  const bottom=diamond(.437,-.015),edge=diamond(.437,.038),lip=diamond(.425,.041);
  const rim=diamond(.405,.041),field=diamond(.395,.038);
  const square=[[-1,1],[-1,-1],[1,-1],[1,1]].map(([a,b])=>point(a*.1975,b*.1975,.038));
  const centre=[[-1,1],[-1,-1],[1,-1],[1,1]].map(([a,b])=>point(a*.18,b*.18,.038));
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    for(const [outer,inner,color] of [[bottom,edge,'#483623'],[edge,lip,'#916039'],
      [lip,rim,brass],[rim,field,'#9b7047'],[square,centre,brass]]){
      quad(outer[i],outer[j],inner[j],inner[i],color);
    }
  }
  // Join the points of the diamond to the inscribed square.
  for(let i=0;i<4;i++){
    const j=(i+3)%4;
    const mid=point(([0,-1,0,1])[i]*.1975,([1,0,-1,0])[i]*.1975,.038);
    quad(field[i],square[i],mid,square[j],patina);
  }
  quad(...centre,patina);
  // Paired strokes in local letter space. Round bowls narrow at the crown.
  function numeral(n,offset){
    const sign=n===9?-1:1;
    const at=(u,v)=>point(offset+sign*u*.061,sign*v*.061,.043);
    function bowl(y,ry){
      const arc=(i,inset)=>{
        const t=i*Math.PI/9;
        return at(Math.cos(t)*(1-inset*.52),y+Math.sin(t)*(ry-inset*.26));
      };
      for(let i=0;i<18;i++)quad(arc(i,0),arc(i+1,0),arc(i+1,1),arc(i,1),brass);
    }
    function stroke(...path){
      for(let i=1;i<path.length;i++){
        const [a,b]=path[i-1],[c,d]=path[i],k=.19/Math.hypot(c-a,d-b);
        const u=(b-d)*k,v=(c-a)*k;
        quad(at(a-u,b-v),at(c-u,d-v),at(c+u,d+v),at(a+u,b+v),brass);
      }
    }
    if(n===0)bowl(0,2.14);
    if(n===2)stroke([-.83,1.18],[-.69,1.72],[0,1.98],[.68,1.74],[.8,1.05],[.58,.38],[-.83,-1.87],[.84,-1.87],[.84,-1.38]);
    if(n===3)stroke([-.85,1.52],[-.37,1.94],[.38,1.88],[.8,1.36],[.62,.56],[-.28,.09],[.61,-.32],[.84,-1.01],[.47,-1.77],[-.25,-1.99],[-.88,-1.53]);
    if(n===4){
      stroke([.42,-2],[.42,2],[-.89,-.68],[1,-.68]);
      stroke([-.13,-1.98],[.98,-1.98]);
    }
    if(n===5)stroke([.86,1.88],[-.65,1.88],[-.8,.17],[.07,.47],[.74,.06],[.82,-1.05],[.43,-1.74],[-.28,-1.96],[-.84,-1.53]);
    if(n===6||n===9){
      bowl(-.94,1.21);
      stroke([-.8,-.85],[-.76,.4],[-.54,1.29],[.04,1.92],[.6,1.88],[.8,1.58]);
    }
    if(n===7)stroke([-.86,1.37],[-.86,1.9],[.9,1.9],[-.35,-1.96]);
    if(n===8){bowl(1,.99);bowl(-1,1.1)}
  }
  numeral(Math.floor(year/10)%10,-.084);
  numeral(year%10,.084);
}

// OpenFreeMap z14/2631/6352 island centres. Campus-relative planting
// offsets and mature heights are estimates from the 17 Oct 2025 survey.
// https://trees.stanford.edu/treewalks/innerquadtrees-2025-10-17.pdf
// 01-060-1 and Siegel IMG_2151. The whole plaza uses a single
// coursing origin. Paint on the existing pavement, never a raised mesh.
function quadPavers(cells,court,door,beds,qx,qz){
  const {x,z,dx,dz}=door;
  const local=([u,v])=>[(u-x)*dx+(v-z)*dz,(v-z)*dx-(u-x)*dz];
  const points=court.map(local);
  const left=Math.max(...points.filter(p=>p[0]<0).map(p=>p[0]))+3.2;
  const right=Math.min(...points.filter(p=>p[0]>0).map(p=>p[0]))-3.2;
  const near=Math.min(...points.filter(p=>p[1]>-30).map(p=>p[1]))-3.2;
  const far=Math.max(...points.filter(p=>p[1]<-30).map(p=>p[1]))+3.2;
  if(!(right-left>155&&right-left<183&&near-far>58&&near-far<78))return;
  const field=[[left,far],[right,far],[right,near],[left,near]]
    .map(([a,b])=>[x+a*dx-b*dz,z+a*dz+b*dx]);
  const holes=beds.map(([a,b,r])=>Array.from({length:36},(_,j)=>{
    const t=-j*Math.PI/18;
    return [qx+a+(r-.1)*Math.cos(t),qz+b+(r-.1)*Math.sin(t)];
  }));
  if(holes.some(r=>r.some(pt=>{
    const [a,b]=local(pt);
    return a<left||a>right||b<far||b>near;
  })))return;
  const paths=[field,...holes];
  const plaza={paths,surface:'paved',component:{id:'stanford-main-quad/brick-field',glass:false,lightSource:false},
    finish(ctx){
      ctx.save();ctx.beginPath();
      for(const ring of paths){
        ctx.moveTo(...ring[0]);
        for(let j=1;j<ring.length;j++)ctx.lineTo(...ring[j]);
        ctx.closePath();
      }
      ctx.clip('evenodd');
      ctx.translate(x,z);ctx.rotate(Math.atan2(dz,dx));
      // At 2.5 texels/m individual brick joints are subpixel. Average
      // adjacent units into broken bonds and retain the native road grain.
      ctx.fillStyle='#c1a18d';ctx.fillRect(left,far,right-left,near-far);
      const step=.80;
      ctx.beginPath();
      for(let row=Math.floor(far/step);row*step<near;row++){
        const y=row*step;
        ctx.moveTo(left,y);ctx.lineTo(right,y);
      }
      ctx.lineWidth=.068;ctx.lineCap='butt';ctx.strokeStyle='#966f59';ctx.stroke();
      // One dashed segment per column instead of thousands of tiny paths.
      ctx.beginPath();ctx.setLineDash([step,step]);
      for(let j=Math.floor(left/step);j*step<right;j++){
        ctx.moveTo(j*step,(2*Math.floor(far/(2*step))-2+(j&1))*step);
        ctx.lineTo(j*step,near);
      }
      ctx.stroke();
      ctx.restore();
    }};
  const xs=field.map(p=>p[0]),zs=field.map(p=>p[1]);
  const a=Math.min(...xs),b=Math.max(...xs),u=Math.min(...zs),v=Math.max(...zs);
  for(let i=Math.floor(a/128);128*i<b;i++)for(let j=Math.floor(u/128);128*j<v;j++){
    const sites=cells.get(i+','+j)?.sites;
    if(sites&&!sites.some(s=>s.plaza?.component?.id===plaza.component.id))
      sites.push({kind:'plaza',plaza,x0:Math.max(a,i*128),x1:Math.min(b,i*128+128),
        z0:Math.max(u,j*128),z1:Math.min(v,j*128+128)});
  }
}

function gardens({cells,mask},qx,qz,courtPlan,door){
  // Patel, Inner Quad 2025-10-17 p1. Visual fits only, never survey tags.
  const fan='fanPalm',date='featherPalm',A='tree_round_a',B='tree_round_b',C='tree_round_c';
  const forms={
    robusta:[fan,.84],filifera:[fan,1.12],fortunei:[fan,.65],armata:[fan,.81],
    canariensis:[date,1.2],butia:[date,.8],
    flame:[B,.94,'#63934e',true],laurel:[A,.78,'#456d43'],
    bottle:[C,.68,'#739653'],jacaranda:[A,1.2,'#7b9e5c',true],
    tuscarora:[C,.52,'#64804e',true],magnolia:[B,.84,'#456638'],
    camphor:[A,1.19,'#4e804a'],japonica:[C,.46,'#315c3a'],
    pomegranate:[A,.49,'#819d50',true],discolor:[B,.31,'#7f9b64',true],
    floss:[A,.93,'#789e5d',true],viburnum:[C,.52,'#50784b'],
    sasanqua:[C,.45,'#416941']
  };
  // OSM 30775532,35,40,42 / 34,36,39,41. North 8–5 then south 4–1.
  const beds=[
    [-61.24,-32.22,8.34,[[0,-4,'robusta',17],[2,5,'canariensis',12],[-3,-2,'flame',8],[-5,2,'laurel',5]]],
    [-18.11,-19.62,8.33,[[-2,3,'filifera',16],[.5,0,'filifera',8],[4.8,-2,'bottle',6],[3,1.7,'jacaranda',7],[-3,5.6,'tuscarora',4]]],
    [25.94,-8.51,8.87,[[2,-6,'filifera',18],[-3,-3,'canariensis',14],[3,1,'filifera',13],[-2,5.5,'fortunei',7],[6,-2,'camphor',8],[-3.4,3,'magnolia',6]]],
    [68.5,3.1,8.48,[[-3,3,'filifera',11],[0,0,'filifera',17],[-5,-1,'filifera',16],[-3,-5,'butia',6],[3,2,'pomegranate',4],[2,-1,'japonica',3]]],
    [-68.62,-2.14,8.35,[[-2,-3,'filifera',18],[-4,2,'filifera',15],[5,1,'canariensis',13],[2,4,'floss',6],[-3,5,'discolor',2.5]]],
    [-25.83,8.98,8.45,[[-1,-6,'robusta',17],[-5,1,'canariensis',11],[0,4,'viburnum',3]]],
    [17.79,20.3,8.28,[[0,0,'filifera',18],[-4,-3,'flame',9],[-3,3,'bottle',6],[4,2,'armata',5]]],
    [61.75,31.47,9.5,[[4,.5,'canariensis',13],[-5,-2,'butia',7],[-1,-5,'laurel',5],[0,0,'sasanqua',3]]]
  ];
  quadPavers(cells,courtPlan,door,beds,qx,qz);
  // The 2025 guide marks lampposts and floodlights alike. Use just
  // the nearest marked position per island to the pedestrian axes
  // (OSM 1171322649, 31705913, 696250798). Type remains provisional.
  // Never infer a second source from a lit palm or a pool on the wall.
  const marks=[[-.65,-.65],[.65,-.65],[-.65,.65],[.65,.65]];
  const selected=[2,1,0,2,1,3,2,1]; // island 8 down to 1
  const lights=beds.map(([u,v,r],i)=>{
    const [a,b]=marks[selected[i]];
    return [qx+u+r*(a*cos-b*sin),qz+v+r*(a*sin+b*cos)];
  });
  for(const cell of cells.values()){
    if(cell.trees?.length)cell.trees=cell.trees.filter(([x,z,kind])=>
      kind==='mapped'||Math.abs(x-qx)>85||Math.abs(z-qz)>55||
      !beds.some(([u,v,r])=>(x-qx-u)**2+(z-qz-v)**2<r*r));
  }
  const at=(x,z)=>cells.get(Math.floor(x/128)+','+Math.floor(z/128));
  beds.forEach(([u,v,r,plants],i)=>{
    for(const [a,b,key,height] of plants){
      const x=qx+u+a*cos-b*sin,z=qz+v+a*sin+b*cos;
      const [lx,lz]=lights[i],cell=at(x,z);
      if(!cell?.trees||(x-lx)**2+(z-lz)**2<3)continue;
      const nearby=new Set([at(x-1.2,z-1.2),at(x+1.2,z-1.2),at(x-1.2,z+1.2),at(x+1.2,z+1.2)]);
      if([...nearby].some(c=>c?.trees?.some(([tx,tz])=>(tx-x)**2+(tz-z)**2<1.44)))continue;
      const [kind,spread,tint,deciduous]=forms[key];
      const rise=(height+.085)/(kind===B?9.18:kind===C?6.76:7.02);
      cell.trees.push([x,z,'garden',{kind,height,spread,...(tint?{rise,tint}:{}),
        leaf_cycle:deciduous?'deciduous':'evergreen'}]);
    }
  });
  // The raised edges frame the walk in both directions. Keep the existing
  // eight mapped beds, original lamp positions and paths, including the
  // clear axis from 37.427490,-122.170250 to Memorial Church.
  beds.forEach(([u,v,r],i)=>{
    const x=qx+u,z=qz+v,sites=at(x,z)?.sites;
    if(!sites)return;
    const id='stanford-main-quad/island-'+(8-i)+'/rim';
    if(sites.some(site=>site.id===id))return;
    sites.push({id,kind:'monument',type:'quadPlanter',x,z,r,i,draw:drawQuadPlanter,
      components:[{id,glass:false,lightSource:false}]});
    if(i===2&&mask){
      // Concrete seat pad, not the rest of the planted circle.
      const prior=mask.paving;
      mask.paving=(a,b)=>(a-x)**2+(b-z)**2<=1.32**2||!!prior?.(a,b);
    }
  });
  // At most eight across the entire Quad, even across cell seams.
  // Leave the shared renderer’s per-block culling and light cap intact.
  for(const i of [2,1,6,5,7,3,0,4]){
    const j=selected[i],[x,z]=lights[i],sites=at(x,z)?.sites;
    if(!sites)continue;
    // The exclusion radius can cross either edge of a streamed cell.
    const nearby=new Set([at(x-5.8,z-5.8),at(x+5.8,z-5.8),
      at(x-5.8,z+5.8),at(x+5.8,z+5.8)]);
    if([...nearby].some(cell=>cell?.sites?.some(s=>
      s.kind==='lamp'&&(s.x-x)**2+(s.z-z)**2<5.8**2)))continue;
    const id='stanford-main-quad/island-'+(8-i)+'/light-'+j;
    sites.push({kind:'lamp',x,z,streetStyle:{pole:'#38413c',lampHeight:3.8},
      components:[{id:id+'/housing',glass:false,lightSource:false},
        {id:id+'/diffuser',glass:null,lightSource:true}]});
  }
}

// https://web.stanford.edu/~siegelr/stanford/quad/quad.html
// IMG_2151 quad-1: pale continuous perimeter, eased coping against paving.
// IMG_2153 sombrero-1: segmented round seat, tapered back and radial legs.
// https://trees.stanford.edu/treewalks/innerquadtrees-2025-10-17.pdf p1
// Fingado Memorial Bench (1931) is in the centre of island 6. Dimensions,
// cast stone colour, support count and coping rise are photo estimates.
function drawQuadPlanter({x,z,r,i},ground,{quad,tri,box,parent,addBench},store,o){
  const tau=2*Math.PI,n=36,half=Math.PI/n;
  const color=['#d3b997','#dcc5a3','#dbc09c','#d8bf9f'];
  const radius=r-.13,theta=j=>j*tau/n;
  // Share each endpoint with the next stone, sampling both sides at the
  // same ground height. No disk across the planting and no hidden wall.
  const joint=j=>{
    const c=Math.cos(theta(j)),s=Math.sin(theta(j)),y=ground(x+radius*c,z+radius*s);
    return [[r,-.09],[r,.138],[r-.025,.165],[r-.235,.165],[r-.26,.138],[r-.26,-.09]]
      .map(([d,h])=>[x+c*d,y+h,z+s*d]);
  };
  let a=joint(0);
  for(let j=0;j<n;j++){
    const b=joint((j+1)%n),angle=theta(j+.5);
    const tone=color[(i+j)%4];
    for(let k=0;k<5;k++)quad(a[k],a[k+1],b[k+1],b[k],k===2?tone:k===1||k===3?'#e7cfaf':'#bfa486');
    if(o&&store){
      // Local +z runs from joint a to joint b. Use the same end
      // elevations for the walking contact as the top face.
      const d=radius*Math.cos(half),top=a[2][1],rise=b[2][1]-top;
      store.add(contact(o.x+x+d*Math.cos(angle),o.z+z+d*Math.sin(angle),
        .13,radius*Math.sin(half),-angle,o.y+top-.255,o.y+top,
        'smooth',{noGrip:true,tilt:rise,thick:.255}));
    }
    a=b;
  }
  // Individual evergreen sprays. Fold along the midrib, then bend
  // outer blades downward. Clivia has opposed ranks rather than a spiral.
  // Ponytail, cabbage tree and tree beargrass. Taper the swollen base
  // separately from the stem. Leave the open bench island untouched.
  // Patel 2025 p1: COau on the north side of 7 and near the
  // centre of 5. Keep the Fingado bench island free of new stems.
  const tuft=[ [4,-3,2.1,.47,1,.025],[0,-5,3.3,.19,1.12,.052],null,
    [-1.24,1.14,2.87,.18,1.07,.05],null,
    [0,0,3.2,.2,1.12,.052],[0,-4,3.65,.27,1.24,.028],null ][i];
  if(tuft){
    const [u,v,h,foot,l,w]=tuft,X=x+u*cos-v*sin,Z=z+u*sin+v*cos,Y=ground(X,Z);
    const p=(a,d,y,f=0)=>[X+d*Math.cos(a)-f*Math.sin(a),Y+y,Z+d*Math.sin(a)+f*Math.cos(a)];
    for(let j=0;j<8;j++){
      const a=j*tau/8,b=(j+1)*tau/8;
      for(const [lo,hi,d,e] of [[-.12,.54,foot,.15],[.54,h,.15,.105]])
        quad(p(a,d,lo),p(a,e,hi),p(b,e,hi),p(b,d,lo),j%2?'#897863':'#948475');
    }
    if(o&&store){
      store.add(circleContact(o.x+X,o.z+Z,foot,o.y+Y-.12,o.y+Y+.54,'smooth',{noGrip:true}));
      store.add(circleContact(o.x+X,o.z+Z,.15,o.y+Y+.54,o.y+Y+h,'smooth',{noGrip:true}));
    }
    for(let j=0;j<44;j++){
      const a=j*2.4,t=j/44,d=l*(1-.62*t),lift=h+l*(.17+.63*t);
      const tone=j%2?'#69864a':'#849e5a';
      const left=p(a,d*.57,lift,-w),right=p(a,d*.57,lift,w);
      tri(p(a,.04,h-.05),right,left,tone);
      tri(left,right,p(a,d,lift-l*(1-t)*((i===5||i===1||i===3)?.5:1.17)),tone);
    }
  }
  // Inner Quad 2025-10-17 p1. Low spreading evergreen mats, with
  // opposed-leaf runners in the NW sector of 2. Keep each rim exposed.
  if(i<4||i===5||i===6){
    const origin=(a,b)=>[x+a*cos-b*sin,z+a*sin+b*cos];
    // Same fixture quadrants as gardens(). Keep both lamp and coping clear.
    const lamp=(i===1||i===5?1:-1)*r*.65;
    const lampZ=(i===1||i===2?-1:1)*r*.65;
    for(let j=0;j<32;j++){
      const start=tau*(j+.5)/32;
      const extent=1+Number(Math.sin(3*start+i)>.04)+Number(Math.cos(2*start-i)>.66);
      for(let k=0;k<extent;k++){
        const t=start+.083*k+.018*Math.sin(4*j+i);
        const depth=r-1.43-k*1.13+.18*Math.sin(j*1.4+i);
        const a=depth*Math.cos(t),b=depth*Math.sin(t);
        if(Math.hypot(a-lamp,b-lampZ)<1.42)continue;
        // Mapped east jasmine crescent only on 6. Leave entry from
        // both north and south open to the central stone seat.
        if(i===2&&(a<4.8||Math.abs(b)>3.85))continue;
        const jasmine=i===2||(i===6&&a<0&&b<0);
        const juniper=i===1&&a< -2.5&&Math.abs(b)<2.8;
        const escallonia=i===1&&b< -5.6&&Math.abs(a)<3.5;
        const [X,Z]=origin(a,b),Y=ground(X,Z);
        const height=(escallonia ? .88 : juniper ? .55 : jasmine ? .47 : .29)+.074*Math.cos(1.4*j+k);
        const hub=[X,Y+height,Z],ring=[];
        for(let h=0;h<8;h++){
          const d=t+h*tau/8,rad=.85+.07*Math.cos(j+h);
          const [U,V]=origin(a+rad*Math.cos(d),b+rad*Math.sin(d));
          ring.push([U,ground(U,V)+.042,V]);
        }
        for(let h=0;h<8;h++){
          const A=ring[h],B=ring[(h+1)%8];
          tri(hub,B,A,(juniper?['#395746','#46664d','#4d7157']:escallonia?['#315b38','#406842','#4f743f']:jasmine?['#34593b','#41683c','#537b47']:['#537241','#678745','#476839'])[(j+k+h)%3]);
          const stem=d=>hub.map((v,n)=>v*(1-d)+A[n]*d);
          for(const sign of [-1,1]){
            const d=.29+.054*(h%4)+(jasmine?0:sign*.085);
            const base=stem(d),tip=stem(d+.21),mid=stem(d+.12);
            const u=sign*(A[2]-Z),v=sign*(X-A[0]);
            tip[0]+=u*.13;tip[2]+=v*.13;tip[1]+=.13;
            mid[0]+=u*.16;mid[2]+=v*.16;mid[1]+=.092;
            if(juniper){
              // Short spreading branchlets in flattened sprays.
              tip[0]+=u*.21;tip[2]+=v*.21;
              for(const side of [-1,1]){
                const fork=tip.map((q,n)=>.6*q+.4*base[n]);
                fork[0]+=side*v*.16;fork[2]-=side*u*.16;fork[1]+=.06;
                tri(mid,fork,tip,'#53775f');
              }
            }
            const tint=juniper?'#608366':escallonia?'#70914d':jasmine?'#688e4b':'#799451';
            if(sign>0)tri(base,tip,mid,tint);else tri(base,mid,tip,tint);
          }
        }
      }
    }
  }
  const sprays={
    aloe:[17,.64,.74,.086,.22,'#64946e','#487854'],
    agave:[19,.83,1,.122,.04,'#86a7a2','#587e78'],
    agapanthus:[15,.59,.69,.034,.32,'#638743','#456b37'],
    clivia:[10,.46,.54,.054,.29,'#416e39','#34582f'],
    flax:[14,.72,1.26,.055,.19,'#857751','#625e43'],
    cycad:[22,.86,.64,.075,.13,'#487047','#284d36']
  };
  const groups=[
    // CYre (Cycas revoluta) across the northern rim of 8, 6, 5.
    [[-1.7,-5.8,'cycad'],[1.6,-5.55,'cycad']],[[-4,3,'aloe']],
    [[-2.3,-5.5,'cycad']],[[.5,-5.7,'cycad'],[2.8,-5,'cycad']],
    [[-5,-1,'aloe']],
    [[4,-3,'agave'],[-5,-2,'flax'],[2,5,'cycad'],
     [-2.6,.6,'agapanthus'],[-1.2,1.7,'agapanthus'],[1,1.8,'agapanthus'],[2.5,.7,'agapanthus']],
    [[5,0,'aloe']],[[3,5,'clivia']]
  ];
  for(const [u,v,key] of groups[i]){
    const [count,length,h,w,dip,lit,dark]=sprays[key];
    // Single mapped cycad crowns. Each stiff frond carries paired
    // tapered leaflet sprays, unlike the solid agave blades below.
    if(i<4&&key==='cycad'){
      const px=x+u*cos-v*sin,pz=z+u*sin+v*cos,Y=ground(px,pz);
      for(let j=0;j<18;j++){
        const t=j/18,c=Math.cos(j*2.4),s=Math.sin(j*2.4);
        const pt=(f,a)=>[px+c*f*(1-.65*t)-s*a,
          Y-.04+.34*Math.sin(f*1.9)+f*(.19+.64*t),pz+s*f*(1-.65*t)+c*a];
        for(let m=0;m<8;m++){
          const a=m/8,b=(m+1)/8;
          quad(pt(a,-.015),pt(a,.015),pt(b,.015),pt(b,-.015),dark);
        }
        for(let h=1;h<7;h++){
          const f=h/8;
          for(const side of [-1,1]){
            const a=pt(f,0),b=pt(f+.105,0),d=pt(f+.19,side*.15*Math.sin(f*Math.PI));
            tri(a,side>0?d:b,side>0?b:d,j%2?lit:dark);
          }
        }
      }
      continue;
    }
    for(let k=0;k<3;k++){
      const px=x+u*cos-v*sin+.58*Math.cos(2.1*k),pz=z+u*sin+v*cos+.58*Math.sin(2.1*k);
      const base=ground(px,pz),scale=1-.16*k;
      for(let j=0;j<count;j++){
        const t=j/count,angle=k+(key==='clivia'?j*Math.PI+.3*t:j*2.4);
        const c=Math.cos(angle),s=Math.sin(angle),reach=length*(1-.77*t),lift=h*(.55+.45*t);
        const pt=(d,y,w)=>[px+scale*(d*c-w*s),base+y*scale,pz+scale*(d*s+w*c)];
        const root=pt(0,-.03,0),fold=pt(reach*.49,lift*.85,0),tip=pt(reach,lift-dip*(1-t),0);
        for(const side of [-1,1]){
          const edge=pt(reach*.49,lift*.85-w*.51,w*side),tone=side<0?dark:lit;
          const left=side<0?edge:fold,right=side<0?fold:edge;
          tri(root,right,left,tone);tri(left,right,tip,tone);
        }
      }
    }
  }
  if(i!==2)return;
  const y=ground(x,z),seat=.46;
  const at=(j,d,h)=>[x+d*Math.cos(theta(j)),y+h,z+d*Math.sin(theta(j))];
  const profile=[[.93,.325],[.98,.36],[.99,.41],[.95,seat],[.48,seat],[.43,.49],
    [.385,.825],[.35,.865]];
  for(let j=0;j<n;j++){
    const k=(j+1)%n,face=color[Math.floor(j/6)%4];
    const p=profile.map(([d,h])=>at(j,d,h)),q=profile.map(([d,h])=>at(k,d,h));
    for(let m=0;m<p.length-1;m++)quad(p[m],p[m+1],q[m+1],q[m],m===0?'#ae8d65':face);
    tri(p[7],[x,y+.88,z],q[7],face);
    tri(p[0],q[0],[x,y+.325,z],'#a98860');
    const a=at(j,1.32,.025),b=at(k,1.32,.025);
    tri(a,[x,y+.025,z],b,'#bdb6a9');
    quad(at(j,1.32,-.12),a,b,at(k,1.32,-.12),'#998c76');
    if(j%6===0){
      const [u,h,v]=at(j,.46,.175);
      box(u,h,v,.66,.30,.145,-theta(j),'#bda17b');
    }
    if(j%6===3&&o){
      // Fingado: clear the .43 back by one .40 avatar radius with
      // .02 spare. The .95 outward step then clears the pad as well.
      const [u,h,v]=at(j,.85,0);
      const matrix=parent.matrix.clone().makeRotationY(Math.PI/2-theta(j))
        .scale({x:.56/2.78,y:seat/.52,z:1}).setPosition(u,h,v);
      addBench(parent,matrix,o);
    }
  }
  if(o&&store){
    store.add(circleContact(o.x+x,o.z+z,1.32,o.y+y-.12,o.y+y+.025,'smooth',{noGrip:true}));
    store.add(circleContact(o.x+x,o.z+z,.99,o.y+y+.025,o.y+y+seat,'smooth',{noGrip:true}));
    store.add(circleContact(o.x+x,o.z+z,.43,o.y+y+seat,o.y+y+.88,'smooth',{noGrip:true}));
  }
}

// Memorial Court to the Inner Quad. OSM 591686696 reaches 696250800
// across the north wing of relation 35820. The four-sided courtyard is
// already cut for the church before we join it to the exterior here.
export function northPassage(data,main,court,houses,common,door){
  const {x,z,dx,dz}=door;
  const local=([u,v])=>[(u-x)*dx+(v-z)*dz,(v-z)*dx-(u-x)*dz];
  const outer=main.rim[0];
  const find=(ring,depth,dir)=>ring.findIndex((p,i)=>{
    const [a,d]=local(p),[b,e]=local(ring[(i+1)%ring.length]);
    return dir*a< -10&&dir*b>10&&Math.abs(d-depth)<2&&Math.abs(e-depth)<2;
  });
  const i=find(outer,-81,1),j=find(court,-73.7,-1);
  if(i<0||j<0)return;
  const cut=(ring,k,a)=>{
    const p=ring[k],q=ring[(k+1)%ring.length];
    const u=local(p)[0],v=local(q)[0],t=(a-u)/(v-u);
    return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  };
  // Width estimated from the arcade bay. Keep the original four cut
  // points on their own walls, even when the two edges aren't parallel.
  const left=-3.55,right=1.05;
  const nw=cut(outer,i,left),ne=cut(outer,i,right);
  const sw=cut(court,j,left),se=cut(court,j,right);
  const inside=court.slice(j+1).concat(court.slice(0,j+1));
  const merged=outer.slice(0,i+1).concat([nw,sw],inside,[se,ne],outer.slice(i+1));
  main.rim=[merged,...main.rim.slice(1).filter(r=>r!==court)];
  // Preserve the courtyard treatment on the reclassified inner edges.
  main.campusArt.courtRange=[i+2,i+2+inside.length];
  const rim=[nw,ne,se,sw],center=k=>rim.reduce((n,p)=>n+p[k]/4,0);
  houses.push({...common,x:center(0),z:center(1),rim:[rim],size:33.6,
    height:walkHeight,lift:5.93,levels:1,part:'band',
    campusArt:{wall:gateFinish,components:['soffit','arch','jambs'].map(part=>({
      id:'stanford-main-quad/north/'+part,glass:false,lightSource:false
    }))}});
  // One joined paving strip up to the existing plaza. Preserve terrain.
  approachPaving(data,(a,d)=>[a,d],rim,'stanford-main-quad/north/walk');
}

// 01-010. OpenFreeMap 358200, OSM 27520214 and 27520345.
// The photographed arcade continues through the bay west of the two
// closed offices. Model only the open-air connection to the back court.
// https://maps.stanford.edu/ada/pdf/ADAMAP01-010.pdf
export const tenWalk={west:60.2,east:64.8,front:-74.1,back:-82};
function buildingTenArcade(data,main,houses,common,door){
  const {x,z,dx,dz}=door,range=main.campusArt.courtRange;
  if(!range)return;
  const {west,east,front,back}=tenWalk;
  const along=([u,v])=>(u-x)*dx+(v-z)*dz;
  const depth=([u,v])=>(v-z)*dx-(u-x)*dz;
  const outer=main.rim[0],i=range[1];
  const a=outer[i],b=outer[i+1];
  if(!a||!b||Math.abs(along(a)-87.5)>1.5||Math.abs(along(b)-1.05)>.1||
     Math.abs(depth(a)-front)>1||Math.abs(depth(b)-front)>1)return;
  // The short opposite edge runs west to east. Require a unique match.
  const matches=[];
  for(const ring of main.rim.slice(1))ring.forEach((c,j)=>{
    const d=ring[(j+1)%ring.length];
    if(along(c)<west-.5&&along(d)>east+.5&&along(d)-along(c)<9&&
       Math.abs(depth(c)-back)<1&&Math.abs(depth(d)-back)<1)
      matches.push({ring,j,c,d});
  });
  if(matches.length!==1)return;
  const [{ring,j,c,d}]=matches;
  function cut(p,q,s){
    const f=(s-along(p))/(along(q)-along(p));
    return p.map((v,k)=>v+(q[k]-v)*f);
  }
  const nw=cut(c,d,west),ne=cut(c,d,east),se=cut(a,b,east),sw=cut(a,b,west);
  const inserted=[se,ne,...ring.slice(j+1),...ring.slice(0,j+1),nw,sw];
  // Join the actual holes. Walls, foundation and collision follow the
  // resulting perimeter. The overpass is the only solid across the path.
  outer.splice(i+1,0,...inserted);
  main.rim.splice(main.rim.indexOf(ring),1);
  range[1]+=inserted.length;
  main.campusArt.tenEdge=i;
  const rim=[nw,ne,se,sw],center=k=>rim.reduce((n,p)=>n+p[k]/4,0);
  houses.push({...common,x:center(0),z:center(1),rim:[rim],levels:1,
    size:(east-west)*(depth(sw)+depth(se)-depth(nw)-depth(ne))/2,height:walkHeight,lift:5.93,part:'band',
    campusArt:{wall:gateFinish,components:['soffit','arch','jambs'].map(k=>({
      id:'stanford-01-010/passage/'+k,glass:false,lightSource:false
    }))}});
  approachPaving(data,(u,v)=>[u,v],rim,'stanford-01-010/passage/walk');
  // Join the covered bay to the arcade and the first turn in the
  // courtyard behind 10. OSM 1537948106 nodes 14008324715–16.
  // The two jamb edges are skew. Share their actual endpoints with
  // the existing paving instead of stacking a flat slab over terrain.
  const at=(s,t)=>[x+s*dx-t*dz,z+s*dz+t*dx];
  const innerWest=at(west,depth(sw)+3.25),innerEast=at(east,depth(se)+3.25);
  const bend=62.94,half=1.05,end=-86.79;
  const outerWest=at(bend-half,end),outerEast=at(bend+half,end);
  const frontRun=[sw,se,innerEast,innerWest];
  // Stanford 01-170 access sheet. Keep the return west of the small
  // building (OSM 1537948119). Do not run straight through its footprint.
  const edge=ring.findIndex((q,k)=>{
    const r=ring[(k+1)%ring.length];
    return along(q)>90&&along(q)<93&&Math.abs(along(r)-68.7)<1&&
      Math.abs(depth(q)+114.6)<1&&Math.abs(depth(r)+114.2)<1;
  });
  if(edge>=0){
    const A=ring[edge],B=ring[(edge+1)%ring.length];
    const face=depth(cut(A,B,77.63));
    courtLanding170(data,main,A,B,cut(A,B,77.63));
    const id='stanford-01-170/court';
    const strips=court170.strips;
    for(const [j,[a,t,b,h]] of strips.entries())
      approachPaving(data,at,[[a,t],[b,t],[b,h],[a,h]],id+'/walk-'+j);
    if(data.mask){
      const prior=data.mask.paving;
      data.mask.paving=(u,v)=>{
        const a=(u-x)*dx+(v-z)*dz,t=(v-z)*dx-(u-x)*dz;
        return a>=59&&a<=80&&t>=-114&&t<=-86&&
          strips.some(([l,f,r,b])=>a>=l&&a<=r&&t>=f&&t<=b)||!!prior?.(u,v);
      };
    }
    const [cx,cz]=at(77.63,face+4);
    const sites=data.cells.get(Math.floor(cx/128)+','+Math.floor(cz/128))?.sites;
    if(sites&&!sites.some(p=>p.id===id))
      sites.push({kind:'monument',type:'stanfordCourt170',id,x:cx,z:cz,at,face,dx,dz,
        draw:drawCourt170,components:['trellis','rails'].map(k=>({
          id:id+'/'+k,glass:false,lightSource:false
        }))});
  }
  const rearRun=[outerWest,outerEast,ne,nw];
  approachPaving(data,(u,v)=>[u,v],frontRun,'stanford-01-010/passage/arcade');
  approachPaving(data,(u,v)=>[u,v],rearRun,'stanford-01-010/passage/court');
  // A plaza alone does not set streets.surface. Mark only this walk
  // hard, including the original span, before gardens chains its mask.
  const mask=data.mask;
  if(mask){
    const prior=mask.paving;
    const farWest=depth(nw),farEast=depth(ne);
    const nearWest=depth(innerWest),nearEast=depth(innerEast);
    const near=Math.max(nearWest,nearEast);
    function paved(u,v){
      const t=(v-z)*dx-(u-x)*dz;
      if(t<end||t>near)return false;
      const a=(u-x)*dx+(v-z)*dz;
      if(a<west||a>east)return false;
      const k=(a-west)/(east-west);
      if(t>nearWest+k*(nearEast-nearWest))return false;
      if(t>=farWest+k*(farEast-farWest))return true;
      const left=west+(bend-half-west)*Math.max(0,farWest-t)/(farWest-end);
      const right=east+(bend+half-east)*Math.max(0,farEast-t)/(farEast-end);
      return a>=left&&a<=right;
    }
    mask.paving=(u,v)=>paved(u,v)||!!prior?.(u,v);
  }
}

// Stanford 01-050. ADAMAP01-050 p1 (2000), Anthropology entrance
// from the Inner Quad. Preserve the east split's pre-cut edge indices.
function anthropologyBay(main,church,data){
  const prior=main.campusArt,ring=main.rim[0],half=4.2,end=7.6;
  if(!prior.courtRange||prior.mapAt||prior.entryId||prior.interior)return;
  const {x,z,dx,dz}=church;
  const along=([u,v])=>(u-x)*dx+(v-z)*dz;
  const deep=([u,v])=>(v-z)*dx-(u-x)*dz;
  const edges=[];
  for(let j=0;j+1<ring.length;j++){
    const a=ring[j],b=ring[j+1];
    if(along(a)>0&&along(a)<14&&along(b)>52&&Math.abs(deep(a))<2&&Math.abs(deep(b))<2)edges.push(j);
  }
  if(edges.length!==1)return;
  const i=edges[0],[a,b]=ring[i],[u,v]=ring[i+1],length=Math.hypot(u-a,v-b);
  const c=(u-a)/length,s=(v-b)/length,yaw=-Math.atan2(s,c);
  const t=(30.7-along(ring[i]))/(along(ring[i+1])-along(ring[i]));
  const X=a+t*(u-a),Z=b+t*(v-b);
  const at=(m,d)=>[X+m*c-d*s,Z+m*s+d*c];
  const local=(x,z)=>[(x-X)*c+(z-Z)*s,(z-Z)*c-(x-X)*s];
  // Reject any other boundary entering the entire notch, including holes.
  for(const r of main.rim)for(let j=0;j<r.length;j++){
    if(r===ring&&i===j)continue;
    const A=local(...r[j]),B=local(...r[(j+1)%r.length]);
    let lo=0,hi=1;
    for(const [axis,L,R] of [[0,-half-.18,half+.18],[1,-.01,end+.18]]){
      const h=B[axis]-A[axis];
      if(Math.abs(h)<1e-8){if(A[axis]<L||A[axis]>R)lo=2;continue}
      const p=(L-A[axis])/h,q=(R-A[axis])/h;
      lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));
    }
    if(lo<=hi)return;
  }
  // 01-050 p1, frontage roughly +27..60 m from the church axis.
  // Inspect the host before cutting its own room. The new roof spans
  // the existing visit ceiling and does not replace the 60 roof hook.
  const roofX=12.5,roofW=15.3,near=.05;
  let far=15.1;
  for(const r of main.rim)for(let j=0;j<r.length;j++){
    if(r===ring&&j===i)continue;
    const [x0,d0]=local(...r[j]),[x1,d1]=local(...r[(j+1)%r.length]);
    const left=roofX-roofW-.18,right=roofX+roofW+.18;
    if(Math.max(x0,x1)<left||Math.min(x0,x1)>right)continue;
    const sample=x=>d0+(d1-d0)*Math.min(1,Math.max(0,(x-x0)/(x1-x0)));
    const a=Math.abs(x1-x0)<1e-7?d0:sample(left);
    const b=Math.abs(x1-x0)<1e-7?d1:sample(right);
    if(Math.max(a,b)>0)far=Math.min(far,Math.min(a,b)-.18);
  }
  const roofD=(far-near)/2,roofZ=(near+far)/2,pitch=(walkHeight-6.39)/3.2;
  function anthropologyRoof(top,tri,store,o){
    if(far<end+.2)return;
    const [mx,mz]=at(roofX,roofZ),ridge=top+roofD*pitch;
    const point=(a,d,q)=>{
      const [u,v]=at(roofX+a,roofZ+d);
      return [u,top+pitch*q,v];
    };
    const rows=Math.ceil(roofD/.36);
    for(let j=0;j<rows;j++){
      const low=roofD*j/rows,high=roofD*(j+1)/rows;
      for(const k of [-1,1])for(const hip of [false,true]){
        const edge=(q,side)=>hip?point(k*(roofW-q),side*(roofD-q),q):
          point(side*(roofW-q),k*(roofD-q),q);
        const a=edge(low,-1),b=edge(low,1),e=edge(high,-1),f=edge(high,1);
        const tone=[clay,'#c26140','#ce7049','#b95d3a'][(j+Number(hip))%4];
        const face=(a,b,c)=>hip===(k>0)?tri(a,c,b,tone,true):tri(a,b,c,tone,true);
        face(a,b,e);
        if(!hip||j+1<rows)face(b,f,e);
      }
    }
    // The roof profile and the deck share a perimeter. Keep the
    // independent Building 60 fitted contact on the other wing.
    if(store&&o)store.add(contact(mx+o.x,mz+o.z,roofW,roofD,yaw,
      o.y+top-.20,o.y+ridge,'roof',{sampleTop:(x,z)=>{
        const [a,d]=local(x-o.x,z-o.z);
        return o.y+top+pitch*Math.max(0,Math.min(roofW-Math.abs(a-roofX),roofD-Math.abs(d-roofZ)));
      }}));
  }
  ring.splice(i+1,0,at(-half,0),at(-half,end),at(half,end),at(half,0));
  const id='stanford-01-050',name='Building 50 · Anthropology';
  const door={x:X,z:Z,id:id+'-quad',length:2,primary:true,normal:yaw};
  const sides=[-1,1],fixed=[],chairs=[],timber='#66432f',sand='#d7c3a2';
  const item=(x,z,w,d,h,color,y=0)=>fixed.push([x,y,z,w,h,d,color]);
  for(const k of sides){
    // Pocket on each side of the opening. The moving panel stays
    // between the two jamb cheeks at full extension.
    for(const z of [.024,.256])item(k*1.59,z,1.18,.088,2.64,timber);
    item(k*3.19,.14,2.02,.32,.85,stone);
    for(const x of [2.23,2.87,3.51,4.15])item(k*x,.14,.10,.24,1.79,timber,.85);
    item(k*3.19,.14,2.02,.064,1.79,'glass',.85);
    item(k*2.65,2.85,3.10,.16,3.5,sand);
    item(k*3.76,1.53,.54,1.72,.46,timber);
    chairs.push([k*3.76,1.53,1.72,-k]);
    for(const d of [4.55,5.85]){
      item(k*2.12,d,.50,.56,.46,timber);
      item(k*2.34,d,.06,.56,.46,timber,.46);
      chairs.push([k*2.12,d,.56,-k]);
    }
  }
  item(0,5.2,1.56,2.45,.10,'#a16c44',.66);
  for(const k of sides)for(const j of sides)item(k*.62,5.2+j*1.04,.095,.095,.66,timber);
  item(0,7.38,3,.36,.82,timber);
  const moving=sides.map(k=>[k*.5,0,.14,1,2.60,.072]);
  const blocks=fixed.map(r=>r.slice(0,6)),obstacles=blocks.concat(moving);
  const opened=blocks.concat(sides.map(k=>[k*1.54,0,.14,1,2.6,.072]));
  const rooms=[{x:-half,z:0,w:2*half,d:2.85,name:'Entrance',kind:'hall'},
    {x:-half,z:2.85,w:2*half,d:end-2.85,name:'Conference room',kind:'room'}];
  const plan={building:id,id:'1',revision:1,y:0,rooms,
    furniture:blocks.map(([x,,z,w,,d])=>[x,z,w,d]),
    doors:[[0,0,2,0],[0,2.85,2.2,0]],features:[{id:door.id,name:'Inner Quad',kind:'exit',
      publicEntry:true,outdoors:true,x:0,z:0,to:[]}]};
  let live;
  function mount(b,k){
    const {parent,offset:o,store,ground,base,fixtureKit}=k;
    if(!fixtureKit)return;
    const {T}=fixtureKit,grade=ground.pavingBase??ground;
    const floor=Math.max(ground(X,Z)+.025,grade(X,Z)+.101),H=3.5;
    b.doors.push({...door,y:floor});
    const {band,block}=outside(k,[X,Z],c,s);
    const bar=(a,d,y,w,l,h,t)=>band(a,floor+y,-d,w,h,l,t);
    const slab=(a,d,y,w,l,h,t)=>block(a,floor+y,-d,w,h,l,t);
    slab(0,end/2,-.11,2*half,end,.22,'#bda886');
    slab(0,end/2,H+.09,2*half,end,.18,cream);
    const top=base+walkHeight-floor;
    anthropologyRoof(base+walkHeight,k.tri,store,o);
    slab(0,.15,(top+H+.18)/2,2*half,.3,top-H-.18,stone);
    slab(0,(end+.3)/2,top-.09,2*half,end-.3,.18,clay);
    slab(0,.14,2.69,2*half,.32,.10,timber);
    slab(0,2.85,3.05,2.20,.16,.90,sand);
    for(let j=1;j<12;j++)bar(0,j*.62,.001,8.38,.012,.002,'#86745f');
    for(let j=-6;j<=6;j++)bar(j*.62,3.8,.002,.012,7.58,.002,'#907d65');
    // Sandstone returns, coursed sill and paired recessed lights. All
    // projections below the header stay outside the 2 m clear throat.
    for(const k of sides){
      const x=k*3.19;
      bar(x,-.064,.815,2.01,.112,.07,cream);
      bar(x,.064,2.37,1.96,.058,.11,timber);
      for(const a of [2.13,4.09]){
        for(let j=0;j<9;j++)
          bar(k*a,-.065,(j+.5)*.292,.195,.094,.286,j%3?stone:'#c99a6e');
        bar(k*a,-.086,2.65,.22,.166,.085,cream);
      }
      for(let j=0;j<4;j++){
        const a=k*(1.12+j*.26);
        bar(a,-.031,1.31,.21,.022,2.36,'#533528');
        for(const h of [.16,1.28,2.46])bar(a,-.048,h,.21,.015,.043,'#a88654');
      }
    }
    for(let j=0;j<11;j++){
      bar((j-5)*.76,-.054,3.84,.754,.112,.315,j%3?stone:'#d9aa76');
      bar((j-5)*.76,-.063,4.16,.754,.13,.31,j%2?stone:'#eac497');
    }
    bar(0,-.075,3.56,8.4,.15,.12,cream);
    const root=new T.Group();root.position.set(X,floor,Z);root.rotation.y=yaw;parent.add(root);
    const cube=new T.BoxGeometry(),glass=new T.MeshStandardMaterial({transparent:true,
      opacity:.33,roughness:.24,depthWrite:false,color:'#87a9ac'}),
      wood=new T.MeshStandardMaterial({color:timber,roughness:.76}),
      lens=new T.MeshBasicMaterial({color:'#ffefcf'});
    function piece(owner,x,h,z,w,b,d,m){
      const node=new T.Mesh(cube,m);node.position.set(x,h,z);node.scale.set(w,b,d);
      node.userData.glass=m===glass;node.userData.lightSource=m===lens;owner.add(node);
    }
    function hit(x,y,z,w,h,d){
      if(!store||!o)return;
      const [a,b]=at(x,z);
      return store.add(contact(o.x+a,o.z+b,w/2,d/2,yaw,o.y+floor+y,o.y+floor+y+h,
        'smooth',{noGrip:true,sweepRadius:1.6}));
    }
    for(const [x,y,z,w,h,d,t] of fixed){
      hit(x,y,z,w,h,d);
      if(t==='glass')piece(root,x,y+h/2,z,w,h,d,glass);
      else bar(x,z,y+h/2,w,d,h,t);
    }
    // Separate recessed transoms, with sandstone between each group.
    for(const x of [-3.19,0,3.19]){
      const width=x?2.02:2;
      piece(root,x,3.12,.14,width,.76,.046,glass);
      hit(x,2.74,.14,width,.76,.046);
      for(const f of (x?[-.96,-.32,.32,.96]:[-.96,0,.96]))
        piece(root,x+f,3.12,.14,.08,.76,.11,wood);
    }
    for(const k of sides){
      slab(k*1.59,.14,3.12,1.18,.32,.76,stone);
      for(let j=0;j<3;j++)bar(k*1.59,-.029,2.868+j*.253,1.16,.018,.241,j===1?stone:'#d3ac81');
    }
    bar(0,7.565,1.82,3.6,.068,1.28,'#e5e7df');
    for(const z of [1.52,5.24]){
      piece(root,0,3.47,z,1.5,.06,.34,lens);
      const bulb=new T.PointLight(0xffedce,16,5.5,2);
      bulb.position.set(0,3.32,z);bulb.userData.lightSource=true;root.add(bulb);
    }
    const panels=sides.map(k=>{
      const leaf=new T.Group();root.add(leaf);
      piece(leaf,0,1.30,.14,1,2.6,.068,wood);
      for(const j of [0,1,2])piece(leaf,0,.45+j*.85,.14,.81,.66,.072,wood);
      return {k,leaf,body:hit(k*1.54,0,.14,1,2.6,.072)};
    });
    const state={o,floor,root,travel:1,place(f){
      this.travel=f;
      panels.forEach(({k,leaf,body},j)=>{
        const x=k*(.5+1.04*f),[a,b]=at(x,.14);
        leaf.position.x=x;
        if(live===this)moving[j][0]=x;
        if(body){body.x=o.x+a;body.z=o.z+b}
      });
    }};
    state.place(1);
    const unbind=store&&o?bindVisitSlab(ground,parent,[X,Z,c,-s],[[-half+.02,half-.02,-end+.02,-.015]]):null;
    function accept(){
      if(!parent.parent||!o||!store||parent.userData.climb!==store)return;
      parent.removeEventListener('added',accept);
      live=state;state.place(1);
      (G.sys.rainCovers??=new Map()).set(root,[{x:0,z:end/2,w:8.4,t:end,bottom:-.22,top:H+.18}]);
      for(const [x,d,w,dir] of chairs){
        const [a,b]=at(x,d);
        const pose=new T.Matrix4().makeRotationY(yaw+dir*Math.PI/2)
          .scale(new T.Vector3(w/2.78,.46/.52,1)).setPosition(a,floor,b);
        addBench(parent,pose,o,{get inside(){
          const p=G.player?.pos;if(!p||live!==state||Math.abs(p.y-o.y-floor)>.52)return false;
          const [m,n]=local(p.x-o.x,p.z-o.z);
          if(G.player.seat?.bench&&Math.abs(m-x)<.09&&Math.abs(n-d)<w/2)return true;
          if(w<1)return (m-x)*dir>.69&&(m-x)*dir<.91&&Math.abs(n-d)<.23;
          return Math.abs(n-d)<.55&&(m-x)*dir>.71&&(m-x)*dir<1.26;
        }});
      }
    }
    parent.addEventListener('added',accept);if(parent.parent)accept();
    parent.addEventListener('removed',function retire(){
      parent.removeEventListener('removed',retire);parent.removeEventListener('added',accept);
      if(live===state)live=null;
      G.sys.rainCovers?.delete(root);unbind?.();cube.dispose();glass.dispose();wood.dispose();lens.dispose();
    });
  }
  const art={...prior,door,fixtures:true,entryId:door.id,
    skyline(b,top,triangle){
      prior.skyline?.(b,top,triangle);
      anthropologyRoof(top,triangle);
    },
    components:[...prior.components||[],{id:id+'/transom',glass:true,lightSource:false},
      {id:id+'/sidelights',glass:true,lightSource:false},{id:id+'/lighting',glass:false,lightSource:true}],
    drawElevation(b,k){
      if(k.i>i&&k.i<i+4)return false;
      if(k.i===i+4&&k.l>47&&k.l<59&&k.top-k.base>5.45){
        return quadTriplets(k,church,id,false);
      }
      if(k.i===i||k.i===i+4)
        return quadElevation({campusArt:{door:church}},k);
      return prior.drawElevation({...b,campusArt:prior},{...k,i:k.i>i+4?k.i-4:k.i});
    },
    wall(b,k){
      if(!k.courtyard&&k.i===i+2)mount(b,k);
      else prior.wall(b,k);
    },
    tickEntry(px,pz){
      if(!live)return;
      const [x,z]=local(px,pz),{travel}=live;
      const r=Math.max(.4,G.player?.shape?.r||0);
      const near=Math.abs(x)<1.55+r&&Math.abs(z-.14)<2.55+r;
      const dt=Math.min(.08,G.time.dt||0);
      const next=near?Math.min(1,travel+3*dt):Math.max(0,travel-2*dt);
      if(next===travel)return;
      // Never sweep a panel through the player, in either direction.
      for(const k of sides){
        const a=k*(.5+1.04*travel),b=k*(.5+1.04*next);
        if(Math.hypot(Math.max(0,Math.min(a,b)-.5-x,x-Math.max(a,b)-.5),
          Math.max(0,Math.abs(z-.14)-.036))<r+.006)return;
      }
      live.place(next);
    },
    mapAt(px,pz,h){
      if(!live||h<-.32||h>2.8)return;
      const [x,z]=local(px,pz);
      if(Math.abs(x)>half||z<0||z>end)return;
      return {name,plans:[plan],id:'1',room:rooms[z<2.85?0:1].name,x,z,planAngle:-yaw,
        obstacles,reviewObstacles:()=>opened,outline:true};
    }
  };
  main.campusArt=art;
  const prev=data.mask?.paving;
  if(data.mask)data.mask.paving=(x,z)=>{
    const [m,d]=local(x,z);
    return Math.abs(m)<=half&&d>=0&&d<=end||!!prev?.(x,z);
  };
}

// Stanford 01-170 south threshold. ADAMAP01-170 p1 and the Campus
// Access Guide establish a powered door at F1. See ADAMAP01-170 and
// the private 624 register for the adjoining bay.
function courtLanding170(data,main,A,B,[x,z]){
  // Two coincident perimeter walls. Require both exact endpoints and
  // untouched stock geometry. Never change an authored second owner.
  const outer=main.rim[0],front=outer.indexOf(A),matches=[];
  if(front<0||outer[front+1]!==B)return;
  const same=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.025;
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h===main||!h.rim?.length)continue;
    const r=h.rim[0];
    for(let k=0;k<r.length;k++)
      if(same(r[k],A)&&same(r[(k+1)%r.length],B))matches.push({cell,h,r,k});
  }
  if(matches.length!==1)return;
  const [{cell,h,r,k}]=matches;
  if(h.protected||h.authored||h.campusArt||h.model||h.edited||h.lift||h.part||
     h.entryId||h.mappedEntry||h.profile||h.reviewedShell||h.tiered||h.residence||
     h.rim.length!==1||r.length!==14)return;
  const length=Math.hypot(A[0]-B[0],A[1]-B[1]);
  if(length<22||length>24)return;
  const c=(A[0]-B[0])/length,s=(A[1]-B[1])/length,yaw=-Math.atan2(s,c);
  const world=(a,d)=>[x+c*a-s*d,z+s*a+c*d];
  const local=(u,v)=>[(u-x)*c+(v-z)*s,(v-z)*c-(u-x)*s];
  const notch=(w,d)=>[world(12+w,0),world(12+w,-d),world(-8-w,-d),world(-8-w,0)];
  // Keep the two returns apart and retain both roof boundaries. The
  // small entry volume occupies only the cut and owns its wall contacts.
  outer.splice(front+1,0,...notch(0,8.35));
  main.campusArt.courtRange[1]+=4;
  r.splice(k+1,0,...notch(.03,8.38));
  const id='stanford-01-170-south',name='Building 170';
  const [mx,mz]=world(0,-.19);
  const door={x:mx,z:mz,normal:yaw,length:1.8,primary:true,id};
  const center=world(2,-4.175);
  const fixed=[[-1.45,0,-.19,1.1,3.18,.24],[1.45,0,-.19,1.1,3.18,.24],
    ...[-2.1,2.1].flatMap(x=>[[x,0,-.35,.2,3.18,.7],[x,0,-5.225,.2,3.18,6.25]]),
    [0,0,-8.25,4,3.18,.2]];
  const passages=[[-2.45,1.6],[-6.05,1.4]];
  for(const [d,w] of passages)for(const sign of [-1,1])
    fixed.push([sign*(1+w/4),0,d,2-w/2,3.18,.20]);
  const bench=[-1.54,0,-4.25,.54,.46,1.74];
  const table=[1.20,0,-4.25,1.12,.76,1.74];
  const counter=[1.58,0,-7.15,.62,.89,1.68];
  const shelf=[-1.64,0,-7.15,.44,1.92,1.50];
  const fittings=[bench,table,counter,shelf];
  const blocks=fixed.concat(fittings);
  const moving=[-1,1].map(side=>[side*.45,0,-.19,.90,2.32,.07]);
  const obstacles=blocks.slice();
  const plans=[{building:id,id:'1',floorLabel:'1',revision:5,y:0,
    rooms:[{name:'Staff workroom',kind:'room',x:-2,z:-8.15,w:4,d:2.10},
           {name:'Conference room',kind:'room',x:-2,z:-6.05,w:4,d:3.60},
           {name:'Entrance',kind:'hall',x:-2,z:-2.45,w:4,d:2.26},
           {name:'Threshold',kind:'hall',x:-.90,z:-.19,w:1.8,d:.19}],
    doors:[[0,-.19,1.8,0],...passages.map(([d,w])=>[0,d,w,0])],
    furniture:fittings.map(([x,,z,w,,d])=>[x,z,w,d]),
    features:[{id:id+'-out',name:'Courtyard',kind:'exit',x:0,z:-.19,outdoors:true,to:[]}]}];
  // First western window bay, clear of both intersecting door axes.
  // The wood seat, map and collision use the same local metres.
  const waiting=[-6.40,0,-.56,1.66,.46,.46];
  const bankId=id+'-lift',cx=10.30,gate=-5.60,cz=gate-1.275;
  const ids=['1','B','2','3'],runs=new Map();
  const room=(name,x,z,w,d,kind='room')=>({name,x,z,w,d,kind});
  const deck=(feet)=>plans.find(f=>Math.abs(feet-f.y)<1.45);
  const inCar=(a,d)=>Math.abs(a-cx)<1.38&&d<gate&&d>=gate-2.43;
  for(const [index,names] of [
    ['1',['Student services','Women','Men']],
    ['B',['Storage','Copy room','Seminar room','Women','Men']],
    ['2',['Faculty affairs','Staff office','Women','Men']],
    ['3',['Administration','Project office','Women','Men']]
  ]){
    const first=index==='1';
    const f=first?plans[0]:{building:id,id:index,floorLabel:index,revision:index==='B'?4:3,
      y:index==='B'?-3.36:index==='2'?3.36:6.72,rooms:[],doors:[],features:[],furniture:[]};
    if(!first)plans.push(f);
    const rows=[],walls=[],desks=[],cabinets=[],wash=[];
    rows.push([8.86,0,cz,.12,3.18,2.55],[11.74,0,cz,.12,3.18,2.55],[cx,0,gate-2.49,2.8,3.18,.12]);
    runs.set(f,{rows,walls,desks,cabinets,wash});
    const wall=(x,z,w,d)=>{const row=[x,0,z,w,3.18,d];walls.push(row);rows.push(row)};
    f.doors.push([cx,gate,1.56,0],[cx,-3,3,0]);
    f.features.push({id:bankId,kind:'lift',name:'Elevator',x:cx,z:gate,liftDir:1,to:ids.filter(i=>i!==index)});
    f.rooms.push(room('Elevator',8.8,-8.15,3,2.55,'lift'));
    if(first){
      rows.push(waiting);
      f.furniture.push([waiting[0],waiting[2],waiting[3],waiting[5]]);
      for(const sign of [-1,1])f.doors.push([sign*2.1,-1.4,0,1.4]);
      f.rooms.push(room('West hall',-7.8,-3,5.8,2.8,'hall'),room('160 / 170 connector',2,-3,9.8,2.8,'hall'));
    }else{
      f.rooms.push(room('Hall',-7.8,-3,9.9,2.8,'hall'),room('160 / 170 connector',2.1,-3,9.7,2.8,'hall'));
      f.doors.push([2.1,-1.4,0,1.4]);
      wall(2.1,-.45,.16,.5);wall(2.1,-2.51,.16,.82);
    }
    f.rooms.push(room('Elevator lobby',8.8,-5.6,3,2.6,'hall'));
    const spans=index==='B'?[[-7.8,-5.45],[-5.45,-3.1],[-3.1,2.2],[2.2,5.5],[5.5,8.8]]:first?[[-7.8,-2.2],[2.2,5.5],[5.5,8.8]]:[[-7.8,-2.8],[-2.8,2.2],[2.2,5.5],[5.5,8.8]];
    for(const [k,[l,r]] of spans.entries()){
      const mid=(l+r)/2,right=r===8.8?r-.08:first&&r===-2.2?r:r-.08;
      const left=l===-7.8||first&&l===2.2?l:l+.08;
      const wc=l>=2.2;
      if(first&&k===0){
        // One reception entrance from the hall and a second frame into the office.
        f.rooms.push(room(names[k],l,-5.26,r-l,2.26),
          room('Advising office',l,-8.15,r-l,2.89));
        f.doors.push([mid,-5.26,1.50,0]);
        for(const side of [-1,1])wall(mid+side*1.775,-5.26,2.05,.16);
      }else f.rooms.push(room(names[k],l,-8.15,r-l,5.15,wc?'restroom':'room'));
      f.doors.push([mid,-3,1.4,0]);
      wall((left+mid-.7)/2,-3,mid-.7-left,.16);
      wall((right+mid+.7)/2,-3,right-mid-.7,.16);
      if(r===8.8)wall(r-.08,-4.3,.16,2.6);
      else if(!(first&&r===-2.2))wall(r,-5.575,.16,5.15);
      if(wc){
        f.features.push({kind:'restroom',id:id+'-'+index+'-'+names[k],name:names[k],x:mid,z:-4.16,to:[]});
        const fixtures=[[mid+.34,0,-7.04,.07,1.96,2.22],[mid-1.3,0,-4.22,.46,.86,1.32],
          [mid-.86,0,-7.69,.48,.44,.74],[mid+.96,0,-7.69,.48,.44,.74]];
        for(const row of fixtures){
          rows.push(row);
          f.furniture.push([row[0],row[2],row[3],row[5]]);
        }
        wash.push({mid,fixtures});
        continue;
      }
      if(index==='B'){
        const fixtures=[];
        const add=(kind,x,z,w,h,d)=>{
          const row=[x,0,z,w,h,d];
          fixtures.push({kind,row});rows.push(row);f.furniture.push([x,z,w,d]);
        };
        if(k<2){
          // Keep the opening and turning apron clear in both service rooms.
          add('shelves',mid,-7.84,1.96,1.91,.48);
          add(k?'copier':'shelves',left+.30,-5.48,.54,k?1.04:1.8,1.38);
        }else{
          add('board',mid,-8.07,3.64,2.27,.12);
          for(const side of [-1,1])for(const depth of [-4.43,-6.05]){
            const a=mid+side*1.11;
            add('chair',a,depth,.62,.46,.44);
            add('writing',a,depth-.66,.92,.74,.42);
          }
        }
        runs.get(f).basement??=[];
        runs.get(f).basement.push({mid,fixtures});
        continue;
      }
      const desk=[mid,0,-7.44,2.2,.77,.85],seat=[mid,0,-5.14,1.4,.46,.48];
      if(first&&k===0){
        // Leave the centre line clear all the way to the rear wall.
        desk.splice(0,6,-6.47,0,-7.65,1.90,.76,.74);
        seat.splice(0,6,-6.47,0,-6.56,.76,.46,.46);
        const counter=[-3.43,0,-4.85,1.70,.81,.55];
        const stool=[-3.43,0,-4.10,.88,.46,.44];
        rows.push(counter,stool);desks.push([counter,stool]);
        for(const [x,,z,w,,d] of [counter,stool])f.furniture.push([x,z,w,d]);
        const cabinet=[left+.23,0,-4.12,.38,k===0?1.84:.94,1.34];
        rows.push(cabinet);cabinets.push(cabinet);
        f.furniture.push([cabinet[0],cabinet[2],cabinet[3],cabinet[5]]);
      }
      rows.push(desk,seat);desks.push([desk,seat]);
      for(const [x,,z,w,,d] of [desk,seat])f.furniture.push([x,z,w,d]);
    }
  }
  const mounts=liftMounts(),stagedFloors=new WeakMap();
  let live,progress=0,stamp,held=false;
  const track=(side,t)=>side*(.45+t*.99);
  function place(t){
    progress=t;
    for(let j=0;j<2;j++){
      const a=track(2*j-1,t),q=live.hits[j],[u,v]=world(a,-.19);
      moving[j][0]=a;live.leaves[j].position.x=a;
      q.x=live.offset.x+u;q.z=live.offset.z+v;
    }
  }
  // Test a stationary pose on mount, the entire swept interval on motion.
  function safe(a,d,t,from=progress){
    const radius=(G.player?.shape?.r??.4)+.012;
    return moving.every((_,j)=>{
      const u=track(2*j-1,from),v=track(2*j-1,t);
      const gap=Math.max(0,Math.abs(d+.19)-.035);
      const swept=Math.hypot(Math.max(0,Math.min(u,v)-.45-a,a-Math.max(u,v)-.45),gap);
      if(swept>=radius)return true;
      // A walker already touching the closed door may occupy the safety
      // margin. Only allow opening if no point of the sweep comes closer.
      const old=Math.hypot(Math.max(0,Math.abs(a-u)-.45),gap);
      return t>from&&old>=radius-.012&&swept+1e-9>=old;
    });
  }
  // Same F1 band as deck(). A jump can still overlap the panels
  // above that band, so check the swept volume separately from sensing.
  function entryFeet(){return G.player?.pos?.y-live.base}
  function entryPose(a,d,feet){
    const near=Math.abs(feet)<1.45&&Math.abs(a)<2.9&&d>=-2.8&&d<4.3;
    const occupied=feet> -Math.max(2.25,G.player?.shape?.h||0)&&feet<2.32;
    const t=near||occupied&&!safe(a,d,0,0)?1:0;
    if(occupied&&!safe(a,d,t,t))throw new Error('170 entrance pocket occupied');
    return {t,near};
  }
  const art={door,entryId:id,approach:6,
    roof(b,cap){
      if(b.faces)b.faces.length=0;
      // Freeze this mount's district datum. district adds offset.y once.
      // The visible plates below the shaft cap keep their own contacts.
      const floor=stagedFloors.get(b)??(Number.isFinite(live?.floor)?live.floor:
        Number.isFinite(b.base)?b.base:Number.isFinite(cap)?cap-10.4:null);
      if(floor===null)return null;
      const top=floor+10.4;
      return {clipped:true,height:()=>top,contactBounds:{underside:floor+10.37,top}};
    },wall(){},splitContact:()=>true,
    tickEntry(u,v){
      if(!live)return;
      const [a,d]=local(u,v),now=performance.now();
      if(G.player?.pos){
        const {lift,base,car}=live;
        lift.tick(a,d,G.player.pos.y-base,true);
        car.top=base+lift.surface(cx,cz);car.lo=car.top-.17;
      }
      const feet=entryFeet();
      if(!Number.isFinite(feet))return;
      const dt=Math.min(.08,(now-(stamp??now))/1000);stamp=now;
      held=Math.abs(feet)<1.45&&Math.abs(a)<(held?2.9:2.35)&&d>=-2.8&&d<(held?5.1:4.3);
      const t=Math.min(1,Math.max(0,progress+(held?dt/.55:-dt/.9)));
      if(t!==progress&&(feet<=-Math.max(2.25,G.player?.shape?.h||0)||feet>=2.32||safe(a,d,t)))place(t);
    },
    blockedAt(u,v){
      const [a,d]=local(u,v);
      const f=live&&deck((G.player?.pos?.y??live.base)-live.base);
      if(!f||d>=0||d< -8.35||a< -8||a>12)return false;
      return (f===plans[0]?obstacles:runs.get(f).rows).some(([x,,z,w,,l])=>
        Math.abs(a-x)<=w/2&&Math.abs(d-z)<=l/2);
    },
    walkAt(u,v){
      if(!live)return;
      const [a,d]=local(u,v);
      const feet=(G.player?.pos?.y??live.base)-live.base;
      if(a>=-7.8&&a<=11.8&&d>=-8.15&&d<=0){
        if(a>=8.8&&d<gate){
          const car=live.lift.surface(a,d,undefined,feet);
          return car==null?undefined:live.floor+car;
        }
        const level=deck(feet);
        if(level)return live.floor+level.y;
      }
      if(Math.abs(a)<=1.08&&d>0&&d<=.8)return live.ramp(a,d);
    },
    mapAt(u,v,h){
      if(!live)return;
      const [a,d]=local(u,v),f=live.lift.ridingFrom(a,d)||deck(h-live.rise);
      if(!f||a< -7.8||a>11.8||d< -8.15||d>=0)return;
      const at=f.rooms.find(r=>a>=r.x&&a<=r.x+r.w&&d>=r.z&&d<=r.z+r.d);
      const first=f===plans[0],rows=runs.get(f).rows;
      return {name,room:inCar(a,d)?'Elevator':at?.name??'Hall',id:f.id,plans,x:a,z:d,
        planAngle:-yaw,outline:true,liftStops:live.lift.stops,obstacles:first?obstacles:rows,
        reviewObstacles:()=>first?blocks.concat(rows,moving.map((row,j)=>[track(2*j-1,1),...row.slice(1)])):rows};
    },
    interior(b,{T,parent,store,offset,ground,solid,box,tri}){
      if(!store||!offset)return;
      // Keep the shaft datum through a local terrain refinement while
      // boarding or riding. Never replace a moving car with a parked one.
      const bank=mounts.current,seats=[];
      const queueSeat=(...args)=>seats.push(args);
      const rider=G.player?.pos;
      const [rx,rz]=rider?local(rider.x-offset.x,rider.z-offset.z):[Infinity,Infinity];
      const keepBank=bank&&Math.abs(rx-cx)<1.95&&rz>=gate-2.95&&rz<=gate+.95;
      const grade=ground(mx,mz),floor=keepBank?bank.base-offset.y:Math.max(...[-1.94,-1,0,1,1.94].flatMap(a=>
        [0,-1,-2,-3,-4,-5,-6,-7,-8].map(d=>ground(...world(a,d)))))+.028;
      stagedFloors.set(b,floor);
      const base=keepBank?bank.base:offset.y+floor;
      const initial=entryPose(rx,rz,rider?rider.y-base:Infinity);
      const root=new T.Group(),leaves=[],hits=[];
      root.position.set(x,floor,z);root.rotation.y=yaw;parent.add(root);
      const geometry=new T.BoxGeometry();
      const glass=new T.MeshStandardMaterial({color:0x96b0b9,transparent:true,
        opacity:.38,roughness:.23,depthWrite:false});
      const metal=new T.MeshStandardMaterial({color:0x45382f,roughness:.5});
      function part(group,a,y,d,w,h,l,mat){
        const mesh=new T.Mesh(geometry,mat);
        mesh.scale.set(w,h,l);mesh.position.set(a,y,d);
        mesh.userData.glass=mat===glass;mesh.userData.lightSource=false;
        group.add(mesh);
      }
      function hit([a,y,d,w,h,l],extra={}){
        const [u,v]=world(a,d),lo=offset.y+floor+y;
        return store.add(solid(offset.x+u,offset.z+v,w/2,l/2,yaw,lo,lo+h,'smooth',{noGrip:true,...extra}));
      }
      for(const row of blocks)hit(row);

      hit([0,2.32,-.19,1.8,.86,.10],{crossbar:true});

      const slab=(a,y,d,w,h,l,tint)=>{
        const [u,v]=world(a,d);box(u,floor+y,v,w,h,l,yaw,tint);
      };


      // The two open frames connect the same uninterrupted floor.
      for(const [d,w] of passages){
        hit([0,2.30,d,w,.88,.20],{crossbar:true});
        slab(0,2.74,d,w,.88,.20,'#ece1c8');
        for(const side of [-1,1]){
          slab(side*(w/2+.035),1.15,d,.07,2.30,.235,'#764c38');
          slab(0,2.345,d+side*.11,w+.14,.09,.02,'#764c38');
        }
      }
      const oak='#956643',baseMetal='#473e38';
      for(const [x,,z,w,h,l] of fittings){
        slab(x,h-.035,z,w,.07,l,oak);
        if(x===bench[0]||x===table[0]){
          for(const e of [-1,1])for(const f of [-1,1])
            slab(x+e*(w/2-.085),(h-.07)/2,z+f*(l/2-.085),.065,h-.07,.065,baseMetal);
          for(let b=1;b<6;b++)slab(x-w/2+w*b/6,h+.001,z,.006,.002,l,'#67412e');
        }else{
          slab(x+Math.sign(x)*(w/2-.025),(h-.07)/2,z,.05,h-.07,l,oak);
          for(const e of [-1,1])slab(x,(h-.07)/2,z+e*(l/2-.025),w-.1,h-.07,.05,oak);
          for(let y=.10;y<h-.13;y+=.41)slab(x,y,z,w-.05,.035,l-.10,'#bd9060');
        }
      }
      // Marker board and tray on the table side, inside the furniture line.
      slab(1.973,1.59,-4.25,.05,1.14,2.12,baseMetal);
      slab(1.942,1.59,-4.25,.012,1.06,2.04,'#e9e8dd');
      slab(1.916,1.02,-4.25,.064,.03,2.10,baseMetal);
      const [sx,sz]=world(bench[0],bench[2]);
      queueSeat(parent,new T.Matrix4().makeRotationY(yaw+Math.PI/2)
        .scale(new T.Vector3(bench[5]/2.78,bench[4]/.52,1)).setPosition(sx,floor,sz),
        offset,{get inside(){
          const p=G.player?.pos;
          if(!p||Math.abs(p.y-offset.y-floor)>.65)return false;
          const [a,d]=local(p.x-offset.x,p.z-offset.z);
          return a>=-1.85&&a<=-.05&&Math.abs(d-bench[2])<=.87;
        }});
      // Freestanding slatted bench under the .96 m sill. Keep the
      // glass and the space in front of the student services door clear.
      {
        const [a,,d,w,h,l]=waiting;
        const [u,v]=world(a,d);
        hit(waiting);
        const gap=.007,strip=(l-gap*3)/4;
        for(let k=0;k<4;k++)
          slab(a,h-.031,d-l/2+strip/2+k*(strip+gap),w,.062,strip,
            ['#855635','#a27047','#98633a','#905b38'][k]);
        for(const side of [-1,1]){
          const end=a+side*(w/2-.19);
          slab(end,.20,d,.075,.045,l-.185,baseMetal);
          slab(end,.374,d,.075,.048,l-.028,baseMetal);
          for(const e of [-1,1]){
            const leg=d+e*(l/2-.065);
            slab(end,.19,leg,.055,.32,.055,baseMetal);
            slab(end,.015,leg,.084,.03,.084,'#292524');
          }
        }
        slab(a,.20,d,w-.38-.075,.045,.048,baseMetal);
        const pose=new T.Matrix4().makeRotationY(yaw+Math.PI)
          .scale(new T.Vector3(w/2.78,h/.52,1)).setPosition(u,floor,v);
        queueSeat(parent,pose,offset,{get inside(){
          const p=G.player?.pos;
          if(!p||Math.abs(p.y-base)>.57)return false;
          const [m,n]=local(p.x-offset.x,p.z-offset.z);
          if(Math.abs(m-a)>w/2-.28)return false;
          if(G.player.seat?.bench&&Math.abs(n-d)<.10)return true;
          const reach=d-n;
          return reach>=l/2+Math.max(.4,G.player.shape?.r??.4)+.025&&reach<=1.30;
        }});
      }
      const diffuser=new T.MeshBasicMaterial({color:0xffefd6});
      for(const z of [-4.25,-7.15]){
        const lens=new T.Mesh(geometry,diffuser);
        lens.scale.set(1.10,.048,.26);lens.position.set(0,3.15,z);
        lens.userData.lightSource=true;lens.userData.glass=false;root.add(lens);
        const lamp=new T.PointLight(0xffebcf,14,4.6,2);
        lamp.position.set(0,3.04,z);lamp.userData.lightSource=true;root.add(lamp);
      }
      // Solid pocket envelopes. The two skins leave a 120 mm track
      // for 70 mm panels. No backing spans the central clear width.
      for(const [a,y,d,w,h,l] of fixed){
        if(Math.abs(a)===1.45){
          slab(a,y+h/2,-.10,w,h,.06,stone);
          slab(a,y+h/2,-.28,w,h,.06,'#dcc4a1');
          slab(a,2.75,d,w,.86,.12,stone);
        }else slab(a,y+h/2,d,w,h,l,'#dcc4a1');
      }
      for(const side of [-1,1]){
        for(let j=1;j<11;j++)slab(side*1.45,j*.287,-.064,1.09,.015,.014,'#ae845f');
      }
      for(const y of [2.36,3.14])slab(0,y,-.19,1.8,.08,.10,'#57432e');
      part(root,0,2.75,-.19,1.8,.70,.025,glass);
      for(let j=0;j<2;j++){
        const leaf=new T.Group();leaves.push(leaf);
        leaf.position.z=-.19;
        part(leaf,0,1.20,0,.81,2.10,.018,glass);
        for(const side of [-1,1])part(leaf,side*.4275,1.16,0,.045,2.32,.07,metal);
        part(leaf,0,.075,0,.81,.15,.07,metal);
        part(leaf,0,2.285,0,.81,.07,.07,metal);
      }
      const left=ground(...world(-1.08,.8))+.006,right=ground(...world(1.08,.8))+.006;
      const pt=(a,d,y)=>{const [u,v]=world(a,d);return [u,y,v]};
      const L=pt(-1.08,0,floor),R=pt(1.08,0,floor),U=pt(-1.08,.8,left),V=pt(1.08,.8,right);
      tri(L,U,R,'#b6a58d');tri(U,V,R,'#b6a58d');
      const ramp=(a,d)=>floor+(left-floor)*d/.8+(right-left)*Math.max(0,(a+1.08)/2.16+d/.8-1);
      const [u,v]=world(0,.4);
      store.add(solid(offset.x+u,offset.z+v,1.08,.4,yaw,
        offset.y+Math.min(left,right,floor)-.15,offset.y+Math.max(left,right,floor),'smooth',
        {noGrip:true,sampleTop:(u,v)=>offset.y+ramp(...local(u-offset.x,v-offset.z))}));
      const unbind=bindVisitSlab(ground,parent,[x,z,c,-s],[[-7.95,11.95,.04,8.3]]);
      const solidBox=(a,y,d,w,h,l,color,extra)=>{
        slab(a,y+h/2,d,w,h,l,color);return hit([a,y,d,w,h,l],extra);
      };
      const plaster='#e2d8c5';
      for(const f of plans){
        const {walls,rows,desks,cabinets,wash}=runs.get(f),Y=f.y,first=f===plans[0];
        if(first){
          // Shielded ceiling light over the approach, below the slab.
          const [a]=waiting,d=-1.43;
          slab(a,3.145,d,1.10,.07,.32,baseMetal);
          const lens=new T.Mesh(geometry,diffuser);
          lens.position.set(a,3.097,d);lens.scale.set(1.02,.026,.245);
          lens.userData.lightSource=true;lens.userData.glass=false;root.add(lens);
          const light=new T.PointLight(0xffefd9,11,3.45,2);
          light.position.set(a,2.99,d);light.userData.lightSource=true;root.add(light);
        }
        const lamp=new T.PointLight(0xffeed5,23,6.8,2);
        lamp.position.set(7,Y+2.98,-1.52);lamp.userData.lightSource=true;root.add(lamp);
        const globe=new T.Mesh(geometry,diffuser);
        globe.scale.set(.88,.06,.26);globe.position.set(7,Y+3.14,-1.52);
        globe.userData.lightSource=true;root.add(globe);
        const tile=f.id==='B'?'#b4afa2':'#c6ad8e';
        for(const [a,d,w,l] of [[2,-2.8,20,5.6],[.4,-6.975,16.8,2.75],[11.9,-6.975,.2,2.75],[10.3,-8.25,3,.2]])
          solidBox(a,Y-.18,d,w,.18,l,tile,{crossbar:true});
        for(const a of [-7.9,11.9])solidBox(a,Y,-4.175,.2,3.18,8.35,stone);
        const bands=first?[[-7.8,-2.2],[2.2,11.8]]:[[-7.8,11.8]];
        for(const [l,r] of bands)solidBox((l+r)/2,Y,-8.25,r-l,3.18,.2,plaster);
        if(first)for(const a of [-2.1,2.1])
          solidBox(a,2.30,-1.4,.2,.88,1.4,plaster,{crossbar:true});
        for(const [a,,d,w,h,l] of walls)solidBox(a,Y,d,w,h,l,plaster);
        for(const [a,d,w] of f.doors)if(d===-3||d===-5.26)
          solidBox(a,Y+2.32,d,w,.86,.16,oak,{crossbar:true});
        // Continuous courtyard wall with framed clear lights above a stone sill.
        for(const [l,r] of bands){
          if(f.id==='B'){solidBox((l+r)/2,Y,-.10,r-l,3.18,.20,stone);continue}
          const count=Math.round((r-l)/3.1),pitch=(r-l)/count;
          for(let k=0;k<count;k++){
            const a=l+(k+.5)*pitch;
            hit([a,Y,-.1,pitch,3.18,.2]);
            for(const e of [-1,1])slab(a+e*(pitch/2-.18),Y+1.59,-.10,.36,3.18,.20,stone);
            slab(a,Y+.48,-.10,pitch-.72,.96,.20,stone);
            slab(a,Y+2.94,-.10,pitch-.72,.48,.20,stone);
            for(const h of [1.36,2.26])part(root,a,Y+h,-.10,pitch-.72,h===1.36?.8:.88,.025,glass);
            slab(a,Y+1.79,-.10,pitch-.72,.06,.09,baseMetal);
            slab(a,Y+1.83,-.13,.05,1.74,.05,baseMetal);
          }
        }
        if(!first)solidBox(2.1,Y+2.3,-1.4,.16,.88,1.4,oak,{crossbar:true});
        for(const {mid,fixtures} of wash){
          const china='#f0f2eb',steel='#748185';
          for(const row of fixtures)hit([row[0],Y,...row.slice(2)]);
          slab(mid+.34,Y+.98,-7.04,.07,1.96,2.22,'#728781');
          slab(mid-1.30,Y+.80,-4.22,.46,.12,1.32,china);
          for(const z of [-4.55,-3.89]){
            slab(mid-1.27,Y+.862,z,.29,.004,.41,'#a6c0c4');
            slab(mid-1.46,Y+.95,z,.045,.18,.05,steel);
            slab(mid-1.39,Y+1.03,z,.1,.04,.05,steel);
          }
          for(const x of [mid-.86,mid+.96]){
            slab(x,Y+.18,-7.68,.32,.36,.52,china);
            slab(x,Y+.4,-7.69,.48,.08,.74,china);
            slab(x,Y+.441,-7.60,.32,.002,.38,'#9eb4b2');
            slab(x,Y+.64,-7.98,.44,.40,.16,china);
          }
          slab(mid-1.495,Y+.84,-7.22,.05,.05,1.28,steel);
          slab(mid-.73,Y+.87,-8.09,1.16,.05,.05,steel);
          const lens=new T.Mesh(geometry,diffuser);
          lens.scale.set(.96,.04,.29);lens.position.set(mid,Y+3.15,-5.7);lens.userData.lightSource=true;root.add(lens);
          const task=new T.PointLight(0xfff4df,12,4,2);
          task.position.set(mid,Y+3,-5.7);task.userData.lightSource=true;root.add(task);
        }
        for(const {mid,fixtures} of runs.get(f).basement??[]){
          for(const {kind,row} of fixtures){
            const [a,,d,w,h,l]=row;
            if(kind==='board'){
              hit([a,Y+.91,d,w,h-.91,l]);
              slab(a,Y+1.59,d,w,h-.91,.09,baseMetal);
              slab(a,Y+1.59,d+.052,w-.075,h-.99,.014,'#e2e9dd');
              slab(a,Y+.94,d+.085,w-.08,.04,.05,oak);
              continue;
            }
            hit([a,Y,d,w,h,l]);
            if(kind==='shelves'){
              const end=w>l;
              for(const sign of [-1,1])
                slab(a+(end?sign*(w-.06)/2:0),Y+h/2,d+(end?0:sign*(l-.06)/2),
                  end?.06:w,h,end?l:.06,baseMetal);
              for(let n=0;n<5;n++)
                slab(a,Y+.025+(h-.05)*n/4,d,end?w-.12:w,.05,end?l:l-.12,oak);
            }else if(kind==='copier'){
              slab(a,Y+.44,d,w,.88,l,'#b6b8b1');
              slab(a,Y+.92,d,w-.05,.08,l-.14,baseMetal);
              slab(a,Y+1,d,w-.05,.08,l-.16,'#e2e2d9');
              for(const y of [.25,.51,.77])slab(a+w/2,Y+y,d,.025,.03,.54,baseMetal);
            }else{
              slab(a,Y+h-.035,d,w,.07,l,kind==='chair'?'#803c35':oak);
              for(const e of [-1,1])
                slab(a+e*(w/2-.065),Y+(h-.07)/2,d,.055,h-.07,l-.035,baseMetal);
              if(kind!=='chair')continue;
              const [u,v]=world(a,d);
              const pose=new T.Matrix4().makeRotationY(yaw+Math.PI)
                .scale(new T.Vector3(w/2.78,h/.52,1)).setPosition(u,floor+Y,v);
              queueSeat(parent,pose,offset,{get inside(){
                const p=G.player?.pos;
                if(!p||Math.abs(p.y-offset.y-floor-Y)>.57)return false;
                const [m,n]=local(p.x-offset.x,p.z-offset.z);
                // Enter and stand in the centre aisle on this side of the desk.
                return Math.abs(n-d)<.30&&
                  (Math.abs(m-mid)<.34||!!G.player.seat&&Math.abs(m-a)<.15);
              }});
            }
          }
          const lens=new T.Mesh(geometry,diffuser);
          lens.scale.set(1.24,.05,.40);lens.position.set(mid,Y+3.15,-5.54);
          lens.userData.lightSource=true;lens.userData.glass=false;root.add(lens);
          const task=new T.PointLight(0xfff3de,16,4.9,2);
          task.position.set(mid,Y+3.01,-5.54);task.userData.lightSource=true;root.add(task);
        }
        for(const [a,,d,w,h,l] of cabinets){
          hit([a,Y,d,w,h,l]);
          slab(a-w/2+.025,Y+h/2,d,.05,h,l,baseMetal);
          for(const e of [-1,1])slab(a+.025,Y+h/2,d+e*(l/2-.025),w-.05,h,.05,oak);
          for(let k=0;k<=Math.round(h/.46);k++)
            slab(a+.025,Y+.025+(h-.05)*k/Math.round(h/.46),d,w-.05,.05,l-.1,oak);
        }
        if(first){
          // Head, stop and open reveal. No glass or collision in the passage.
          for(const e of [-1,1]){
            slab(-5+e*.79,1.16,-5.26,.08,2.32,.19,oak);
            slab(-5,2.36,-5.26+e*.09,1.66,.08,.02,oak);
          }
          const task=new T.PointLight(0xffeed5,14,4.3,2);
          task.position.set(-6.47,3.03,-6.56);task.userData.lightSource=true;root.add(task);
        }
        for(const [desk,seat] of desks){
          for(const [a,,d,w,h,l] of [desk,seat]){
            hit([a,Y,d,w,h,l]);
            slab(a,Y+h-.04,d,w,.08,l,oak);
            for(const e of [-1,1])slab(a+e*(w/2-.12),Y+(h-.08)/2,d,.09,h-.08,l-.08,baseMetal);
          }
          const [a,,d,w,h]=seat,[u,v]=world(a,d);
          queueSeat(parent,new T.Matrix4().makeRotationY(yaw+Math.PI)
            .scale(new T.Vector3(w/2.78,h/.52,1)).setPosition(u,floor+Y,v),offset,{get inside(){
              const p=G.player?.pos;if(!p||Math.abs(p.y-base-Y)>.62)return false;
              const [m,n]=local(p.x-offset.x,p.z-offset.z);
              if(first){
                // Approach from the aisle at the side of each chair. Restore
                // the same aisle position on stand and keep the seat on reload.
                const side=(m-a)*(a< -5?1:-1);
                return Math.abs(n-d)<.26&&((side>.89&&side<1.37)||
                  (!!G.player.seat&&Math.abs(side)<.20));
              }
              return Math.abs(m-a)<.68&&n>d-.2&&n<d+1.42;
            }});
          const lens=new T.Mesh(geometry,diffuser);
          lens.scale.set(.94,.05,.28);lens.position.set(a,Y+3.15,d);lens.userData.lightSource=true;root.add(lens);
        }
      }
      // Keep the top of the shaft clear of the 3.65 m lift surround.
      for(const [a,d,w,l] of [[2,-2.8,20,5.6],[.4,-6.975,16.8,2.75],[11.9,-6.975,.2,2.75],[10.3,-8.25,3,.2]])
        solidBox(a,9.90,d,w,.50,l,clay,{crossbar:true});
      solidBox(cx,10.37,cz,3,.03,2.55,clay,{crossbar:true});
      // Stage a private replacement. Neither the active rig nor its gates,
      // seats, cover, moving rows or controls belong to the candidate.
      let trip=bank?.lift.singleTrip();
      if(bank){
        if(!trip||!Number.isFinite(trip.y)||bank.plans.length!==plans.length||
          plans.some(f=>!bank.plans.some(p=>p.id===f.id&&p.y===f.y)))
          throw new Error('170 incompatible lift stops');
        if(trip.riding&&base!==bank.base)throw new Error('170 occupied datum change');
      }
      const radius=Math.max(.4,G.player?.shape?.r||0)+.018;
      const atGate=Math.abs(rx-cx)<1.37+radius&&Math.abs(rz-gate)<radius+.19;
      const atStop=rider&&plans.find(f=>{
        const y=rider.y-base-f.y;
        return y>=-.2&&y<2.56;
      });
      if(!trip&&atStop&&inCar(rx,rz))
        trip={from:atStop.id,y:atStop.y,open:1,riding:false,protectClosing:true};
      if(atGate&&atStop){
        // Never open onto an empty shaft. A rider already in motion
        // retains the closed car. A parked gate starts clear at first bind.
        if(!trip||trip.y===atStop.y&&trip.from===atStop.id){
          trip={from:atStop.id,y:atStop.y,open:1,riding:false,protectClosing:true};
        }
      }
      const rig=new T.Group(),faces=[];
      const record=wall=>(...args)=>faces.push({wall,args});
      const lift=installLifts({fittedJambs:true,G,T,root:rig,base,plans,zone(){},
        wall:record(true),box:record(false),liftBanks:[{id:bankId,name,xs:[cx],z:gate,dir:1,
          levels:ids,singleTrip:trip,labels:{B:'Basement',1:'Courtyard',2:'Offices',3:'Administration'}}]});
      for(const {wall,args} of faces)(wall?solidBox:slab)(...args);
      const activate=lift.prepareBind((a,d,depth=.12)=>{
        const [u,v]=world(a,d);
        return store.add(solid(offset.x+u,offset.z+v,.785,depth/2,yaw,base,base+2.56,'smooth',{noGrip:true}));
      },base);
      const car=hit([cx,lift.surface(cx,cz)-.17,cz,2.78,.17,2.55]);
      for(let j=0;j<2;j++){
        const a=track(2*j-1,initial.t);
        leaves[j].position.x=a;root.add(leaves[j]);
        hits.push(hit([a,...moving[j].slice(1)],{sweepRadius:1.6}));
      }
      const next={parent,root,store,unit:{rig,lift},plans,lift,car,base,hits,hit,offset,leaves,floor,rise:floor-grade,ramp};
      mounts.stage(next,()=>{
        activate();
        live=next;stamp=undefined;held=initial.near;
        obstacles.length=blocks.length;
        obstacles.push(...runs.get(plans[0]).rows,...moving);
        place(initial.t);
        for(const args of seats)addBench(...args);
        (G.sys.rainCovers??=new Map()).set(root,[{x:2,z:-4.175,w:20,t:8.35,bottom:-3.54,top:10.4}]);
      },owned=>{
        if(owned&&live===next){live=null;obstacles.length=blocks.length}
        if(!owned&&!rig.parent)rig.traverse(m=>{
          if(m.isInstancedMesh){m.geometry.dispose();m.material.dispose();m.dispose?.()}
        });
        unbind?.();G.sys.rainCovers?.delete(root);
        geometry.dispose();diffuser.dispose();glass.dispose();metal.dispose();
      });
    },
    drawElevation(b,{i,box,base,top}){
      if(i!==2)return true;
      const sill=stagedFloors.get(b)??live?.floor;
      if(Number.isFinite(sill))b.doors.push({...door,y:sill});
      return true;
    }
  };
  const [u,v]=center;
  cell.houses.push({...handmade,x:u,z:v,size:167,anchor:{x,z},name,levels:3,
    rim:[[world(-8,-8.35),world(12,-8.35),world(12,0),world(-8,0)]],
    campusArt:art,height:10.4,shape:'flat',pitched:false,unknown:false,colour:stone,tile:clay});
}

// Local survey coordinates in metres. OSM 1537948106, 689423955,
// 1537948107 and 1537948100. End on the court side of the shared wall.
export const court170={
  route:[[62.94,-86.79],[59.52,-86.79],[59.41,-96.22],[63.02,-96.22],
    [62.74,-103.4],[77.74,-103.36],[77.63,-113.4]],
  strips:[[59.08,-87.42,61.89,-86.16],[61.89,-87.42,63.99,-86.79],
    [59.02,-95.77,59.99,-87.42],[59.02,-96.81,63.89,-95.77],
    [61.99,-102.37,63.89,-96.81],[61.99,-104.35,78.96,-102.37],
    [76.39,-113.98,78.96,-104.35],[69.96,-109.2,71.39,-104.35]],
  rack:[70.68,-109.88]
};

// https://campus-map.stanford.edu/images_repo/bldg/01-170/01-170-1.jpg
// Open timber shade at the entry. No rain slab across the slats.
// A guarded common threshold serves only the immediate F1 landing.
function drawCourt170({at,face,dx,dz},ground,{box},store,o){
  const yaw=-Math.atan2(dz,dx),mid=77.63;
  function solid(a,t,low,high,w,d,tint,rail=false){
    const [u,v]=at(a,t);
    box(u,(low+high)/2,v,w,high-low,d,yaw,tint);
    if(store&&o)store.add(contact(o.x+u,o.z+v,w/2,d/2,yaw,
      o.y+low,o.y+high,'smooth',{noGrip:true,crossbar:rail}));
  }
  const posts=[];
  for(const a of [mid-1.62,mid+1.62])for(const t of [face+1.05,face+7.95])
    posts.push([a,t,ground(...at(a,t))]);
  const y=Math.max(...posts.map(p=>p[2]),ground(...at(mid,face+4.5)))+2.84;
  for(const [a,t,h] of posts){
    solid(a,t,h-.13,h+.33,.35,.35,'#bf9e74');
    solid(a,t,h+.33,y,.22,.22,'#66442f');
    solid(a,t,y-.27,y-.12,.32,.32,'#493625');
  }
  for(const side of [-1,1])
    solid(mid+side*1.62,face+4.5,y,y+.24,.21,8.25,'#513922',true);
  for(let j=0;j<15;j++)
    solid(mid,face+.52+j*.565,y+.24,y+.39,4.16,.11,j%3?'#6c4a34':'#77533b',true);
  // Uncovered bicycle parking node 14008308729. Keep the central
  // approach between the two banks free. No bike spawn or rental pin.
  const [a,t]=court170.rack;
  for(const side of [-1,1])for(const dt of [-1.44,0,1.44]){
    const u=a+side*1.25,v=t+dt;
    const q=Math.max(ground(...at(u,v-.38)),ground(...at(u,v+.38)))+.77;
    for(const d of [-.38,.38]){
      const h=ground(...at(u,v+d));
      solid(u,v+d,h-.09,q,.052,.052,'#424a46');
    }
    solid(u,v,q,q+.052,.052,.812,'#66716c',true);
  }
}

// Open both faces below the elevated span. No default door, glass,
// shop sign or light panel across the public path.
function gateFinish(b,kit){
  const {i,x,z,u,v,l,base,quad}=kit;
  if(i!==0&&i!==2)return;
  const {p,band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  if(i===0){
    const rim=b.rim[0];
    quad(...rim.map(([a,d])=>[a,base,d]),'#ab8158');
    const run=Math.hypot(rim[3][0]-x,rim[3][1]-z);
    for(let j=1;j<6;j++)band(l/2,base-.04,-run*j/6,l,.08,.14,'#7b5038');
  }
  const mid=l/2,spring=base-2.37;
  for(const side of [-1,1]){
    const a=mid+side*(mid+.13);
    band(a,spring-1.78,.08,.26,3.56,.19,stone);
    for(const y of [.06,-.12,-3.33])band(a,spring+y,.1,.47,.16,.27,cream);
  }
  const arch=(j,r,d)=>p(mid+r*Math.cos(j*Math.PI/16),spring+r*.86*Math.sin(j*Math.PI/16),d);
  for(let j=0;j<16;j++){
    const a=arch(j,mid,.12),c=arch(j+1,mid,.12);
    const f=arch(j,mid+.27,.12),e=arch(j+1,mid+.27,.12);
    quad(a,c,e,f,j===7||j===8?cream:j%2?stone:'#cc9565');
    quad(f,e,[e[0],base,e[2]],[f[0],base,f[2]],stone);
    quad(a,arch(j,mid,-.3),arch(j+1,mid,-.3),c,shade);
    const r=arch(j,mid,-.3),s=arch(j+1,mid,-.3);
    quad(s,r,[r[0],base,r[2]],[s[0],base,s[2]],'#ba885f');
  }
  band(mid,base+.2,.04,l,.18,.22,cream);
}

// Preserve the side arcades. Standard building parts for the
// shafts and canopy keep the sheltered path open and the roof landable.
// https://community.stanford.edu/ and https://debate.groups.stanford.edu/
// Inner Quad, Stanford CS147 ConverStation (2019), slide 5, looking
// along the arcade. Round shafts, scrolls, rust border and diagonal field.
// https://hci.stanford.edu/courses/cs147/2019/au/projects/EducationalTechnology/ConverStation/needfinding.pdf#page=5
// Photo estimates. One shaft per existing plinth, including the corners.
// The square foot remains the post's contact and the roof keeps its datum.
function arcadeColumn(b,kit){
  if(kit.i)return true;
  const {x,z,u,v,l,base,quad,tri}=kit;
  const {p,band}=surface(b.x,b.z,(u-x)/l,(v-z)/l,kit);
  const section=(r,h,k)=>p(r*Math.cos(k*Math.PI/6),base+h,r*Math.sin(k*Math.PI/6));
  const rings=[[.39,.21],[.39,.27],[.345,.32],[.36,.36],[.33,.405],
    [.319,2.43],[.36,2.47],[.36,2.52],[.325,2.55],[.49,2.96]];
  band(0,base-.42,0,.78,1.27,.78,'#b38456');
  for(let j=1;j<rings.length;j++){
    const a=rings[j-1],c=rings[j];
    for(let k=0;k<12;k++){
      const color=j===5?(k%3===1?'#dcae77':stone):j===9?'#bd8954':j%2?cream:'#c29362';
      quad(section(...a,k),section(...a,k+1),section(...c,k+1),section(...c,k),color);
    }
  }
  band(0,base+3.005,0,1.04,.11,1.04,'#cb975f');
  band(0,base+3.115,0,1.13,.13,1.13,cream);
  // Paired volutes on four faces. Turn the relief with the column.
  for(let face=0;face<4;face++){
    const c=Math.cos(face*Math.PI/2),s=Math.sin(face*Math.PI/2);
    const at=(a,y,d)=>p(a*c-d*s,base+y,d*c+a*s);
    for(const sign of [-1,1]){
      const center=at(sign*.338,2.83,.514);
      const rim=k=>at(sign*(.338+.122*Math.cos(k*Math.PI/5)),2.83+.122*Math.sin(k*Math.PI/5),.49);
      for(let k=0;k<10;k++){
        const a=rim(k),d=rim(k+1);
        tri(center,a,d,k<5?cream:'#cc995d');
        tri(at(sign*.15,2.58,.31),d,a,stone);
      }
    }
    tri(at(-.105,2.95,.48),at(0,2.62,.4),at(.105,2.95,.48),cream);
  }
  return true;
}

// Sample the same terrain as the class plates. Each row shares its diamond
// tips with the next, including the two half tiles against the edging.
function arcadePaving(p,ground,quad,tri,length){
  const grade=ground.pavingBase??ground;
  const count=Math.max(1,Math.round(length/.88)),step=length/count;
  const row=a=>[.05,.22,.66,1.10,1.54,1.98,2.42,2.62,2.82,3.2].map(d=>{
    const [x,,z]=p(a,0,-d);
    return [x,grade(x,z)+.091,z];
  });
  let left=row(0);
  for(let i=0;i<count;i++){
    const mid=row((i+.5)*step),right=row((i+1)*step);
    for(const j of [0,6,7,8])
      quad(left[j],left[j+1],right[j+1],right[j],j===7?'#eadaba':j===8?'#bca78d':'#ae6651');
    for(let j=1;j<6;j++){
      const rose=(j+i)%3?'#c68c77':'#ba826e',sand='#dfc49c';
      if(j%2){
        tri(left[j],left[j+1],mid[j+1],rose);
        tri(left[j],mid[j+1],right[j],sand);
        tri(right[j],mid[j+1],right[j+1],rose);
      }else{
        tri(left[j],left[j+1],mid[j],rose);
        tri(left[j+1],right[j+1],mid[j],sand);
        tri(mid[j],right[j+1],right[j],rose);
      }
    }
    left=right;
  }
}

function gallery(houses,court,common,door){
  const run=2.78;
  for(let i=0;i<4;i++){
    const [x,z]=court[i],[u,v]=court[(i+1)%4],l=Math.hypot(u-x,v-z);
    const dx=(u-x)/l,dz=(v-z)/l;
    const at=(a,d)=>[x+dx*a+dz*d,z+dz*a-dx*d];
    const a=(door.x-x)*dx+(door.z-z)*dz,dist=(door.x-x)*dz-(door.z-z)*dx;
    const pad=door.length/2+.48;
    const spans=Math.abs(dist)<1.5&&a>pad+10&&a<l-pad-10?[[run,a-pad],[a+pad,l-run]]:[[run,l-run]];
    function piece(start,end,lo,hi,height,fields){
      const [x,z]=at((start+end)/2,(lo+hi)/2);
      houses.push({...common,x,z,height,levels:1,size:(end-start)*(hi-lo),
        rim:[[at(start,hi),at(end,hi),at(end,lo),at(start,lo)]],...fields});
    }
    // One folded tile roof above each corner post. Leave the passage open.
    piece(0,run,0,run,6.39,{part:'band',lift:5.93,campusArt:{wall:quadReturn,roof:cornerRoof,
      components:[{id:'stanford-main-quad/return/'+i,glass:false,lightSource:false}]}});
    for(const [start,end] of spans){
      const n=Math.round((end-start)/6.25),step=(end-start)/n;
      for(let j=0;j<=n;j++){
        if(j===n&&end===l-run)continue;
        const m=start+j*step;
        piece(m-.39,m+.39,run-.39,run+.39,3.18,{part:'post',campusArt:{
          wall(){},drawElevation:arcadeColumn,
          components:[{id:'stanford-main-quad/arcade/'+i+'/'+start+'/'+j+'/stone',glass:false,lightSource:false}]
        }});
      }
      // Preserve the original north pendant IDs across the other runs.
      // From 50 into the southeast return at 40, then north past 30.
      // Resolve by church axes, not the tile's cyclic vertex order.
      const dot=dx*door.dx+dz*door.dz,turn=dx*door.dz-dz*door.dx;
      const eastReturn=turn>.98&&dist>78&&dist<96&&l>66&&l<82;
      const eastFront=Math.abs(dist)<1.5&&start===a+pad&&dot>.98;
      // 01-060-1 and 01-070-1: the two runs meet at the southwest
      // return. Use their existing tile slopes and real post spacing.
      const westFront=Math.abs(dist)<1.5&&end===a-pad&&dot>.98;
      const westReturn=turn<-.98&&dist>78&&dist<96&&l>66&&l<82;
      const north=Math.abs(Math.abs(dist)-73.7)<2&&a>start&&a<end;
      piece(start,end,0,run+.42,6.39,{part:'band',lift:5.93,
        campusArt:{wall:archway,roof:tileWalk,n,fixtures:true,
          // 01-110-1, 01-001-1 and 01-010-1 show one uninterrupted
          // tiled eave above both passages, terminating at the valleys.
          clayEnds:eastFront||eastReturn||westFront||westReturn||(north&&dot<-.98),eastReturn,
          westFront,westReturn,northWalk:north&&dot<-.98,
          arcadeId:north?'north':'side-'+i+'-'+(start===run?'first':'second'),
          components:['paving','voussoirs','timber'].map(part=>({
            id:'stanford-main-quad/arcade/'+i+'/'+start+'/'+part,glass:false,lightSource:false
          }))}});
    }
  }
}

// Building 60. The western Quad is one perforated shell. Fit the
// photographed roof on its existing deck, never across a return or hole.
// Stanford ADAMAP01-060, 15 Sep 2000 p1, and 01-060-1.jpg.
// 01-050-1, 01-060-1, 01-070-1: tall grouped openings and separate
// lights above the closed timber pairs. Keep the existing door stations.
function quadTriplets(k,church,id,west,first=0,ashlar=false){
  const {x,z,u,v,l,base,top,T,parent,quad}=k;
  const n=Math.round(l/6.4),step=l/n,stop=west?l:4*step;
  const {p,band}=surface(x,z,(u-x)/l,(v-z)/l,k);
  const [tx,,tz]=p(stop,base,0);
  // The suffix keeps its measured start and end. Run the shared
  // cutter there once, never behind the replacement glazing.
  if(!west&&!quadElevation({campusArt:{door:church}},{...k,x:tx,z:tz,l:l-stop}))return false;
  const positions=[],components=[];
  const panel=(a,b,y,h,d,w,color)=>band((a+b)/2,(y+h)/2,d,b-a,h-y,w,color,'windowFrame');
  const stonework=(a,b,y,h)=>panel(a,b,y,h,-.1825,.415,stone);
  const wood='#66432f',high=base+4.46;
  let last=first*step;
  for(let j=first;j<(west?n:4);j++){
    const timber=j%4===2,mid=(j+.5)*step,r=timber?1.095:Math.min(2.22,step*.346);
    if(west){
      const [a,,d]=p(mid,0,0);
      if(Math.hypot(a-church.x,d-church.z)<church.length/2+step*.32)continue;
    }
    const left=mid-r,right=mid+r,low=base+(timber?2.58:1.07);
    const start=positions.length/3;
    stonework(last,left,base-9,top);
    stonework(left,right,base-9,timber?base-.24:low);
    stonework(left,right,high,top);
    last=right;
    if(timber){
      // Existing closed pair only. No interactive marker here.
      for(const sign of [-1,1]){
        const m=mid+sign*r/2;
        band(m,base+1.17,-.15,r,2.82,.14,'#55352a','windowFrame');
        for(const h of [.64,1.85])band(m,base+h,-.067,r-.17,1.03,.045,'#704934','windowFrame');
        band(m-sign*(r/2-.12),base+1.06,0,.044,.31,.06,'#c5995b','windowFrame');
      }
    }else panel(left-.12,right+.12,low-.145,low,.026,.30,cream);
    const cols=timber?2:3;
    for(let q=0;q<cols;q++){
      const a=left+q*2*r/cols,b=left+(q+1)*2*r/cols;
      const L=p(a,low,-.15),R=p(b,low,-.15),U=p(a,high,-.15),V=p(b,high,-.15);
      for(const pt of [L,R,V,L,V,U])positions.push(...pt);
    }
    for(let q=0;q<=cols;q++){
      const a=left+q*2*r/cols;
      // 01-090-1 and 01-100-1. Deep stone crosses with a separate
      // dark sash on the inside of each reveal, not timber-only banks.
      if(ashlar){
        band(a,(high+low)/2,-.018,.225,high-low,.245,stone,'windowFrame');
        band(a,(high+low)/2,-.146,.30,high-low,.052,wood,'windowFrame');
      }else band(a,(high+low)/2,-.10,.134,high-low,.225,wood,'windowFrame');
    }
    for(const y of (timber?[low,base+3.57,high]:[low,base+2.58,base+3.57,high]))
      if(ashlar){
        band(mid,y,.018,r*2+.235,.21,.235,cream,'windowFrame');
        band(mid,y,-.132,r*2,.285,.06,wood,'windowFrame');
      }else band(mid,y,-.068,r*2,.135,.23,wood,'windowFrame');
    components.push({id:id+(west?'/west-bank/':'/east-bank/')+j,glass:true,lightSource:false,
      start,count:positions.length/3-start});
  }
  stonework(last,stop,base-9,top);
  band((stop+first*step)/2,top-.29,.12,stop-first*step,.24,.4,cream,'windowFrame');
  if(!west)quad(p(0,top-.78,.9),p(stop,top-.78,.9),p(stop,top,0),p(0,top,0),'#ba563c');
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:'#87a9ac',roughness:.29,
    side:T.DoubleSide,transparent:true,opacity:.36,depthWrite:false});
  mat.forceSinglePass=true;
  const glass=new T.Mesh(geo,mat);
  glass.name=id+(west?'/west-bank':'/east-bank');glass.userData.components=components;
  glass.userData.glass=true;glass.userData.lightSource=false;
  geo.addEventListener('dispose',()=>mat.dispose());
  parent.add(glass);
  return true;
}

function physicsHip(main,door){
  const art=main.campusArt,loop=main.rim[0];
  if(!art.courtRange||art.roof)return;
  const {x,z,dx,dz}=door;
  const along=([a,b])=>(a-x)*dx+(b-z)*dz;
  const deep=([a,b])=>(b-z)*dx-(a-x)*dz;
  const edges=[];
  for(let i=0;i<loop.length;i++){
    const a=loop[i],b=loop[(i+1)%loop.length];
    if(along(a)<-60&&along(b)>-27&&Math.abs(deep(a))<2&&Math.abs(deep(b))<2)
      edges.push(i);
  }
  if(edges.length!==1)return;
  const i=edges[0],A=loop[i],B=loop[(i+1)%loop.length];
  const previous=art.drawElevation,sky=art.skyline;
  const westEdge=(i+loop.length-1)%loop.length,P=loop[westEdge];
  const westRun=Math.abs(along(P)-along(A))<2&&deep(P)<-65&&deep(P)>-82;
  const physics=fit(-44,14.25,15);
  const span=Math.hypot(B[0]-A[0],B[1]-A[1]);
  const corner=span>65&&span<86?fit(-76,9.4,14.5):null;
  // 01-090, map of Main Quad (2022). North end of west walk.
  // The long wall points south. Limit hips by all real rear edges.
  const ninety=westRun?fitEdge(deep(P)+14,12.9,18,P,A,westEdge,deep):null;
  // 01-100 is on the perpendicular edge, beyond the north passage.
  // Require that passage reveal and the unbroken return to the same P.
  const northEdge=(westEdge+loop.length-1)%loop.length,Q=loop[northEdge];
  const northRun=westRun&&Math.abs(along(Q)+3.55)<.05&&
    Math.abs(deep(P)-deep(Q))<2&&Math.abs(along(P)+87.5)<2;
  const hundred=northRun?fitEdge(-along(P)-10.6,9.55,17.4,Q,P,northEdge,
    point=>-along(point)):null;
  // The 2022 Stanford Quad sheet places 110 between the low links,
  // roughly 20 to 58 m west of center. Trim the span at both shoulders.
  const northLength=northRun?Math.hypot(Q[0]-P[0],Q[1]-P[1]):0;
  const roof110=northRun&&Math.round(northLength/6.4)===13?
    fitEdge(39,17.5,18,Q,P,northEdge,point=>-along(point)):null;
  // 2022 Main Quad plan. Require both sides of the existing 10
  // passage, not the long uncut fallback edge. The rim was reindexed
  // when the east wing was separated, so match the actual coordinates.
  const frontage=(east,west)=>loop.flatMap((a,j)=>{
    const b=loop[(j+1)%loop.length];
    return Math.abs(along(a)-east)<(east===87.5?1.5:.05)&&
      Math.abs(along(b)-west)<.05&&Math.abs(deep(a)+74.1)<1.2&&
      Math.abs(deep(b)+74.1)<1.2?[j]:[];
  });
  const one=frontage(tenWalk.west,1.05),ten=frontage(87.5,tenWalk.east);
  const splitNorth=one.length===1&&ten.length===1;
  function northHip(j,center,w,d){
    if(!splitNorth)return;
    return fitEdge(-center,w,d,loop[j],loop[(j+1)%loop.length],j,q=>-along(q));
  }
  const roofOne=northHip(one[0],39,17.4,18);
  const roofTen=northHip(ten[0],76,9.7,18);
  function ridgeContact(b,k,draw){
    if(!draw)return;
    const roof=draw(b,k.top,k),o=k.offset;
    if(k.store&&o)k.store.add(contact(o.x+roof.x,o.z+roof.z,roof.w,roof.d,roof.yaw,
      o.y+k.top-.31,o.y+roof.top,'roof',{
        sampleTop:(x,z)=>o.y+roof.height(x-o.x,z-o.z)
      }));
  }
  if(physics)art.roof=physics;
  art.skyline=(b,top,triangle)=>{
    sky?.(b,top,triangle);
    const kit={tri:triangle,box(){}};
    physics?.(b,top,kit);
    corner?.(b,top,kit);
    ninety?.(b,top,kit);
    hundred?.(b,top,kit);
    roof110?.(b,top,kit);
    roofOne?.(b,top,kit);
    roofTen?.(b,top,kit);
  };
  art.drawElevation=(b,k)=>{
    if(splitNorth&&k.top-k.base>5.45&&(k.i===one[0]||k.i===ten[0])){
      const a=loop[k.i],bEnd=loop[(k.i+1)%loop.length];
      if(Math.hypot(k.x-a[0],k.z-a[1])<.02&&Math.hypot(k.u-bEnd[0],k.v-bEnd[1])<.02){
        if(k.i===ten[0]){
          // Keep the hand-fitted pair of office doors and glass in 10.
          const drawn=previous(b,k);
          if(drawn)ridgeContact(b,k,roofTen);
          return drawn;
        }
        if(Math.round(k.l/6.4)===9){
          // 01-001-1. First seven stations from the courtyard passage.
          // Two low banks continue alongside the central opening.
          const u=k.x+(k.u-k.x)*7/9,v=k.z+(k.v-k.z)*7/9;
          const link={...k,x:u,z:v,l:k.l*2/9,quad(){}};
          if(!quadElevation({campusArt:{door}},link))return previous(b,k);
          quadTriplets({...k,u,v,l:k.l*7/9},door,'stanford-01-001',true,0,true);
          ridgeContact(b,k,roofOne);
          return true;
        }
      }
    }
    if(northRun&&k.i===northEdge&&k.l>80&&k.l<88&&k.top-k.base>5.45&&
       Math.hypot(k.x-Q[0],k.z-Q[1])<.02&&Math.hypot(k.u-P[0],k.v-P[1])<.02){
      const n=Math.round(k.l/6.4),first=n-3,t=first/n;
      // 01-110-1: four stone-divided banks flanking two transomed
      // pairs. Keep the two low links, 100 and the passage in place.
      const lead={...k,l:k.l*t,u:k.x+(k.u-k.x)*t,v:k.z+(k.v-k.z)*t};
      const step=k.l/n;
      if(n===13&&2*step>=12){
        const strip=(a,b)=>({...k,
          x:k.x+(k.u-k.x)*a/n,z:k.z+(k.v-k.z)*a/n,
          u:k.x+(k.u-k.x)*b/n,v:k.z+(k.v-k.z)*b/n,l:step*(b-a)});
        // Both short links contain window pairs only. The outer-eave
        // quad is omitted under the separately modeled arcade roof.
        const link=(a,b)=>quadElevation({campusArt:{door}},{...strip(a,b),quad(){}});
        if(!link(0,2))return previous(b,k);
        link(8,first);
        // Start at station 2 on the original grid, keeping doors 2 and 6.
        quadTriplets(strip(0,8),door,'stanford-01-110',true,2,true);
      }else if(!quadElevation({campusArt:{door,courtRange:[k.i,k.i]}},lead))
        return previous(b,k);
      ridgeContact(b,k,hundred);
      ridgeContact(b,k,roof110);
      return quadTriplets(k,door,'stanford-01-100',true,first,true);
    }
    // Stanford Main Quad map 2022 and 01-080-1. Five south bays
    // on the shared return. Keep 90's original narrow banks and pitch.
    if(westRun&&k.i===westEdge&&k.l>66&&k.l<82&&k.top-k.base>5.45&&
       Math.hypot(k.x-P[0],k.z-P[1])<.02&&Math.hypot(k.u-A[0],k.v-A[1])<.02){
      const n=Math.round(k.l/6.4),first=n-5,t=first/n;
      // The short prefix uses the standard non-court cutter. Its only
      // quad is the outer eave, already supplied by the inner arcade.
      const lead={...k,l:k.l*t,u:k.x+(k.u-k.x)*t,v:k.z+(k.v-k.z)*t,quad(){}};
      const step=k.l/n,cut=4*step;
      if(lead.l-cut>=12){
        const u=k.x+(k.u-k.x)*4/n,v=k.z+(k.v-k.z)*4/n;
        // Keep the intervening low connector on its own original grid.
        // Four banks are a whole timber cycle, so no door changes station.
        if(!quadElevation({campusArt:{door}},{...lead,x:u,z:v,l:lead.l-cut}))
          return previous(b,k);
        quadTriplets({...k,u,v,l:cut},door,'stanford-01-090',true,0,true);
      }else if(!quadElevation({campusArt:{door}},lead))return previous(b,k);
      ridgeContact(b,k,ninety);
      return quadTriplets(k,door,'stanford-01-080',true,first);
    }
    if(k.i===i&&k.l>65&&k.l<86&&k.top-k.base>5.45){
      // 01-070 is a second hip on this continuous host. The district
      // already owns the 60 sampler. Bind just the return to this store.
      if(corner){
        const roof=corner(b,k.top,k),o=k.offset;
        if(k.store&&o)k.store.add(contact(o.x+roof.x,o.z+roof.z,roof.w,roof.d,roof.yaw,
          o.y+k.top-.31,o.y+roof.top,'roof',{
            sampleTop:(x,z)=>o.y+roof.height(x-o.x,z-o.z)
          }));
      }
      return quadTriplets(k,door,'stanford-main-quad',true);
    }
    return previous(b,k);
  };
  function fit(station,w,maxDepth){
    return fitEdge(station,w,maxDepth,A,B,i,along);
  }
  function fitEdge(station,w,maxDepth,A,B,i,along){
    if(station-w<along(A)+.20||station+w>along(B)-.20)return;
    const length=Math.hypot(B[0]-A[0],B[1]-A[1]);
    const c=(B[0]-A[0])/length,s=(B[1]-A[1])/length;
    const t=(station-along(A))/(along(B)-along(A));
    const X=A[0]+t*(B[0]-A[0]),Z=A[1]+t*(B[1]-A[1]);
    const local=([a,b])=>[(a-X)*c+(b-Z)*s,(b-Z)*c-(a-X)*s];
    // Limit the rectangle by the closest positive return over the entire
    // width, including vertices inside the span and oblique crossings.
    const near=.04;
    let far=maxDepth;
    for(const ring of main.rim)for(let j=0;j<ring.length;j++){
      if(ring===loop&&i===j)continue;
      const [a,b]=local(ring[j]),[u,v]=local(ring[(j+1)%ring.length]);
      const limit=w+.16;
      if(Math.max(a,u)<-limit||Math.min(a,u)>limit)continue;
      const cut=q=>Math.max(0,Math.min(1,(q-a)/(u-a)));
      const h=q=>Math.abs(u-a)<1e-7?(q<0?b:v):b+(v-b)*cut(q);
      const l=h(-limit),r=h(limit);
      if(Math.max(l,r)<=0)continue;
      far=Math.min(far,Math.min(l,r)-.16);
    }
    if(far<8)return;
    const d=(far-near)/2,m=(far+near)/2;
    const cx=X-m*s,cz=Z+m*c,yaw=-Math.atan2(s,c);
    const pitch=(walkHeight-6.39)/3.20;
    return (b,cap,{tri,box})=>{
      const ridge=cap+d*pitch;
      const pt=(a,v,h)=>[cx+c*a-s*v,h,cz+s*a+c*v];
      // Four trapezoidal courses shrink to a single ridge. No extra
      // underside or second perimeter. The original flat deck stays below.
      const n=Math.ceil(d/.39),palette=[clay,'#be603d','#c86540','#cd714b'];
      for(let j=0;j<n;j++){
        const q=d*j/n,r=d*(j+1)/n;
        for(const sign of [-1,1]){
          const row=(a,end)=>{
            const u=w-a,v=d-a,h=cap+pitch*a;
            return end?[pt(sign*u,-v,h),pt(sign*u,v,h)]:
              [pt(-u,sign*v,h),pt(u,sign*v,h)];
          };
          for(const end of [false,true]){
            const [a,b]=row(q,end),[e,f]=row(r,end);
            const tint=palette[(j+(end?2:0))%4];
            const flip=end===(sign>0);
            tri(a,flip?e:b,flip?b:e,tint,true);
            if(!end||j+1<n)tri(b,flip?e:f,flip?f:e,tint,true);
          }
        }
      }
      box(cx,ridge+.036,cz,2*(w-d)+.16,.12,.21,yaw,'#ad5236');
      return {x:cx,z:cz,w,d,yaw,top:ridge+.096,height(a,b){
        const u=Math.abs((a-cx)*c+(b-cz)*s),v=Math.abs((b-cz)*c-(a-cx)*s);
        if(u<=w-d+.08&&v<=.105)return ridge+.096;
        return cap+pitch*Math.max(0,Math.min(w-u,d-v));
      }};
    };
  }
}

// Return the diagonal paving between the two perpendicular arcade
// strips. The post at the court corner remains the collision owner.
function quadReturn(b,kit){
  if(kit.i!==0)return;
  const {ground,tri,quad,base,x,z,u,v,l}=kit;
  const {p,band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const grade=ground.pavingBase??ground;
  const pt=(a,d)=>{
    const [X,,Z]=p(a,0,-d);
    return [X,grade(X,Z)+.091,Z];
  };
  // Continue the perimeter band widths and mitre the two inner borders.
  const edges=[0,.4,.84,1.28,1.72,2.16,2.38,2.58,l];
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const a=edges[i],d=edges[j],c=edges[i+1],e=edges[j+1];
    const A=pt(a,d),B=pt(c,d),C=pt(c,e),D=pt(a,e);
    if(i>=5||j>=5){
      const color=k=>k===6?'#eadaba':k===7?'#bca78d':'#ae6651';
      if(i===j){
        tri(A,C,B,color(i));tri(A,D,C,color(j));
      }else quad(A,D,C,B,color(Math.max(i,j)));
    }else{
      const m=pt((a+c)/2,(d+e)/2),rose=(i+j)%2?'#ba826e':'#c68c77';
      tri(A,D,m,rose);tri(D,C,m,'#dfc49c');
      tri(C,B,m,rose);tri(B,A,m,'#dfc49c');
    }
  }
  // Timber underside between the two existing rafters. No new support
  // at walking height, and no vertical panel across the turn.
  for(let j=0;j<7;j++)band((j+.5)*l/7,base-.041,-l/2,l/7-.007,.082,l,
    j%2?'#674531':'#704b34');
  for(const d of [.37,l-.37])band(l/2,base-.184,-d,l,.204,.14,'#593822');
}

function cornerRoof(b,top,kit){
  const [[x,z],[u,v]]=b.rim[0],l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l;
  const {p,yaw}=surface(x,z,dx,dz,kit);
  // The eaves project .42 m past the post on both adjoining runs.
  const rise=walkHeight-6.39,slope=rise/(l+.42);
  const valley=p(l,top+rise-l*slope,0),corner=p(0,top+rise,-l);
  kit.tri(corner,p(0,top+rise,0),valley,clay,true);
  kit.tri(corner,valley,p(l,top+rise,-l),'#cb6948',true);
  return {x:b.x,z:b.z,w:l/2,d:l/2,yaw,top:top+rise,height(a,c){
    const along=(a-x)*dx+(c-z)*dz,out=l+(a-x)*dz-(c-z)*dx;
    return top+rise-slope*Math.max(0,Math.min(l,along,out));
  }};
}

function tileWalk(b,top,kit){
  const [[x,z],[u,v],,[s,t]]=b.rim[0];
  const l=Math.hypot(u-x,v-z),d=Math.hypot(s-x,t-z),dx=(u-x)/l,dz=(v-z)/l;
  const {p,yaw}=surface(x,z,dx,dz,kit),rise=walkHeight-6.39;
  const n=Math.round(l/.49);
  if(b.campusArt?.clayEnds){
    // Campus 01-030-1: barrel courses continue up the whole slope.
    // Stop before the valley shared with the perpendicular eave.
    const lo=b.campusArt.eastReturn||b.campusArt.westReturn||b.campusArt.westFront||b.campusArt.northWalk ? .43 : 0;
    const hi=b.campusArt.westFront?l:l-.43;
    const tiles=Math.max(1,Math.round((hi-lo)/.245)),step=(hi-lo)/tiles;
    for(let j=0;j<tiles;j++){
      const a=lo+(j+.5)*step,tint=[clay,'#b45f3f','#cd724f','#ac5339'][j%4];
      const aCenter=a;
      const pt=(t,z)=>p(a+step*.47*Math.cos(t),top+.008+.083*Math.sin(t)-z*rise/d,z);
      for(let k=0;k<4;k++){
        const a=k*Math.PI/4,c=a+Math.PI/4;
        kit.tri(pt(a,.084),pt(c,.084),pt(c,-d),tint,true);
        kit.tri(pt(a,.084),pt(c,-d),pt(a,-d),tint,true);
        // Close the cut clay edge with a shallow return, leaving its bore open.
        const lip=t=>p(aCenter+step*.37*Math.cos(t),
          top+.008+.060*Math.sin(t)-.084*rise/d,.084);
        kit.tri(pt(a,.084),lip(a),lip(c),tint,true);
        kit.tri(pt(a,.084),lip(c),pt(c,.084),tint,true);
      }
    }
  }
  // Combine each pair of adjacent clay strips without changing the pattern.
  for(let i=0;i<n;i+=i%3?2:1){
    const a=i*l/n,c=Math.min(n,i+(i%3?2:1))*l/n;
    const color=i%3?clay:'#d0714c';
    kit.tri(p(a,top+rise,-d),p(a,top,0),p(c,top,0),color,true);
    kit.tri(p(c,top,0),p(c,top+rise,-d),p(a,top+rise,-d),color,true);
  }
  for(const a of [0,l])kit.tri(p(a,top,0),p(a,top,-d),p(a,top+rise,-d),stone);
  return {x:b.x,z:b.z,w:l/2,d:d/2,yaw,top:top+rise,height(a,c){
    return top+rise*Math.max(0,Math.min(1,((c-z)*dx-(a-x)*dz)/d));
  }};
}

const archCurve=Array.from({length:16},(_,i)=>{
  const angle=(i+1)*Math.PI/16;
  return [Math.cos(angle),.8*Math.sin(angle)];
});

// Stanford Inner Quad covered walk. ICO stanford-arches_0_0 and
// Stanford Impact arches symmetry show pointed opal pendants hung from
// timber beams. Alternate-beam spacing, drop and night output estimated.
function arcadeLights({T,parent,night},p,base,n,step,side){
  // One lathed profile from the tip to the ceiling rose. Duplicate the
  // neck ring so the dark metal never inherits the glass emission.
  const profile=[
    [0,-1.60],[.058,-1.54],[.14,-1.41],[.188,-1.30],[.19,-1.23],
    [.163,-1.16],[.108,-1.11],[.072,-1.10],
    [.072,-1.10],[.112,-1.085],[.112,-1.05],[.054,-1.01],
    [.038,-.96],[.015,-.96],[.015,-.37],[.092,-.35],[.092,-.29],[0,-.29]
  ];
  const geometry=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),16);
  const count=geometry.attributes.position.count,colors=new Float32Array(3*count);
  const opal=new T.Color('#f4ebd7'),bronze=new T.Color('#503e31');
  for(let i=0;i<count;i++)(i%profile.length<8?opal:bronze).toArray(colors,3*i);
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  const material=new T.MeshLambertMaterial({vertexColors:true});
  material.customProgramCacheKey=()=>'stanford-north-arcade-opal-1';
  material.onBeforeCompile=shader=>{
    shader.uniforms.arcadeNight=night;
    shader.fragmentShader='uniform float arcadeNight;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance += step(.5,vColor.r)*arcadeNight*vec3(1.24,.94,.56);');
  };
  const lamps=new T.InstancedMesh(geometry,material,Math.ceil(n/2)),matrix=new T.Matrix4();
  lamps.name='Stanford · '+side+' arcade pendants';
  const components=lamps.userData.components=[];
  for(let j=0;j<n;j+=2){
    const xyz=p((j+.5)*step,base,-1.81),id='stanford-main-quad/'+side+'/pendant-'+j;
    lamps.setMatrixAt(j/2,matrix.makeTranslation(...xyz));
    components.push({id:id+'/opal',glass:true,lightSource:true,instance:j/2,
      light:{kind:'pendant',position:[xyz[0],base-1.27,xyz[2]],outdoor:true,
        color:'#f4ebd7',control:'dusk',groupId:'stanford-main-quad/'+side}},
      {id:id+'/suspension',glass:false,lightSource:false,instance:j/2});
  }
  lamps.addEventListener('dispose',()=>{geometry.dispose();material.dispose()});
  parent.add(lamps);
}

function archway(b,kit){
  if(kit.i)return;
  const {x,z,u,v,l,base,quad}=kit;
  const {p,band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const n=b.campusArt.n,step=l/n,spring=base-2.82,r=step/2-.4;
  arcadePaving(p,kit.ground,quad,kit.tri,l);
  if(kit.fixtureKit)arcadeLights(kit.fixtureKit,p,base,n,step,b.campusArt.arcadeId);
  // Close the underside between the rear arch and the Quad wall. Cross
  // beams carry the roses at bay centres and the two intermediate rafters.
  for(let j=0;j<6;j++){
    const a=-.81-j*.395,d=a-.395;
    quad(p(0,base,a),p(l,base,a),p(l,base,d),p(0,base,d),j%2?'#674531':'#704b34');
  }
  for(let i=0;i<n;i++){
    const mid=(i+.5)*step;
    // Continue the radial beds across the passage, 1 and 10.
    const carved=b.campusArt.clayEnds;
    // A real opening. The intrados joins the shaded rear arch to the
    // sandstone face. Above it, cut the voussoirs around a light keystone.
    let a=p(mid+r,spring,0),f=p(mid+r+.4,spring,0),g=p(mid+r,spring,-.81);
    for(let j=1;j<=archCurve.length;j++){
      const [cos,sin]=archCurve[j-1];
      const c=p(mid+r*cos,spring+r*sin,0),e=p(mid+(r+.4)*cos,spring+(r+.4)*sin,0);
      const h=p(mid+r*cos,spring+r*sin,-.81);
      if(carved){
        // 01-030-1. Cut radial beds along the existing ellipse. Preserve
        // each intrados endpoint and the entire clear span underneath.
        const mix=(a,b,t,z)=>[a[0]+(b[0]-a[0])*t+z*(v-kit.z)/l,
          a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t-z*(u-kit.x)/l];
        const face=(j===8||j===9) ? .047 : .025;
        const A=mix(a,c,.017,face),C=mix(c,a,.017,face);
        const E=mix(e,f,.017,face),F=mix(f,e,.017,face);
        quad(a,c,C,A,'#a57448');quad(c,e,E,C,'#b58755');
        quad(e,f,F,E,'#bb8b58');quad(f,a,A,F,'#a8764e');
        quad(A,C,E,F,['#dfb87e','#e2bd87','#d9af77','#e7c38d'][(i*5+j)%4]);
      }else quad(a,c,e,f,j===8||j===9?cream:j%3?stone:'#cc9565');
      quad(a,c,h,g,shade);
      if(!carved)
        quad(f,e,[e[0],base,e[2]],[f[0],base,f[2]],'#dca974');
      quad(g,h,[h[0],base,h[2]],[g[0],base,g[2]],'#b28057');
      a=c;f=e;g=h;
    }
    if(carved){
      // Lay staggered courses on the spandrel. Clip each stone against
      // the same 16 chords as the arch, including both springers.
      const R=step/2,course=(base-spring)/8;
      const cuts=[[R,0],...archCurve.map(([c,s])=>[R*c,R*s])];
      const tones=['#d9b17a','#e0ba86','#deb57d','#e3bb84','#dcb480'];
      for(let row=0;row<8;row++){
        const bottom=row*course,top=bottom+course,unit=step/6;
        for(let col=0;col<6+(row%2);col++){
          const lo=Math.max(-R,-R+(col-.5*(row%2))*unit);
          const hi=Math.min(R,-R+(col+1-.5*(row%2))*unit);
          const key=(row*17+col*7+i*13)%tones.length;
          // Faces at the original wall plane. Small changes of depth
          // at the top lip give the horizontal bed a beveled edge.
          for(let m=1;m<cuts.length;m++){
            const [x0,y0]=cuts[m],[x1,y1]=cuts[m-1];
            let left=Math.max(lo,x0),right=Math.min(hi,x1);
            if(right-left<1e-6)continue;
            const h=x=>y0+(y1-y0)*(x-x0)/(x1-x0);
            const split=[left,right];
            for(const y of [bottom,top-.018,top]){
              if((h(left)-y)*(h(right)-y)<0)
                split.push(x0+(y-y0)*(x1-x0)/(y1-y0));
            }
            split.sort((a,b)=>a-b);
            const pt=(x,y)=>p(mid+x,spring+y,
              y>top-.018&&row<7 ? (y-top+.018)*.55 : 0);
            for(let q=1;q<split.length;q++){
              const L=split[q-1],U=split[q],low=Math.max(bottom,h(L)),high=Math.max(bottom,h(U));
              if(Math.min(low,high)>=top-1e-6)continue;
              const y=Math.min(top,low),z=Math.min(top,high);
              const flush=(x,y)=>p(mid+x,spring+y,0);
              const crest=row===7?top:top-.018;
              if(y<crest-1e-6)kit.tri(flush(L,y),flush(L,crest),flush(U,crest),tones[key]);
              if(z<crest-1e-6)kit.tri(flush(L,y),flush(U,crest),flush(U,z),tones[key]);
              if(row<7){
                const c=pt(U,top),d=pt(L,top);
                quad(flush(L,Math.max(y,crest)),d,c,flush(U,Math.max(z,crest)),'#c09666');
                quad(c,d,flush(L,top),flush(U,top),tones[key]);
              }
            }
          }
        }
      }
    }else band(mid,base+.11,.06,.52,.34,.19,cream);
    band(mid,base-.16,-1.88,.21,.31,2.96,'#775033');
    for(const side of [-1,1])band(mid+side*step/3,base-.095,-2,.135,.19,2.4,'#593822');
  }
  for(let j=0;j<=n;j++){
    const a=j*step;
    // The post owns the capital. Only the stone springer sits above it.
    band(a,spring+.045,-.42,.86,.09,.84,'#c08a5c');
  }
  band(l/2,base+.29,.06,l,.11,.18,shade);
  if(b.campusArt.clayEnds){
    const lo=b.campusArt.eastReturn||b.campusArt.westReturn||b.campusArt.westFront||b.campusArt.northWalk ? .43 : 0;
    const hi=b.campusArt.westFront?l:l-.43;
    const count=Math.round((hi-lo)/.74);
    band((lo+hi)/2,base+.374,.027,hi-lo,.135,.136,'#694730');
    for(let j=0;j<count;j++){
      const x=lo+(j+.5)*(hi-lo)/count;
      band(x,base+.33,.089,.107,.132,.15,j%3?'#69442e':'#785238');
    }
  }else band(l/2,base+.43,.12,l,.18,.28,clay);
}

// Register the three north portals once for masonry, collision and floor plans.
const portalRadius=1.82,churchRise=.30;
// Local depth increases into the vestibule. The axis and two architectural
// steps share a datum across the deck, door records and indoor floor map.
const churchEntry={foot:-1.26,landing:-.84,hinge:.07,inner:2,inset:.06};
// Outward from the facade. The sanctuary footprint uses inward depth.
const portalStone={center:.26,depth:.58};
const leafLength=portalRadius-churchEntry.inset-.01;
const leafMid=churchEntry.hinge+leafLength/2;
const pullDepth=churchEntry.hinge+leafLength-.20;
// Inset from jamb, height, depth into vestibule, box size and finish.
// The panel and pull carry oriented contact boxes. Trim follows their hinge.
const leafParts=[
  [churchEntry.inset,1.935,leafMid,.1,3.18,leafLength,'#71402a'],
  [.21,churchRise+1.33,pullDepth,.045,.42,.055,gold]
];
const leafAssembly=[...leafParts];
for(let row=0;row<3;row++){
  leafAssembly.push([.12,.86+row*1.01,leafMid,.024,.92,1.49,row===1?'#572d21':'#613523'],
    [.136,.86+row*1.01,leafMid,.014,.76,1.32,'#834b30']);
}
for(const y of [1.14+churchRise,1.52+churchRise])leafAssembly.push([.152,y,pullDepth,.105,.052,.08,gold]);
const clearPortal=2*(portalRadius-Math.max(...leafParts.map(([inset,,,w])=>inset+w/2)));
// Panel proportions follow the existing Quad study. Swing and timing are
// inferred from the modeled jambs and the former fully open position.
function northDoors(door,initial=0){
  const {x,z,dx,dz,length}=door,{inset,hinge}=churchEntry;
  const parts=leafAssembly;
  const footprints=[],bays=portalOffsets(length).map((a,i)=>({
    a,i,held:false,t:initial,leaves:[-1,1].map(side=>{
      const map=leafParts.map(()=>[0,0,0,0]);
      footprints.push(...map);
      return {side,map,pivot:a+side*(portalRadius-inset)};
    })
  }));
  // F1 review uses local contact boxes in the same order as the
  // moving map rectangles. Never project an unmounted portal as open.
  const live=[],opened=[];
  for(const {leaves} of bays)for(const {side,pivot} of leaves){
    for(const [recess,y,d,w,h,l] of leafParts){
      live.push([0,y-h/2,0,w,h,l]);
      opened.push([pivot+side*(inset-recess),y-h/2,d,w,h,l]);
    }
  }
  let draw,last,mounted=false;
  function mount(base,{fixtureKit,store,offset}){
    if(!fixtureKit)return;
    const {T,parent}=fixtureKit;
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.72}),6*parts.length);
    mesh.name='stanford-memorial-north/f1/leaves';
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.boundingSphere=new T.Sphere(new T.Vector3(x,base+1.94,z),length/2+2);
    const matrix=new T.Matrix4(),size=new T.Vector3(),color=new T.Color(),contacts=[];
    for(const {i,leaves} of bays)for(const {side,pivot} of leaves){
      const start=(2*i+(side>0?1:0))*parts.length;
      parts.forEach(([,height,,w,h,l,tint],j)=>{
        mesh.setColorAt(start+j,color.set(tint));
        if(store&&offset&&j<leafParts.length){
          const y=offset.y+base+height;
          contacts[start+j]=store.add(contact(offset.x+x+dx*pivot-dz*hinge,offset.z+z+dz*pivot+dx*hinge,
            w/2,l/2,0,y-h/2,y+h/2,'smooth',{noGrip:true,sweepRadius:2}));
        }
      });
    }
    // Fixed fanlight above the entire motion of each pair. Chord
    // strips stay above the door head even when a bay is fully open.
    if(store&&offset)for(const {a} of bays)for(let j=0;j<12;j++){
      const w=2*portalRadius/12,u=(j+.5)*w-portalRadius;
      const h=Math.sqrt(portalRadius**2-u*u);
      store.add(contact(offset.x+x+dx*(a+u),offset.z+z+dz*(a+u),w/2,.065,
        -Math.atan2(dz,dx),offset.y+base+3.54,offset.y+base+3.55+h,
        'smooth',{crossbar:true,noGrip:true}));
    }
    function pose({i,t,leaves}){
      const angle=(1-t*t*(3-2*t))*Math.PI/2;
      for(const {side,pivot,map} of leaves){
        const start=(2*i+(side>0?1:0))*parts.length;
        const turn=-side*angle,c=Math.cos(turn),s=Math.sin(turn),yaw=turn-Math.atan2(dz,dx);
        parts.forEach(([recess,y,d,w,h,l],j)=>{
          const u=side*(inset-recess),v=d-hinge;
          const a=pivot+c*u+s*v,b=hinge-s*u+c*v;
          const px=x+dx*a-dz*b,pz=z+dz*a+dx*b;
          matrix.makeRotationY(yaw).scale(size.set(w,h,l)).setPosition(px,base+y,pz);
          mesh.setMatrixAt(start+j,matrix);
          const q=contacts[start+j];
          if(q){
            q.x=offset.x+px;q.z=offset.z+pz;q.c=Math.cos(yaw);q.s=Math.sin(yaw);
          }
          if(map[j]){
            const rect=map[j];
            rect[0]=a;rect[1]=b;rect[2]=w*c+l*Math.abs(s);rect[3]=l*c+w*Math.abs(s);
            const row=live[(2*i+(side>0?1:0))*leafParts.length+j];
            row[0]=a;row[2]=b;row[3]=rect[2];row[5]=rect[3];
          }
        });
      }
      mesh.instanceMatrix.needsUpdate=true;
    }
    bays.forEach(pose);
    parent.add(mesh);
    draw=pose;
    mounted=contacts.filter(Boolean).length===opened.length;
    function detach(){
      parent.removeEventListener('removed',detach);
      if(draw===pose){draw=null;last=undefined;mounted=false}
    }
    parent.addEventListener('removed',detach);
  }
  function tickEntry(px,pz){
    if(!draw)return;
    const now=performance.now(),first=last===undefined,dt=first?0:Math.min(.08,(now-last)/1000);
    last=now;
    const a=(px-x)*dx+(pz-z)*dz,d=(pz-z)*dx-(px-x)*dz-hinge;
    for(const bay of bays){
      const lateral=Math.abs(a-bay.a),pad=bay.held ? .85 : 0;
      bay.held=lateral<portalRadius+1.25+pad&&d> -5.2-pad&&d<6.4+pad;
      // A fresh block can mount around a player already in the sweep.
      const next=first&&bay.held&&d> -2&&d<3.8?1:
        bay.held?Math.min(1,bay.t+dt/.62):Math.max(0,bay.t-dt/1.05);
      if(next!==bay.t){bay.t=next;draw(bay)}
    }
  }
  return {mount,tickEntry,footprints,live,opened,mounted:()=>mounted};
}
// Limit the crossing to the available width behind each curved return.
// These intervals also keep the Quad's inner ring inside its outer ring.
// ORSL ground sheet C → B, Stanford Music interior. The drawing shows
// a bowed stair. Use five shallow straight courses on the center axis,
// with estimated run and rise. Keep the upper floor below the apse sills.
const chancel={toe:42.5,top:45,count:5,rise:.15,half:7.25};
const chancelRise=chancel.count*chancel.rise;
// ORSL self-guided tour FY23 p.2 (north down), and the H/J galleries
// https://orsl.stanford.edu/memorial-church-layout
// https://orsl.stanford.edu/sites/g/files/sbiybj15891/files/media/file/memchuself-guidedtourfy23.docx.pdf#page=2
// Stanford University, Robert Huw Morgan (2016), rear gallery organs.
// https://www.youtube.com/watch?v=6G2BajLHqoA
// The registered shell fixes the axes. Flight runs, F2 datum, organ cases
// and gallery seating are inferred. No corridor bridging the open crossing.
const loftY=4.20;
const balconies=[
  [-8.4,2,16.8,5.8,'Organ gallery'],
  ...[-1,1].flatMap(s=>{
    const name=(s<0?'West':'East')+' transept gallery';
    const bay=(l,r,z,end,title=name)=>[s<0?-r:l,z,r-l,end-z,title];
    return [bay(8.4,10.8,2,4.4,'Organ gallery'),bay(9.3,13.35,30.6,31.6),
      bay(9.3,19,31.6,45),bay(19,22,34.7,41)];
  })
];
const galleryRoutes=[-1,1].flatMap(s=>{
  const side=s<0?'West':'East';
  return [
    {id:'loft-'+side,name:side+' organ stairs',x:s*9.3,z:11.12,end:4.4,
      rect:[s<0?-10.2:8.4,4.4,1.8,6.72]},
    {id:'wing-'+side,name:side+' transept stairs',x:s*8.1,z:25.85,end:30.6,
      rect:[s<0?-13.35:8.1,25,5.25,5.6],turn:true}
  ];
});
const loftCases=[[-5.91,3.04,3.3,1.66],[0,3.04,5.96,1.66],[5.91,3.04,3.3,1.66]];
const loftPews=[[-4.55,5.8,5.9,.46],[4.55,5.8,5.9,.46],...[-1,1].flatMap(s=>[12.5,13.65,14.8,15.95,17.1].flatMap(a=>
  [34.68,41.3].map(z=>[s*a,z,.47,4.12])))];
// Stanford 01-500, rear stairs beside the chancel and east entrance.
// https://orsl.stanford.edu/memorial-church-layout
// https://maps.stanford.edu/ada/building-ada.cfm?FACIL_ID=01-500
// https://www.ronhenggeler.com/Newsletters/2024/2.6/2.6.2024/26.jpg
// Both stair cores fit the OSM shoulders. Returns, riser dimensions,
// door motion and restroom fittings are inferred from the available space.
const rearRoutes=[-1,1].map(side=>({
  side,id:side<0?'west-rear':'east-rear',
  name:(side<0?'West':'East')+' chancel stairs',
  bottom:side*8.96,top:side*10.13
}));
function rearFlights(base,{block,band}){
  for(const {side,bottom,top} of rearRoutes){
    const oak='#6e4230',rise=(loftY-churchRise)/24;
    const plate=(x,y,d,w,l)=>block(x,base+y-.08,-d,w,.16,l,oak);
    // Keep the south landing clear of the door to the restroom.
    for(let i=0;i<12;i++){
      const d=45+(i+.5)*.29;
      for(const [x,j] of [[bottom,i+1],[top,24-i]]){
        const y=churchRise+rise*j;
        plate(x,y,d,1.17,.29);
        band(x,base+y+.004,-d,1.13,.008,.033,gold);
        const edge=x+(x===top?side:-side)*.555;
        block(edge,base+y+.46,-d,.06,.92,.29,oak);
        band(edge,base+y+.94,-d,.087,.05,.29,cream);
      }
      block(side*9.545,base+(loftY+churchRise)/2,-d,.072,loftY-churchRise+1.84,.29,stone);
    }
    plate(side*9.545,churchRise+rise*12,49.12,2.34,1.28);
    block(side*9.545,base+churchRise+12*rise+.48,-49.73,2.34,.96,.06,oak);
    // Enclose both levels against the service passage. Upper landing
    // opens onto the existing inner aisle, clear of the last pew.
    block(side*10.79,base+3.89,-47.39,.15,7.83,4.78,stone);
    block(side*8.23,base+3.89,-47.39,.22,7.83,4.78,stone);
    band(side*9.56,base+7.86,-47.4,2.81,.22,4.8,'#71493a');
    block(side*8.82,base+loftY+.49,-45,1.04,.98,.1,cream);
  }
}

// The south doorway must cut both the inner and outer edge of the same
// Quad ring. Keep the two resulting walls as connected wings at their
// original coordinates, with a single structural lintel over the sill.
function cutEast(main,houses,door,common){
  const {x,z,dx,dz}=door,ring=main.rim[0],art=main.campusArt;
  if(!art.courtRange)return false;
  const along=([u,v])=>(u-x)*dx+(v-z)*dz;
  const depth=([u,v])=>(v-z)*dx-(u-x)*dz;
  const next=i=>(i+1)%ring.length;
  const opening=(i,d)=>{
    const p=ring[i],q=ring[next(i)],t=(d-depth(p))/(depth(q)-depth(p));
    return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  };
  const inner=ring.findIndex((p,i)=>Math.abs(along(p)-13.2)<.02&&
    Math.abs(along(ring[next(i)])-13.2)<.02&&depth(p)>50&&depth(ring[next(i)])<46);
  const outer=ring.findIndex((p,i)=>depth(p)<47.8&&depth(ring[next(i)])>50&&
    along(p)>13.3&&along(p)<14.8&&along(ring[next(i)])>13.3&&along(ring[next(i)])<14.8);
  if(inner<0||outer<0)return false;
  const inside=([u,v],loop)=>{
    let yes=false;
    for(let i=0,j=loop.length-1;i<loop.length;j=i++){
      const [a,b]=loop[i],[c,d]=loop[j];
      if((b>v)!==(d>v)&&u<a+(c-a)*(v-b)/(d-b))yes=!yes;
    }
    return yes;
  };
  function wing(i,j,d){
    const side=[opening(i,d)],indices=[i];
    for(let k=next(i);;k=next(k)){
      side.push(ring[k]);indices.push(k);
      if(k===j)break;
    }
    side.push(opening(j,d));
    const holes=main.rim.slice(1).filter(r=>inside(r[0],side));
    // Preserve edge-based glass IDs and the Building 10 passage index.
    const drawElevation=(b,kit)=>kit.i<indices.length&&
      quadElevation({campusArt:art},{...kit,i:indices[kit.i]});
    return {rim:[side,...holes],campusArt:{...art,drawElevation}};
  }
  const north=wing(inner,outer,48),south=wing(outer,inner,49.8);
  if(north.rim.length+south.rim.length!==main.rim.length+1)return false;
  const bridge=[opening(outer,48),opening(outer,49.8),opening(inner,49.8),opening(inner,48)];
  const center=loop=>loop.reduce(([u,v],[a,b])=>[u+a/loop.length,v+b/loop.length],[0,0]);
  const [u,v]=center(south.rim[0]),[a,b]=center(bridge);
  Object.assign(main,north);
  houses.push({...common,...south,x:u,z:v,size:Math.abs(south.rim[0].reduce((sum,[x,z],i,r)=>{
    const [u,v]=r[(i+1)%r.length];return sum+x*v-z*u;
  },0))/2,height:walkHeight,levels:1});
  houses.push({...common,x:a,z:b,size:1.4,height:walkHeight,lift:2.83,levels:1,
    part:'band',rim:[bridge],campusArt:{wall(){}}});
  return true;
}
// One live pair at the exterior and one panel per internal opening.
// Their plan rectangles and contacts follow the same transforms.
function eastDoors(door,entry){
  const portals=[
    {name:'East entrance',x:13.57,d:48.9,width:1.8,side:true},
    {name:'Sanctuary',x:12,d:45,width:1.44},
    {name:'Restroom',x:12,d:49.82,width:1.44}
  ];
  const frames=portals.map(portal=>({...portal,t:0,held:false,parts:[-1,1].map(k=>{
    const row=[0,0,0,0],solid=[0,churchRise,0,0,2.35,0];
    entry.footprints.push(row);entry.live.push(solid);
    return {k,row,solid};
  })}));
  // Avoid interpreting the additional contacts as north-portal leaves.
  let pose,last;
  function mount(base,{fixtureKit,offset,store}){
    if(!fixtureKit||!offset||!store)return;
    const {T,parent}=fixtureKit,root=new T.Group();
    root.position.set(door.x,base+churchRise,door.z);
    root.rotation.y=-Math.atan2(door.dz,door.dx);
    const unit=new T.BoxGeometry(),oak=new T.MeshLambertMaterial({color:'#754830'}),
      inset=new T.MeshLambertMaterial({color:'#543225'}),handle=new T.MeshLambertMaterial({color:gold});
    const part=(leaf,mat,u,y,w,h,d)=>{
      const panel=new T.Mesh(unit,mat);
      panel.position.set(u,y,0);panel.scale.set(w,h,d);leaf.add(panel);
    };
    for(const f of frames)for(const leaf of f.parts){
      const group=leaf.group=new T.Group(),w=f.width/2;
      group.name='stanford-memorial-north/east/'+f.name+'/'+leaf.k;
      group.userData.glass=false;group.userData.lightSource=false;
      group.rotation.y=f.side?-Math.PI/2:0;
      part(group,oak,0,1.175,w,2.35,.08);
      for(const y of [.6,1.735])part(group,inset,0,y,w-.16,.92,.095);
      part(group,handle,-leaf.k*(w/2-.105),1.12,.038,.38,.154);
      root.add(group);
      const x=offset.x+door.x+door.dx*f.x-door.dz*f.d;
      const z=offset.z+door.z+door.dz*f.x+door.dx*f.d;
      leaf.hit=store.add(contact(x,z,w/2,.077,root.rotation.y+group.rotation.y,
        offset.y+base+churchRise,offset.y+base+churchRise+2.35,'smooth',{sweepRadius:2,noGrip:true}));
    }
    const update=f=>{
      for(const {k,row,solid,hit,group} of f.parts){
        const span=k*f.width*(.25+.5*f.t);
        const a=f.x+(f.side?0:span),d=f.d+(f.side?span:0);
        group.position.set(a,0,d);
        hit.x=offset.x+door.x+door.dx*a-door.dz*d;
        hit.z=offset.z+door.z+door.dz*a+door.dx*d;
        row[0]=solid[0]=a;row[1]=solid[2]=d;
        row[2]=solid[3]=f.side?.154:f.width/2;
        row[3]=solid[5]=f.side?f.width/2:.154;
      }
    };
    pose=update;frames.forEach(update);parent.add(root);
    parent.addEventListener('removed',function detach(){
      parent.removeEventListener('removed',detach);
      unit.dispose();oak.dispose();inset.dispose();handle.dispose();
      if(pose===update){pose=null;last=undefined}
    });
  }
  function tick(px,pz){
    if(!pose)return;
    const a=(px-door.x)*door.dx+(pz-door.z)*door.dz;
    const d=(pz-door.z)*door.dx-(px-door.x)*door.dz;
    const now=performance.now(),dt=Math.min(.08,(now-(last??now))/1000);
    last=now;
    for(const f of frames){
      const across=Math.abs(f.side?d-f.d:a-f.x),away=Math.abs(f.side?a-f.x:d-f.d);
      f.held=across<f.width/2+.7&&away<(f.held?2.45:1.92);
      const next=Math.max(0,Math.min(1,f.t+dt*(f.held?2:-1.32)));
      if(next===f.t)continue;
      const radius=(G.player?.shape?.r??.4)+.012;
      const gap=t=>Math.hypot(Math.max(0,away-.077),Math.max(0,t*f.width/2-across,across-(t+1)*f.width/2));
      if(gap(next)<radius&&(next<f.t||gap(next)<gap(f.t)))continue;
      f.t=next;pose(f);
    }
  }
  return {mount,tick,portals};
}
function eastLobby(base,kit,{p,block,band,yaw}){
  const floor=base+churchRise;
  block(10.66,floor-.11,-48.25,5.08,.22,6.5,'#c8b69c');
  band(11.99,base+7.88,-48.25,2.44,.22,6.5,'#77432b');
  // Inside the east entrance, right turns into the transept, left to WC.
  for(const d of [45,49.82]){
    for(const [a,w] of [[11.04,.48],[12.96,.48]])
      block(a,floor+1.19,-d,w,2.38,.18,stone);
    block(12,floor+4.92,-d,2.4,5.08,.18,stone);
    band(12,floor+2.41,-d,1.67,.13,.24,cream);
  }
  block(9.46,floor+3.64,-49.84,2.68,7.28,.14,stone);
  // Compact wall basin, back cistern, seat and grab bars.
  for(const [a,d,w,l,h,color] of eastFixtures)block(a,floor+h/2,-d,w,h,l,color);
  band(10.19,floor+.61,-51.31,.48,.65,.2,'#ece0c9');
  band(10.19,floor+.46,-50.98,.45,.04,.51,'#fdf6ed');
  band(8.54,floor+.86,-50.91,.54,.11,.82,cream);
  band(8.54,floor+.895,-50.91,.34,.056,.56,'#96a7a0');
  band(9.75,floor+.88,-51.36,1.64,.055,.068,'#89877a');
  band(9.09,floor+.88,-50.9,.058,.055,.92,'#89877a');
  block(13.73,floor-.11,-48.9,1.06,.22,1.8,'#c3ad8b');
  block(13.53,floor+2.45,-48.9,.68,.19,1.8,cream);
  // Join the existing paved path. Each short slab follows sampled grade.
  for(let i=0;i<24;i++){
    const t=(i+.5)/24,a=14.26+t*6,d=48.9+t*.94;
    const [u,,v]=p(a,0,-d),y=floor+(kit.ground(u,v)+.086-floor)*t;
    block(a,y-.09,-d,.25,.18,1.75,'#c9bca6');
  }
}
const eastFixtures=[[10.19,51,.49,.74,.44,'#f8f3da'],[8.51,50.91,.49,.72,.82,'#dbd6c4']];
// Stanford Music venue photo and Ron Henggeler's February 2024 study,
// photos 7 (apse), 25 (font), 26 (gallery), 28 (mosaic and clerestory).
// Original relief and mosaic abstractions, fitted below the new sills.
function apseDetail(base,{p,band},kit){
  const y=base+churchRise+chancelRise;
  const brass='#c78b39',umber='#75452a',teal='#365960';
  band(0,y+1.03,-56.89,5.92,1.99,.14,'#bb925b');
  for(const a of [-2.86,-1.65,1.65,2.86]){
    band(a,y+.82,-56.73,.145,1.64,.23,cream);
    band(a,y+1.56,-56.73,.29,.22,.29,stone);
  }
  // Supper-table frieze above the altar, with warm enamel borders.
  band(0,y+1.23,-56.75,3.13,1.36,.15,umber);
  band(0,y+1.23,-56.66,2.96,1.21,.05,brass);
  band(0,y+1.19,-56.62,2.82,1.06,.04,'#763e30');
  for(let i=-6;i<=6;i++){
    const a=i*.205,h=i===0?1.49:1.36+.035*Math.sin(i*2);
    band(a,y+h-.21,-56.58,.18,.39,.046,[teal,stone,'#8e4133'][Math.abs(i)%3]);
    band(a,y+h,-56.56,.114,.125,.038,'#ebbb7e');
  }
  band(0,y+1.02,-56.52,2.64,.18,.064,cream);
  band(0,y+1.51,-53.81,.063,.78,.065,brass);
  band(0,y+1.69,-53.81,.47,.066,.065,brass);
  // A radiating timber canopy below the solid roof. Each strip ends
  // above the head of its window rather than covering the stained glass.
  const hub=p(0,base+7.61,-49);
  const rim=t=>p(5.1*Math.sin(t),base+7.11,-49-6.7*Math.cos(t));
  for(let j=-9;j<9;j++){
    const a=j*Math.PI/18,b=(j+1)*Math.PI/18;
    kit.tri(hub,rim(a),rim(b),j%2?'#8a4d2c':'#6e3924');
    kit.tri(p(0,base+7.54,-49),rim(a),rim(a+.035),'#3b241b');
  }
  // Original baptismal font near the west entry. Keep the organ stair
  // turn and the pew bank free on either side.
  const ring=(j,r,h)=>p(-7.54+r*Math.cos(j*Math.PI/10),base+churchRise+h,-13.28+r*Math.sin(j*Math.PI/10));
  const profile=[[.41,0],[.41,.12],[.25,.16],[.22,.74],[.42,.82],[.46,.98],[.36,.98],[.30,.86]];
  for(let j=0;j<20;j++){
    for(let k=1;k<profile.length;k++){
      const a=profile[k-1],b=profile[k];
      kit.quad(ring(j,...a),ring(j+1,...a),ring(j+1,...b),ring(j,...b),k===5?cream:k===2?brass:stone);
    }
    kit.tri(ring(j,.3,.86),ring(j+1,.3,.86),ring(0,0,.86),'#92775f');
  }
  if(kit.offset&&kit.store){
    const o=kit.offset,[x,y,z]=ring(0,0,0);
    kit.store.add(circleContact(o.x+x,o.z+z,.46,o.y+y,o.y+y+.98,'smooth',{noGrip:true}));
  }
}

function galleryPlan(ground){
  const upper={building:ground.building,id:'2',revision:13,floorLabel:'2 · Galleries',y:loftY,
    rooms:balconies.map(([x,z,w,d,name])=>({x,z,w,d,name,kind:'hall'})),
    furniture:[...loftCases,...loftPews],features:[],doors:[]};
  for(const {id,name,x,z,end,rect,turn} of galleryRoutes){
    const side=Math.sign(x),topX=turn?side*12.5:x;
    const stairs={id,connectionId:id,kind:'stairs',name};
    for(const f of [ground,upper]){
      f.rooms.push({x:rect[0],z:rect[1],w:rect[2],d:rect[3],kind:'stairs',name});
      const up=f===ground;
      f.features.push({...stairs,x:up?x:topX,z:up?z:end,to:[up?'2':'1']});
    }
    ground.doors.push(turn?[x,z,0,1.7]:[x,z,1.8,0]);
    upper.doors.push([topX,end,1.7,0]);
    if(turn)upper.doors.push([side*11.325,31.6,4.05,0],[side*19,37.85,0,6.3]);
    else upper.doors.push([side*8.4,3.2,0,2.4]);
  }
  for(const {side,id,name,bottom,top} of rearRoutes){
    for(const floor of [ground,upper]){
      const up=floor===ground,axis=up?bottom:top;
      floor.rooms.push({x:side<0?-10.715:8.375,z:45,w:2.34,d:4.76,kind:'stairs',name});
      floor.features.push({id,connectionId:id,name,kind:'stairs',x:axis,z:45,to:[up?'2':'1']});
      floor.doors.push([axis,45,1.12,0]);
    }
  }
  return upper;
}

function galleryDeck(base,{block,band}){
  const oak='#76432d',gold='#bb8a4d',dark='#492b23';
  const rise=(loftY-churchRise)/24;
  const slab=(x,z,w,d,h,t=.17)=>block(x,base+h-t/2,-z,w,t,d,oak);
  for(const [x,z,w,d] of balconies)slab(x+w/2,z+d/2,w,d,loftY);
  function rail(x,z,w,d,y=loftY){
    block(x,base+y+.51,-z,w,1.02,d,cream);
    band(x,base+y+.985,-z,w+.045,.085,d+.045,gold);
    const n=Math.ceil(Math.max(w,d)/.52);
    for(let j=0;j<n;j++){
      const t=(j+.5)/n-.5;
      band(x+(w>d?w*t:0),base+y+.47,-z-(w>d?0:d*t),w>d?.074:w+.04,.88,w>d?d+.04:.074,stone);
    }
  }
  rail(0,7.74,16.8,.12);
  for(const {x,z,turn} of galleryRoutes){
    const s=Math.sign(x);
    if(!turn){
      for(let j=0;j<24;j++){
        const d=z-(j+.5)*.28,h=churchRise+(j+1)*rise;
        slab(x,d,1.8,.28,h);
        band(x,base+h+.004,-d-.116,1.78,.009,.045,gold);
        for(const a of [8.44,10.16])block(s*a,base+h+.454,-d,.08,.91,.28,oak);
      }
      continue;
    }
    for(let j=0;j<12;j++){
      const a=s*(8.1+(j+.5)*.30),d=27+(j+.5)*.30;
      const h=churchRise+(j+1)*rise;
      slab(a,z,.30,1.7,h);
      slab(s*12.5,d,1.7,.30,h+12*rise);
      for(const edge of [25.04,26.66])block(a,base+h+.45,-edge,.30,.9,.08,oak);
      for(const u of [11.69,13.31])block(s*u,base+h+12*rise+.45,-d,.08,.9,.30,oak);
    }
    slab(s*12.525,26,1.65,2,churchRise+12*rise);
    rail(s*10.46,30.66,2.32,.12);
    rail(s*9.36,37.8,.12,14.4);
    rail(s*11.68,31.54,1.48,.12);
  }
  for(const [x,z,w,d] of loftPews){
    block(x,base+loftY+.23,-z,w,.46,d,oak);
    if(w>d)block(x,base+loftY+.65,-z+.18,w,.42,.09,dark);
    else block(x+Math.sign(x)*.19,base+loftY+.65,-z,.09,.42,d,dark);
  }
  for(const [x,z,w,d] of loftCases){
    block(x,base+loftY+1.42,-z,w,2.84,d,dark);
    const n=x===0?35:19;
    for(let j=0;j<n;j++){
      const a=x+((j+.5)/n-.5)*(w-.18),h=1.24+.89*Math.abs(Math.cos(j*3*Math.PI/(n-1)));
      band(a,base+loftY+.76+h/2,-z-d/2-.055,.127,h,.15,j%4?'#c8b89a':'#b6a784');
      band(a,base+loftY+.89,-z-d/2-.139,.10,.052,.018,dark);
    }
    for(const y of [.69,2.94])band(x,base+loftY+y,-z,w+.11,.145,d+.32,gold);
  }
}
// SW only. The Round Room connects behind the side chapel. Fit the
// neck to the narrowest portion of the existing OSM rear projection.
const roundArc=Array.from({length:21},(_,i)=>{
  const t=-Math.PI/2-i*Math.PI/12;
  return [-21.8+4.05*Math.cos(t),53.5+4.05*Math.sin(t)];
});
const roundEast=roundArc[20][0],roundTop=roundArc[20][1];
const chapelLink=[[-13.6,45],[-13.6,46],[-20.9,46],[-20.9,49.45],
  ...roundArc,[roundEast,48.35],[-10.86,48.35],[-10.86,49.9],[-8.12,49.9],[-8.12,45]];
function roundRoom(base,{p,block,band,yaw},kit){
  const y=base+churchRise;
  for(const [a,b,c,d] of [[-13.6,-10.86,45,46],[-20.9,-10.86,46,48.35],
      [-20.9,roundEast,48.35,49.45]]){
    block((a+b)/2,y-.11,-(c+d)/2,b-a,.22,d-c,'#c8b69c');
    band((a+b)/2,base+7.98,-(c+d)/2,b-a,.2,d-c,'#72412b');
  }
  const rim=[...roundArc,[roundEast,49.45]];
  for(let i=0;i<rim.length;i++){
    const a=rim[i],b=rim[(i+1)%rim.length];
    for(const h of [y,base+7.88])
      kit.tri(p(-21.8,h,-53.5),p(a[0],h,-a[1]),p(b[0],h,-b[1]),h===y?'#c8b69c':'#72412b');
    if(i<20){
      const v=p(a[0],base+6.75,-a[1]),u=p(b[0],base+6.75,-b[1]);
      kit.quad(v,u,p(b[0],base+7.89,-b[1]),p(a[0],base+7.89,-a[1]),i%2?cream:stone);
    }
  }
  if(kit.store&&kit.offset){
    const o=kit.offset,[x,,z]=p(-21.8,y,-53.5);
    kit.store.add(circleContact(o.x+x,o.z+z,4.05,o.y+y-.22,o.y+y,'smooth'));
    const [u,,v]=p((-20.9+roundEast)/2,y,-(49.45+roundTop)/2);
    kit.store.add(contact(o.x+u,o.z+v,(roundEast+20.9)/2,(roundTop-49.45)/2,
      yaw,o.y+y-.22,o.y+y,'smooth'));
  }
}

const churchBands=[[2,24,10.8],[24,24.91,8],[24.91,31.6,13.4],[31.6,34.7,19],[34.7,41,22],
  [41,45,19],[45,51,8],[51,55,5],[55,57,3]];
// Stanford 01-500 access guide: two risers. The count is documented.
// Rise, tread depth, slab thickness and surface courses are approximations.
// The room floor and the top step have the same contact elevation.
// Inner screen below the organ gallery, distinct from the Quad leaves.
// Open-position doors against the vestibule face. Side passages stop
// short of the stair rails at 8.40 m. Use identical F1 and solid extents.
const naveDoors=[[0,6,3,0],[-7.3,6,2.2,0],[7.3,6,2.2,0]];
const screenPiers=[-1,1].map(s=>[s*3.85,5.94,4.7,.36]);
function vestibuleScreen(base,kit,{p,band,block,yaw}){
  const y=base+churchRise,h=loftY-.17-churchRise;
  const oak='#633928',brass='#bc924e',panel='#48291e';
  for(const [x,d,w,l] of screenPiers){
    block(x,y+h/2,-d,w,h,l,oak);
    for(const side of [-1,1]){
      // Leaves parked flat within the contact envelope.
      const width=side===Math.sign(x)?1.08:1.47;
      const a=x+side*(w-width)/2;
      band(a,y+1.24,-5.749,width,2.48,.022,panel);
      for(const j of [0,1,2]){
        band(a,y+.44+j*.79,-5.73,width-.16,.68,.022,oak);
        band(a,y+.44+j*.79,-5.715,width-.26,.58,.016,'#795038');
      }
      for(const z of [-5.73,-6.15])band(x+side*(w/2-.07),y+h/2,z,.14,h,.06,brass);
    }
    for(let j=0;j<6;j++)band(x+(j-2.5)*.74,y+1.72,-6.14,.058,3.44,.04,'#82502f');
  }
  for(const [x,d,w] of naveDoors){
    const top=x?2.55:3.52;
    block(x,y+(h+top)/2,-d,w,h-top,.24,oak);
    band(x,y+top+.05,-5.85,w,.1,.08,brass);
  }
  block(0,y+2.54,-6,3,.12,.24,oak);
  if(!kit.fixtureKit)return;
  const {T,parent}=kit.fixtureKit;
  const points=[],colors=[],color=new T.Color();
  for(let j=0;j<12;j++)for(let k=0;k<4;k++){
    const x=(j-6)*.25,t=y+2.6+k*.23;
    color.set(['#405891','#b17740','#337677','#815078'][(j+3*k)%4]);
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      points.push(...p(x+.25*a,t+.23*b,-6));colors.push(color.r,color.g,color.b);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,
    opacity:.76,roughness:.29,depthWrite:false});
  const mesh=new T.Mesh(geo,mat);
  mesh.name='stanford-memorial-north/f1/nave-transom';
  mesh.userData.components=[{id:mesh.name,glass:true,lightSource:false}];
  mesh.userData.glass=true;mesh.userData.lightSource=false;
  geo.addEventListener('dispose',()=>mat.dispose());parent.add(mesh);
  if(kit.store&&kit.offset){
    const o=kit.offset,[u,,v]=p(0,0,-6);
    kit.store.add(contact(o.x+u,o.z+v,1.5,.018,yaw,o.y+y+2.60,o.y+y+3.52,'smooth',{noGrip:true}));
  }
  for(const side of [-1,1]){
    const z=-6+side*.029;
    band(0,y+3.06,z,.078,.92,.028,brass);
    band(0,y+3.13,z,.77,.074,.028,brass);
    const arc=(j,r)=>p(r*Math.cos(j*Math.PI/12),y+3.13+r*Math.sin(j*Math.PI/12),z+side*.016);
    for(let j=0;j<24;j++){
      const corners=[arc(j,.23),arc(j,.28),arc(j+1,.28),arc(j+1,.23)];
      kit.quad(...(side>0?corners:corners.reverse()),brass);
    }
  }
}
export function churchDeck(door,base,kit){
  const {x,z,dx,dz,length}=door;
  const {block,band,p,yaw}=outside(kit,[x,z],dx,dz);
  const slab=(a,near,far,width,h,tint)=>{
    block(a,base+(h-.18)/2,-(near+far)/2,width,h+.18,far-near,tint);
  };
  galleryDeck(base,{block,band});
  vestibuleScreen(base,kit,{p,band,block,yaw});
  rearFlights(base,{block,band});
  eastLobby(base,kit,{p,block,band,yaw});
  apseDetail(base,{p,band},kit);
  roundRoom(base,{p,block,band,yaw},kit);
  const {foot,landing,inner}=churchEntry;
  for(const a of portalOffsets(length)){
    slab(a,foot,landing,2*portalRadius,churchRise/2,'#bca588');
    slab(a,landing,inner,2*portalRadius,churchRise,'#d4c3a7');
    for(const [d,h] of [[-foot-.05,churchRise/2],[-landing-.05,churchRise]])
      band(a,base+h+.002,d,2*portalRadius-.02,.006,.052,'#8b755d');
  }
  const course=(a,near,far,w,h,tint)=>{
    slab(a,near,far,w,h,tint);
    // The runner stops at the foot of the altar.
    const end=Math.min(far,51);
    if(a===0&&near>=2&&end>near)
      band(0,base+h+.005,-(near+end)/2,1.74,.01,end-near,'#86263b');
  };
  const {toe,top,count,rise,half}=chancel;
  for(const [near,far,width] of churchBands){
    const h=churchRise+(near>=top?chancelRise:0);
    const stop=near<toe?Math.min(far,toe):far;
    course(0,near,stop,2*width,h,'#c8b69c');
    for(let d=near+1.25;d<stop;d+=1.5)
      band(0,base+h+.002,-d,2*width-.02,.005,.018,'#ac977f');
    if(stop<far)for(const side of [-1,1])
      slab(side*(width+half)/2,stop,far,width-half,churchRise,'#c8b69c');
  }
  const run=(top-toe)/count;
  for(let j=0;j<count;j++){
    const d=toe+j*run,h=churchRise+(j+1)*rise;
    course(0,d,d+run,half*2,h,j%2?'#decbb1':'#e5d4bb');
    band(0,base+h-rise/2,-d+.004,1.74,rise,.008,'#712034');
  }
  // Use the same furniture dimensions as the instanced render batch.
  if(kit.store&&kit.offset){
    const o=kit.offset;
    // Use cross-aisle rows only. Ordinary 1 m row pitch cannot
    // clear a standing avatar. No seat registry on detached previews.
    const {parent,store,fixtureKit}=kit;
    if(parent&&fixtureKit){
      const {T}=fixtureKit;
      function attach(){
        if(!parent.parent||parent.userData.climb!==store)return;
        parent.removeEventListener('added',attach);
        const seat=(a,d,w,y,h,limit)=>{
          const [u,,v]=p(a,0,-d),mx=o.x+u,mz=o.z+v;
          const matrix=new T.Matrix4().makeRotationY(yaw)
            .scale(new T.Vector3((w-.32)/2.78,h/.52,1)).setPosition(u,base+y,v);
          addBench(parent,matrix,o,{get inside(){
            const player=G.player,q=player?.pos;
            if(!q||!parent.parent||Math.abs(q.y-o.y-base-y)>.54)return false;
            const t=(q.x-mx)*dx+(q.z-mz)*dz,r=(q.z-mz)*dx-(q.x-mx)*dz;
            if(Math.abs(t)>w/2-.44)return false;
            if(player.seat?.bench&&Math.abs(r)<.1)return true;
            const radius=Math.max(.4,player.shape?.r||0);
            return r>.26+radius&&r<limit-radius;
          }});
        };
        for(const [a,d,w] of furniture)if(d===18)
          seat(a,d+.055,w,churchRise,.5,1.68);
        for(const [a,d,w,l] of loftPews)if(w>l)
          seat(a,d+.04,w,loftY,.46,1.78);
      }
      parent.addEventListener('added',attach);
      parent.addEventListener('removed',function detach(){
        parent.removeEventListener('added',attach);
        parent.removeEventListener('removed',detach);
      });
      if(parent.parent)attach();
    }
    for(const [,a,y,d,w,h,l] of woodwork){
      const [u,,v]=p(a,0,-d);
      kit.store.add(contact(o.x+u,o.z+v,w/2,l/2,yaw,
        o.y+base+y-h/2,o.y+base+y+h/2,'smooth',{noGrip:true}));
    }
  }
}

export const portalOffsets=length=>[-.286*length,0,.286*length];
// Continuous north portals. Cut the *courtyard hole*, so the same ring
// drives roof triangulation, wall solids, terrain queries and the approach.
// Registration from OpenFreeMap 14/2631/6352 with the ORSL plan rotated
// north-up. Each gallery connects to F1 through its own physical stairs.
function sanctuary(court,houses,common,door,entry){
  const {x,z,dx,dz}=door;
  const at=(a,d)=>[x+a*dx-d*dz,z+a*dz+d*dx];
  const local=([u,v])=>[(u-x)*dx+(v-z)*dz,(v-z)*dx-(u-x)*dz];
  const edge=court.findIndex((p,i)=>{
    const [a,b]=local(p),[u,v]=local(court[(i+1)%4]);
    return a< -15&&u>15&&Math.abs(b)<2&&Math.abs(v)<2;
  });
  if(edge<0)return null;
  const [a,b]=local(court[edge]),[u,v]=local(court[(edge+1)%4]);
  const sill=q=>at(q,b+(v-b)*(q-a)/(u-a));
  const offsets=portalOffsets(door.length),span=offsets[2]+portalRadius;
  const half=[[span,2],...churchBands.flatMap(([lo,hi,w])=>[[w,lo],[w,hi]]),[0,57]];
  const inner=[...half.slice(0,-1).map(([a,d])=>[-a,d]),...half.slice(0,-1).reverse()];
  const neck=inner.findIndex(([a,d])=>a===-19&&d===45);
  inner.splice(neck+1,0,...chapelLink);
  const east=inner.findIndex(([a,d])=>a===8&&d===45);
  inner.splice(east+1,0,[8.12,45],[8.12,51.5],[13.2,51.5],[13.2,45]);
  // One connected vestibule cut. Separate solid piers avoid self-intersecting
  // courtyard polygons where the three entrances join behind the facade.
  court.splice(edge+1,0,sill(-span),...inner.map(([a,d])=>at(a,d)),sill(span));
  // The district also draws the post face. Recess it 2 cm behind the
  // facade skin so the two stone surfaces never share a depth plane.
  const front=.02-(portalStone.center+portalStone.depth/2),rear=churchEntry.inner;
  // Same local boxes as churchDeck. Treads are walk surfaces and the
  // overhead fanlights are above the F1 clearance band.
  const fixed=woodwork.map(([,a,y,d,w,h,l])=>[a,y-h/2,d,w,h,l]);
  for(let i=1;i<offsets.length;i++){
    const lo=offsets[i-1]+portalRadius,hi=offsets[i]-portalRadius;
    const [x,z]=at((lo+hi)/2,(front+rear)/2);
    fixed.push([(lo+hi)/2,0,(front+rear)/2,hi-lo,walkHeight,rear-front]);
    houses.push({...common,x,z,height:walkHeight,levels:1,size:(hi-lo)*(rear-front),part:'post',
      rim:[[at(lo,front),at(hi,front),at(hi,rear),at(lo,rear)]],
      // The first pier is on the common Quad datum. Its ordinary wall
      // callback has the same collision store as the outside stairs.
      campusArt:i===1?{fixtures:true,components:['steps','thresholds','deck','joints','chancel-steps','runner','gallery-stairs','gallery-decks','organ-cases','gallery-pews','round-room','font','apse-frieze','east-lobby','east-doors','rear-stairs'].map(part=>({
        id:'stanford-memorial-north/f1/'+part,glass:false,lightSource:false
      })),wall(b,kit){
        if(kit.i!==0)return;
        churchDeck(door,kit.base,kit);
        entry.mount(kit.base,kit);
        entry.east.mount(kit.base,kit);
      }}:{wall(){}}});
  }
  for(const [x,z,w,d] of screenPiers)fixed.push([x,churchRise,z,w,loftY-.17-churchRise,d]);
  const obstacles=fixed.concat(entry.live),openRoute=fixed.concat(entry.opened);
  const reviewObstacles=()=>entry.mounted()?openRoute:undefined;
  // The side portals lead across the open vestibule to the aisles.
  // Keep their map breaks clear of the first pew ends at ±6.8 m.
  const aisleDoors=naveDoors.slice(1);
  const {foot,landing,hinge,inner:vestibule}=churchEntry;
  const names=['West','Center','East'];
  // Follow the first tread from the Quad. The exit pin and the modeled
  // door are on the hinge line. Keep the risers outside the level landing.
  const rooms=[
    {x:-22,z:34.7,w:6,d:6.3,name:'Side Chapel',kind:'hall'},
    {x:10.86,z:45,w:2.34,d:4.82,name:'East vestibule',kind:'hall'},
    {x:8.12,z:49.82,w:5.08,d:1.68,name:'All-gender restroom',kind:'restroom'},
    {x:-13.6,z:45,w:2.74,d:1,name:'Chapel passage',kind:'hall'},
    {x:-20.9,z:46,w:10.04,d:2.35,name:'Chapel passage',kind:'hall'},
    {x:-20.9,z:48.35,w:roundEast+20.9,d:roundTop-48.35,name:'Round Room entrance',kind:'hall'},
    {x:-25.85,z:49.45,w:8.1,d:8.1,name:'Round Room',kind:'hall',visitRings:[roundArc]},
    ...[-1,1].map(s=>({x:s<0?-13.4:8,z:24.91,w:5.4,d:6.69,name:(s<0?'West':'East')+' stair hall',kind:'hall'})),
    ...churchFloor.rooms,...offsets.flatMap((q,i)=>{
    const bay={x:q-portalRadius,w:2*portalRadius};
    return [{...bay,z:foot,d:landing-foot,name:names[i]+' · 2 steps',kind:'stairs'},
      {...bay,z:landing,d:vestibule-landing,name:names[i]+' threshold',kind:'hall'}];
  })];
  // Use the panel and pull footprints on F1 only. Keep them out of
  // churchFloor.furniture, which represents the fixed seating and altar.
  const churchPlans=[{...churchFloor,rooms,furniture:[...churchFloor.furniture,...entry.footprints,[-7.54,13.28,.92,.92],
      ...eastFixtures.map(([a,d,w,t])=>[a,d,w,t])],
    doors:[...offsets.flatMap(q=>[[q,hinge,clearPortal,0],[q,vestibule,2*portalRadius,0]]),
      ...aisleDoors,...churchFloor.doors,[-12.1,45,3,0],[-12.1,46,3,0],
      [-19.6,48.35,2.5,0],[-19.6,49.45,2.5,0]],
    features:offsets.map((q,i)=>({id:'quad-'+i,kind:'exit',
      name:'Main Quad '+names[i].toLowerCase()+' · 2 steps',x:q,z:hinge,to:[],outdoors:true}))}];
  const ground=churchPlans[0];
  ground.doors.push([12,45,1.44,0],[12,49.82,1.44,0]);
  ground.features.push({id:'east-wc',kind:'restroom',name:'All-gender restroom',x:11.38,z:50.62,to:[]});
  entry.connectEast=()=>{
    rooms.push({x:13.2,z:48,w:1.06,d:1.8,kind:'hall',name:'East entrance'});
    ground.features.push({id:'stanford-memorial-east',kind:'exit',name:'East entrance',
      x:13.57,z:48.9,to:[],outdoors:true,publicEntry:true});
    ground.doors.push([13.57,48.9,0,1.8]);
  };
  const upper=galleryPlan(ground);
  churchPlans.push(upper);
  return (px,pz,feet)=>{
    if(feet< -1.4||feet>7.8)return;
    const [a,d]=local([px,pz]);
    if(d<foot||d>57.6||a< -25.9||a>22)return;
    if(feet>=(loftY+churchRise)/2){
      const room=upper.rooms.find(r=>a>=r.x&&a<=r.x+r.w&&d>=r.z&&d<=r.z+r.d+1e-6);
      if(!room)return;
      return {name:'Memorial Church',plans:churchPlans,id:'2',room:room.name,x:a,z:d,
        planAngle:Math.atan2(dz,dx),outline:true};
    }
    const room=rooms.find(r=>a>=r.x&&a<=r.x+r.w&&d>=r.z&&d<=r.z+r.d+1e-6);
    if(!room||d<vestibule&&!offsets.some(q=>Math.abs(a-q)<=portalRadius))return;
    return {name:'Memorial Church',plans:churchPlans,id:'1',room:room.name,x:a,z:d,
      obstacles:entry.mounted()?obstacles:undefined,reviewObstacles,
      planAngle:Math.atan2(dz,dx),outline:true};
  };
}

const furniture=[];
for(const side of [-1,1]){
  for(let i=0;i<11;i++)furniture.push([side*4,8+i,5.6,.45]);
  for(let i=0;i<12;i++)furniture.push([side*3.8,20+i*1.12,5,.45]);
}
// ORSL ground diagram, H (east) and J (west), 935 × 1080 px.
// North is down. Keep the column interruptions in the outer east row.
// Register locally at the crossing instead of stretching the arcade.
const transeptRows=[
  [75,358,434],[91,331,460],[107,316,347],[107,367,424],[107,444,475],
  [122,305,475],[137,297,457],[152,295,440],[168,294,422],
  [183,294,420],[199,294,384],[214,294,368],[229,294,351],
  [636,294,350],[651,294,365],[666,294,380],[682,294,395]
];
for(const [px,top,bottom] of transeptRows){
  // Fit the interrupted row inside the 19 m shoulder, leaving
  // the short southern segment intact behind the pillar break.
  const x=(433-px)*.057;
  const low=Math.max(Math.abs(x)>18.75?34.95:31.85,37+(395-bottom)*.055);
  const high=Math.min(Math.abs(x)>18.75?40.75:44.75,37+(395-top)*.055);
  furniture.push([x,(low+high)/2,.4,high-low]);
}
furniture.push([0,53.8,4,1.3]);
// A narrow back, a seat and two supports replace each full-height
// building proxy. Keep the footprint within the ORSL seating banks.
const woodwork=[],fixedFootprints=screenPiers.slice();
for(const [i,[x,z,w,d]] of furniture.entries()){
  if(z>50){
    const floor=churchRise+chancelRise;
    woodwork.push(['altar-base',x,floor+.485,z,w,.97,d,cream],
      ['altar',x,floor+1.05,z,w+.3,.16,d+.24,cream]);
    fixedFootprints.push([x,z,w+.3,d+.24]);
    continue;
  }
  const across=w>d,sign=Math.sign(x),length=Math.max(w,d);
  const part=(name,u,v,y,width,depth,h,tint)=>woodwork.push([name+'-'+i,
    across?x+u:x-sign*v,churchRise+y,across?z+v:z+u,
    across?width:depth,h,across?depth:width,tint]);
  part('back',0,-.17,.40,length,.09,.8,'#6c3927');
  part('rail',0,-.17,.84,length,.11,.08,'#bd894a');
  part('seat',0,.055,.45,length,.36,.10,'#6c3927');
  for(const side of [-1,1])
    part(side<0?'end-a':'end-b',side*(length/2-.065),.055,.20,.13,.35,.40,'#462a23');
  fixedFootprints.push([x,z,across?length:.46,across?.46:length]);
}
// The dedicated site plan and the in-world F1 map share the fitted rows.
export const sanctuaryLayout={fixedFootprints,chancel,churchEntry,clearPortal};
const churchFloor={building:'stanford-memorial-north',revision:14,id:'1',y:churchRise,furniture:fixedFootprints,
  rooms:[
    [-10.8,2,21.6,4,'vest','Vestibule'],[-7,6,14,18,'nave','Nave'],
    [-10.8,6,3.8,18,'aisle','Aisle'],[7,6,3.8,18,'aisle','Aisle'],
    [-8,24,16,chancel.toe-24,'cross','Crossing'],
    [-chancel.half,chancel.toe,2*chancel.half,chancel.top-chancel.toe,'chancelSteps','Chancel steps'],
    [-8,chancel.toe,8-chancel.half,2.5,'west','West transept'],
    [chancel.half,chancel.toe,8-chancel.half,2.5,'east','East transept'],
    [-19,31.6,11,13.4,'west','West transept'],
    [8,31.6,11,13.4,'east','East transept'],[-8,45,16,6,'chancel','Chancel'],
    [-22,34.7,3,6.3,'west','West transept'],[19,34.7,3,6.3,'east','East transept'],
    [-5,51,10,4,'altar','Altar'],[-3,55,6,2,'altar','Altar']
  ].map(([x,z,w,d,key,label])=>({x,z,w,d,name:t('stanford.'+key,label),kind:key==='chancelSteps'?'stairs':'hall'})),
  doors:[naveDoors[0],[0,24,3,0],[0,chancel.toe,4,0],[0,chancel.top,4,0],[-8,38.3,0,13.4],[8,38.3,0,13.4],
    [-19,37.85,0,6.3],[19,37.85,0,6.3],[0,51,10,0],[0,55,6,0]]};

// Stanford Music, Memorial Church interior. Pendant placement and output
// are estimates. The fixture and its receivers share the district night mix.
// https://music.stanford.edu/venues-facilities/venues/memorial-church
const pendantDepths=[9,14,19,26,37,47];
// Keep the light in nave coordinates and on the receiving surfaces only.
// A single instanced batch responds to the six fixtures. No scene-wide
// point lights, cast shadows, transparent decals or additional frame work.
function naveSurfaces({T,parent,night},p,yaw,floor,rows){
  const geometry=new T.BoxGeometry(),material=new T.MeshLambertMaterial();
  const lamps=pendantDepths.map(z=>new T.Vector3(0,pendantCenter,z));
  material.customProgramCacheKey=()=>'stanford-nave-receivers-'+lamps.length;
  material.onBeforeCompile=shader=>{
    shader.uniforms.naveNight=night;
    shader.uniforms.naveLamps={value:lamps};
    shader.vertexShader=`
      varying vec3 navePosition;
      varying vec3 naveNormal;
      varying float naveTimber;
      attribute float timber;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      navePosition=(instanceMatrix*vec4(position,1.0)).xyz;
      naveNormal=normal;
      naveTimber=timber;
    `);
    shader.fragmentShader=`
      uniform float naveNight;
      uniform vec3 naveLamps[${lamps.length}];
      varying vec3 navePosition;
      varying vec3 naveNormal;
      varying float naveTimber;
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      // Metre-scaled grain along the timber, independent of box length.
      float grainAxis=navePosition.z+0.41*navePosition.y+0.008*sin(navePosition.x*3.4);
      diffuseColor.rgb*=1.0+naveTimber*(0.042*sin(grainAxis*66.0)+0.026*sin(grainAxis*109.0));
    `).replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      float castLight=0.0;
      for(int i=0;i<${lamps.length};i++){
        vec3 delta=naveLamps[i]-navePosition;
        float dist2=max(dot(delta,delta),0.01);
        float cosine=max(dot(naveNormal,delta)*inversesqrt(dist2),0.0);
        float range=max(1.0-dist2/105.0,0.0);
        castLight+=cosine*range*range/(dist2+3.0);
      }
      reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.0,0.73,0.38)
        *castLight*mix(0.55,9.5,naveNight);
    `);
  };
  const mesh=new T.InstancedMesh(geometry,material,rows.length);
  mesh.name='Memorial Church · nave surfaces';
  mesh.position.set(...p(0,floor,0));
  mesh.rotation.y=yaw;
  mesh.receiveShadow=true;
  const pose=new T.Object3D(),color=new T.Color(),timber=new Float32Array(rows.length);
  mesh.userData.components=rows.map(([id,x,y,z,w,h,d,tint],i)=>{
    pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.updateMatrix();
    mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,color.set(tint));
    timber[i]=Number(tint==='#6c3927'||tint==='#462a23');
    return {id:'stanford-memorial-north/f1/surface/'+id,glass:false,lightSource:false};
  });
  geometry.setAttribute('timber',new T.InstancedBufferAttribute(timber,1));
  mesh.addEventListener('dispose',()=>{geometry.dispose();material.dispose()});
  parent.add(mesh);
}

const lowerBulb=5.96,upperBulb=6.21,pendantCenter=(lowerBulb+upperBulb)/2;
function churchPendants(kit,block,p,yaw,floor){
  const bronze='#bd894a';
  // component, local x/y, width/height/depth, finish, emitter
  const parts=[
    ['rod',0,7.03,.055,1.5,.055,'#6c3927',false],
    ['foot',0,5.76,.24,.18,.24,bronze,false],
    ['lower',0,lowerBulb,.42,.27,.42,'#ffda8c',true],
    ['upper',0,upperBulb,.55,.29,.55,'#fff1b3',true],
    ['rim',0,6.4,.61,.11,.61,bronze,false],
    ['cap',0,6.53,.36,.16,.36,bronze,false],
    ['left',-.22,6.15,.045,.55,.48,bronze,false],
    ['right',.22,6.15,.045,.55,.48,bronze,false]
  ];
  if(!kit){
    for(const z of pendantDepths)for(const [,x,y,w,h,d,c] of parts)block(x,y,z,w,h,d,c);
    return;
  }
  const {T,parent,night}=kit,count=pendantDepths.length*parts.length;
  const geo=new T.BoxGeometry(),mask=new Float32Array(count);
  const material=new T.MeshLambertMaterial();
  material.customProgramCacheKey=()=>'stanford-memorial-pendant-1';
  material.onBeforeCompile=shader=>{
    shader.uniforms.memorialNight=night;
    shader.vertexShader='attribute float pendantFace; varying float isBulb;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n isBulb=pendantFace;');
    shader.fragmentShader='uniform float memorialNight; varying float isBulb;\n'+
      shader.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance+=isBulb*vec3(1.0,.73,.38)*(.14+1.12*memorialNight);');
  };
  const mesh=new T.InstancedMesh(geo,material,count),pose=new T.Object3D(),color=new T.Color();
  const ids=[];
  mesh.name='Memorial Church · pendants';
  mesh.userData.components=ids;
  for(const z of pendantDepths)for(const [part,x,y,w,h,d,tint,emit] of parts){
    const i=ids.length;
    ids.push({id:'stanford-memorial-north/f1/pendant-'+z+'/'+part,lightSource:emit,glass:emit?null:false});
    mask[i]=Number(emit);
    pose.position.set(...p(x,floor+y,-z));pose.rotation.y=yaw;pose.scale.set(w,h,d);
    pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,color.set(tint));
  }
  geo.setAttribute('pendantFace',new T.InstancedBufferAttribute(mask,1));
  mesh.receiveShadow=true;
  mesh.addEventListener('dispose',()=>{geo.dispose();material.dispose()});
  parent.add(mesh);
}

// Detail is baked only with the facade, never regenerated during movement.
export function sanctuaryArt(floor,{band,p,yaw},quad,fixtureKit){
  const walnut='#6c3927',bronze='#bd894a';
  const block=(x,y,z,w,h,d,color)=>band(x,floor+y,-z,w,h,d,color);
  // Retain the previous block fallback for non-rendering plan studies.
  // Split the crossing panels around the nave to avoid coincident faces.
  const surfaces=[];
  const receive=(id,...args)=>fixtureKit?surfaces.push([id,...args]):block(...args);
  // Lift the north nave out of the arcade soffit. Keep the south
  // crossing, organ deck, door heads and outside tile envelope intact.
  // Section fitted under 16.6 m eaves. Stained arch peaks at 15.30.
  const end=24,half=10.8;
  receive('ceiling',0,7.99,(end+55.4)/2,21.6,.18,55.4-end,walnut);
  const roofY=a=>16.20-.105*Math.abs(a);
  const at=(x,h,d)=>p(x,floor+h,-d);
  for(const side of [-1,1]){
    // Leave both pierced side walls open to the nave.
    const edge=side*half;
    receive('plate-'+side,side*10.65,14.76,12.21,.30,.24,23.58,walnut);
    for(let j=0;j<12;j++){
      const a=side*j*.9,b=side*(j+1)*.9;
      const panel=(x,d)=>at(x,roofY(x),d);
      const face=[panel(a,.42),panel(b,.42),panel(b,end),panel(a,end)];
      if(side<0)face.reverse();
      quad(...face,j%3?'#784330':'#844d35');
      receive('purlin-'+side+'-'+j,(a+b)/2,roofY((a+b)/2)-.064,12.21,
        .094,.135,23.58,'#462a23');
    }
    // Close the high section at the transition to the crossing.
    const south=[at(0,7.9,end),at(edge,7.9,end),at(edge,roofY(edge),end),at(0,roofY(0),end)];
    if(side>0)south.reverse();
    quad(...south,'#b28559');
    for(const d of [4,9,14,19,23.75]){
      // Deep timber principal and knee brace between tie and plate.
      const beam=(a,h,b,k,t)=>{
        const m=Math.hypot(b-a,k-h),u=(k-h)*t/(2*m),v=(a-b)*t/(2*m);
        const corners=[[a-u,h-v],[b-u,k-v],[b+u,k+v],[a+u,h+v]];
        const near=corners.map(([x,y])=>at(x,y,d-.13));
        const far=corners.map(([x,y])=>at(x,y,d+.13));
        quad(...near,'#643824');quad(...far.slice().reverse(),'#643824');
        for(let j=0;j<4;j++){
          const n=(j+1)%4;
          quad(near[j],far[j],far[n],near[n],j%2?'#47271c':'#97633b');
        }
      };
      beam(0,15.91,edge,roofY(edge)-.29,.33);
      beam(side*10.47,9.45,side*7.13,12.47,.28);
      beam(side*5.7,12.56,side*2,15.69,.23);
      receive('post-'+side+'-'+d,side*10.51,11.27,d,.34,6.74,.38,walnut);
    }
  }
  for(const d of [4,9,14,19,23.75]){
    receive('tie-'+d,0,12.44,d,21.32,.3,.32,walnut);
    receive('king-'+d,0,14.18,d,.26,3.24,.26,'#462a23');
    receive('boss-'+d,0,12.22,d,.45,.16,.43,bronze);
    if(d===9||d===14||d===19)
      receive('chain-'+d,0,9.96,d,.056,4.36,.056,bronze);
  }
  for(const side of [-1,1])receive('stair-ceiling-'+side,side*12.1,7.99,26.955,2.6,.18,4.09,walnut);
  for(const side of [-1,1])receive('wing-'+side,side*16.4,7.99,37,11.2,.18,16,walnut);
  for(let z=25.5;z<=53;z+=2.5){
    const width=z>29&&z<45?43:z<24?21:16;
    receive('beam-'+z,0,7.8,z,width,.24,.19,bronze);
  }
  for(const x of [-6,-3,0,3,6])receive('rib-'+x,x,7.75,39.25,.14,.22,30.5,'#462a23');
  for(const row of woodwork)receive(...row);
  if(fixtureKit)naveSurfaces(fixtureKit,p,yaw,floor,surfaces);
  for(const side of [-1,1]){
    for(const z of [8,13,18,23]){
      block(side*10.54,3.7,z,.43,7.5,.72,stone);
      block(side*10.4,6.35,z,.65,.54,1.12,cream);
      block(side*10.48,.45,z,.58,.9,1.04,bronze);
    }
  }
  // Recessed gallery arches, carved bands and lanterns. Keep springers
  // at the outside walls, leaving the center aisle and transepts open.
  const arch=(x,z,y,r,rise,width,yaw)=>{
    const at=(a,k,d)=>p(x+Math.cos(yaw)*Math.cos(a)*(r+k)-Math.sin(yaw)*d,
      floor+y+Math.sin(a)*(rise+k),-z-Math.sin(yaw)*Math.cos(a)*(r+k)-Math.cos(yaw)*d);
    for(let j=0;j<20;j++){
      const a=j*Math.PI/20,b=(j+1)*Math.PI/20;
      for(const [lo,hi,color] of [[0,.1,bronze],[.1,width-.1,j%3?cream:'#d9b383'],[width-.1,width,bronze]]){
        for(const d of [-.17,.17])quad(at(a,lo,d),at(a,hi,d),at(b,hi,d),at(b,lo,d),color);
      }
      quad(at(a,0,-.17),at(a,0,.17),at(b,0,.17),at(b,0,-.17),'#a27854');
      quad(at(a,width,-.17),at(a,width,.17),at(b,width,.17),at(b,width,-.17),cream);
    }
  };
  for(const side of [-1,1]){
    for(const z of [10.5,15.5,20.5])arch(side*10.19,z,4.42,2.06,2.04,.41,Math.PI/2);
    for(const z of [29.5,44.5]){
      block(side*7.94,2.27,z,.72,4.54,.78,stone);
      for(const y of [.58,3.98,4.32])block(side*7.94,y,z,1.06,.23,1.09,cream);
    }
    arch(side*7.91,37,4.4,7.13,2.55,.64,Math.PI/2);
  }
  for(const z of [29.5,44.5])arch(0,z,4.4,7.56,2.6,.62,0);
  // Radial soffit over the crossing, with a ring of amber lights.
  for(let j=0;j<32;j++){
    const a=j*Math.PI/16,b=(j+1)*Math.PI/16;
    const ring=(t,r,h)=>p(r*Math.cos(t),floor+h,-37-r*Math.sin(t));
    for(const [r,R,h,H,tint] of [[.8,4.9,7.65,7.23,j%2?'#f1dcae':'#dfc898'],[4.9,5.3,7.23,7.12,bronze],[5.3,6.65,7.12,6.88,'#924d38'],[6.65,7,6.88,6.84,cream]])
      quad(ring(a,r,h),ring(b,r,h),ring(b,R,H),ring(a,R,H),tint);
    if(j%2===0)block(Math.cos(a)*6,6.91,37+Math.sin(a)*6,.26,.21,.26,'#ffe9a9');
  }
  churchPendants(fixtureKit,block,p,yaw,floor);
  // Nave and apse stained glass is part of the pierced court ring.
}

// Short returns and secondary enclosed courtyards retain their masonry.
// Never apply a coloured slab over a wall the renderer could not pierce.
function quadWall(b,{x,z,u,v,l,courtyard,base,wall,box,tri,quad}){
  if(l<12)return;
  const {band}=surface(x,z,(u-x)/l,(v-z)/l,{box,tri,quad});
  // Secondary courtyard rings use the shared wall cutter. A tagged pane
  // is consumed by openPanes, leaving the sash in the permanent batch.
  if(courtyard&&l>=52){
    const n=Math.round(l/6.4);
    for(let j=0;j<n;j++){
      const a=(j+.5)*l/n,low=j%4===2?2.58:1.07,high=3.37;
      if(j%4===2)band(a,base+1.17,-.09,2.19,2.82,.15,'#55352a','windowFrame');
      band(a,base+(low+high)/2,-.026,2.19,high-low,.048,'#88aabd','pane');
      for(const k of [-1,0,1])band(a+k*1.095,base+(low+high)/2,.012,.076,high-low,.15,'#573b31','windowFrame');
      for(const h of [low,high,(low+high)/2])band(a,base+h,.012,2.22,.077,.15,'#573b31','windowFrame');
    }
  }
  band(l/2,wall-.28,.12,l,.25,.43,cream);
}

// North front, above the public entrance. The courtyard wall stops at
// 8.1 m. Replace the upper wall on this edge only, keeping its solid
// collision face for closed glazing. Reference: Stanford/Siegel IMG_2614.
export function churchElevation(b,kit){
  const {i,x,z,u,v,l,base,top,T,parent,night,box,tri,quad}=kit;
  if(i!==b.campusArt.edge)return sideClerestory(kit);
  if(!box||top-base<7.8||l<22.4)return false;
  const {p,band}=surface(x,z,(u-x)/l,(v-z)/l,{...kit,
    box:(...args)=>box(...args.slice(0,8),'windowFrame')});
  const c=l/2,floor=base-(b.lift||0),front=.14,back=-.42;
  const positions=[],colors=[],components=[],color=new T.Color();
  const glassPoint=(pt,tint)=>{
    positions.push(...pt);color.set(tint);colors.push(color.r,color.g,color.b);
  };
  const masonry=(a,y,r,h)=>{
    if(r>a&&h>y)band((a+r)/2,(y+h)/2,(front+back)/2,r-a,h-y,front-back,'#cd934b');
  };
  const centers=[-10.18,-8.04,-5.9,0,5.9,8.04,10.18];
  let left=0;
  for(const [index,offset] of centers.entries()){
    const large=offset===0,a=c+offset,r=large?3.12:.68;
    const bottom=floor+(large?8.9:9.22),spring=floor+(large?12.18:12.02);
    masonry(left,base,a-r,top);
    masonry(a-r,base,a+r,bottom);
    left=a+r;
    const start=positions.length/3,n=large?28:12;
    const arc=(j,d,w=0)=>p(a+(r+w)*Math.cos(Math.PI*j/n),spring+(r+w)*Math.sin(Math.PI*j/n),d);
    const crown=([x,,z])=>[x,top,z];
    // Use the same arc samples on the front, reveal, rear and glass.
    for(let j=0;j<n;j++){
      const A=arc(j,front),B=arc(j+1,front),C=arc(j+1,back),D=arc(j,back);
      quad(A,B,crown(B),crown(A),'#cd934b');
      quad(C,D,crown(D),crown(C),stone);
      quad(A,D,C,B,shade);
      const w=large?.46:.19;
      // Return moulding to the masonry outside the clear pane.
      const lip=large?.32:.26;
      quad(A,B,arc(j+1,lip),arc(j,lip),shade);
      quad(arc(j,lip),arc(j+1,lip),arc(j+1,lip,w*.36),arc(j,lip,w*.36),cream);
      quad(arc(j,lip,w*.36),arc(j+1,lip,w*.36),arc(j+1,.21,w),arc(j,.21,w),j%3?stone:cream);
      quad(arc(j,.21,w),arc(j+1,.21,w),arc(j+1,front,w),arc(j,front,w),shade);
      const tint=['#688bb1','#446d94','#687f8b','#ad8659'][j%4];
      for(const pt of [p(a,spring,-.13),arc(j,-.13),arc(j+1,-.13)])glassPoint(pt,tint);
    }
    const cols=large?7:2,rows=large?5:3;
    for(let k=0;k<cols;k++){
      const x0=a-r+2*r*k/cols,x1=a-r+2*r*(k+1)/cols;
      for(let j=0;j<rows;j++){
        const y0=bottom+(spring-bottom)*j/rows,y1=bottom+(spring-bottom)*(j+1)/rows;
        const A=p(x0,y0,-.13),B=p(x1,y0,-.13),C=p(x1,y1,-.13),D=p(x0,y1,-.13);
        for(const pt of [A,B,C,A,C,D])glassPoint(pt,(k+j)%2?'#6387a1':'#425e83');
      }
      if(k)band(x0,(bottom+spring)/2,-.13,.058,spring-bottom,.09,'#493f3b');
    }
    for(let j=1;j<=rows;j++)band(a,bottom+(spring-bottom)*j/rows,-.13,2*r,.052,.09,'#493f3b');
    for(const s of [-1,1])band(a+s*(r+.09),(bottom+spring)/2,.2,.18,spring-bottom,.2,cream);
    band(a,bottom-.08,.2,2*r+.42,.16,.3,cream);
    components.push({id:'stanford-memorial-north/upper/pane-'+index,glass:true,lightSource:false,
      start,count:positions.length/3-start});
  }
  masonry(left,base,l,top);
  // 22 March 2008 exterior, Stanford_Memorial_Church_door.JPG.
  // Dark recessed fanlights and bronze tracery, independent of the
  // upper seven openings. Do not draw through a closed fallback shell.
  if(b.campusArt.mapAt)for(const offset of portalOffsets(l)){
    const a=c+offset,y=floor+3.55,r=portalRadius,start=positions.length/3;
    const bay=offset<0?'west':offset>0?'east':'center';
    const id='stanford-memorial-north/f1/'+bay+'/fanlight';
    const point=(x,h,d)=>p(a+x,y+h,d);
    const edge=(j,w,d)=>point(w*Math.cos(j*Math.PI/24),w*Math.sin(j*Math.PI/24),d);
    for(let j=0;j<24;j++){
      for(const pt of [point(0,0,0),edge(j,r,0),edge(j+1,r,0)])glassPoint(pt,'#465657');
      quad(edge(j,r,.054),edge(j+1,r,.054),edge(j+1,r-.095,.054),edge(j,r-.095,.054),'#4b382b');
      quad(edge(j,r-.095,.054),edge(j+1,r-.095,.054),edge(j+1,r-.095,-.032),edge(j,r-.095,-.032),'#826243');
    }
    band(a,y+.06,.01,2*r,.14,.12,'#443225');
    band(a,y+.146,.046,2*r-.08,.032,.04,'#94754e');
    for(const side of [-1,1]){
      band(a+side*.135,y+.86,.034,.056,1.5,.06,'#60452e');
      const loop=(i,w)=>point(side*.80+w*Math.cos(i*Math.PI/12),.75+w*Math.sin(i*Math.PI/12),.026);
      for(let j=0;j<24;j++){
        quad(loop(j,.55),loop(j+1,.55),loop(j+1,.485),loop(j,.485),'#775538');
        if(j%3===0)tri(loop(j,.48),loop(j+1,.45),loop(j+2,.14),'#9d794d');
      }
    }
    band(a,y+.84,.044,.08,1.44,.04,'#a78351');
    band(a,y+1.08,.046,.58,.074,.044,'#a78351');
    components.push({id,glass:true,lightSource:false,start,count:positions.length/3-start},
      {id:id+'/frame',glass:false,lightSource:false});
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,
    opacity:.73,roughness:.33,emissive:0x171620,depthWrite:false});
  material.forceSinglePass=true;
  geometry.addEventListener('dispose',()=>material.dispose());
  const mesh=new T.Mesh(geometry,material);
  mesh.name='Memorial Church · north stained glass';mesh.userData.components=components;
  mesh.userData.glass=true;mesh.userData.lightSource=false;
  parent.add(mesh);
  churchWall(b,{i,x,z,u,v,l,base,wall:top,box,tri,quad,fixtureKit:{T,parent,night}});
  return true;
}

export function churchWall(b,{x,z,u,v,l,i,wall,base,box,tri,quad,fixtureKit}){
  if(l<2.9)return;
  const {p,band,arch,glazedArch}=surface(x,z,(u-x)/l,(v-z)/l,{box,tri,quad});
  if(i!==b.campusArt.edge){
    // A segmented survey wall keeps its own masonry. Use the shared cut
    // there only. The normal single-edge elevation already owns its glass.
    const n=Math.max(1,Math.floor(l/4));
    for(let j=0;j<n;j++)glazedArch((j+.5)*l/n,wall-5.7,wall-2.7,.71,.22,.06,'#6387a1',false,stone);
    band(l/2,wall-.28,.08,l,.36,.38,cream);
    return;
  }
  const floor=base-(b.lift||0),c=l*.5;
  // Three portals, three clerestory lights on each side, and the arched
  // central stained glass. The shared edge can differ by a tile pixel.
  const open=!!b.campusArt.mapAt;
  if(open){
    // The isolated plan preview has no streamed pier. Mount the same
    // exterior assembly in its scene at the fully open inspection pose.
    if(!b.campusArt.tickEntry&&fixtureKit&&b.campusArt.door)
      northDoors(b.campusArt.door,1).mount(floor,{fixtureKit});
    b.campusArt.portalComponents=[];
    const spring=floor+3.55,normal=Math.atan2(v-z,x-u);
    let left=0;
    for(const offset of portalOffsets(l)){
      const mid=c+offset,right=mid-portalRadius;
      const [px,,pz]=p(mid,0,-churchEntry.hinge);
      b.doors.push({x:px,z:pz,primary:offset===0,normal,length:clearPortal});
      band((left+right)/2,floor+4.1,portalStone.center,right-left,8.7,portalStone.depth,stone);
      left=mid+portalRadius;
      const arc=(i,r,d)=>p(mid+r*Math.cos(i*Math.PI/24),spring+r*Math.sin(i*Math.PI/24),d);
      for(let i=0;i<24;i++){
        const a=arc(i,portalRadius,.62),b=arc(i+1,portalRadius,.62);
        const u=arc(i,portalRadius,-.04),v=arc(i+1,portalRadius,-.04);
        const high=([x,,z])=>[x,floor+8.41,z];
        quad(a,b,v,u,shade);
        quad(a,b,high(b),high(a),stone);
        quad(v,u,high(u),high(v),stone);
        for(const [r,R,tint] of [[portalRadius,1.94,cream],[1.94,2.29,i%2?stone:'#cfa06f'],[2.29,2.49,cream]])
          quad(arc(i,r,.68),arc(i+1,r,.68),arc(i+1,R,.68),arc(i,R,.68),tint);
      }
    }
    band((left+l)/2,floor+4.1,.26,l-left,8.7,.58,stone);
    sanctuaryArt(floor,surface((x+u)/2,(z+v)/2,(u-x)/l,(v-z)/l,{box,tri,quad}),quad,fixtureKit);
  }else{
    b.doors.push({x:(x+u)/2,z:(z+v)/2,primary:true,normal:Math.atan2(v-z,x-u),length:l});
    band(c,floor+4.1,.26,l,8.7,.58,stone);
  }
  for(const offset of portalOffsets(l)){
    const a=c+offset;
    if(!open)arch(a,floor-.48,floor+3.55,2.49,.77,.62,'#3e2c31',true);
    if(open){
      for(const side of [-1,1]){
        const jamb=a+side*portalRadius;
        const leaf=(inset,y,d,w,h,depth,tint)=>band(jamb-side*inset,floor+y,d,w,h,depth,tint);
        leaf(-.34,1.77,.61,.66,3.56,.17,'#53372c');
        for(let row=0;row<3;row++)
          leaf(churchEntry.inset,.55+row*1.28,-churchEntry.hinge,.115,.16,.095,'#815d39');
        const bay=offset<0?'west':offset>0?'east':'center';
        const id='stanford-memorial-north/f1/'+bay+'/'+(side<0?'left':'right');
        for(const part of ['leaf','hinges','pull'])b.campusArt.portalComponents.push({
          id:id+'/'+part,glass:false,lightSource:false
        });
      }
      continue;
    }
    for(const k of [-1,1]){
      band(a+k*.89,floor+1.7,.67,1.7,3.57,.052,'#724136');
      for(let h=0;h<3;h++)band(a+k*.89,floor+.66+h*1.01,.71,1.31,.78,.045,'#522e2b');
      band(a+k*.32,floor+1.38,.77,.12,.38,.11,gold);
    }
  }
  for(const h of [7.18,7.62,8.31])band(c,floor+h,.53,l+.5,.2,.66,h===7.62?shade:cream);
  for(let j=0;j<33;j++)band((j+.5)*l/33,floor+7.94,.63,.42,.32,.42,j%2?gold:stone);
  // Carved archivolts. Closed recesses only on non-enterable shells.
  for(const offset of portalOffsets(l)){
    const a=c+offset;
    for(let i=0;i<13;i++){
      const t=(i+.5)*Math.PI/13;
      const at=(r,w)=>p(a+Math.cos(t+w)*r,floor+3.55+Math.sin(t+w)*r,.79);
      quad(at(2.71,-.074),at(2.98,-.074),at(2.98,.074),at(2.71,.074),i%2?'#975a3f':'#b47544');
    }
    if(!open)band(a,floor+3.57,.81,4.81,.17,.23,cream);
  }
  // Three recessed portals, fluted jambs and carved vine bands.
  // https://web.stanford.edu/~siegelr/stanford/memchu.html
  for(const offset of portalOffsets(l)){
    const mid=c+offset;
    for(const side of [-1,1]){
      const shaft=mid+side*2.88;
      for(let k=-2;k<=2;k++)band(shaft+k*.12,floor+1.7,.96,.066,2.67,.092,k%2?cream:'#c59968');
      for(const [h,w] of [[.18,.94],[.38,.8],[3.09,.79],[3.26,.97],[3.46,1.05]])
        band(shaft,floor+h,.96,w,.13,.29,h===3.26?'#a9774c':cream);
    }
    const at=(r,t,d)=>p(mid+r*Math.cos(t),floor+3.55+r*Math.sin(t),d);
    const step=Math.PI/32;
    for(let k=0;k<32;k++){
      const t=k*step,m=t+step*.5;
      for(const [r,w,tint] of [[2.48,.095,cream],[2.65,.36,'#af8056'],[3.08,.11,cream]]){
        quad(at(r,t,.96),at(r+w,t,.96),at(r+w,t+step,.96),at(r,t+step,.96),tint);
      }
      quad(at(2.68,m,.98),at(2.83,t,.98),at(3,m,.98),at(2.83,t+step,.98),k%2?stone:cream);
      tri(at(2.76,m,1),at(2.88,m-.023,1),at(2.88,m+.023,1),shade);
    }
  }
  // Gold frieze with interlocking leaf pairs below the sill.
  const count=Math.round(l/.52);
  for(let k=0;k<count;k++){
    const x=(k+.5)*l/count,y=floor+6.89;
    const f=(a,b)=>p(x+a,y+b,.63);
    quad(f(-.26,-.16),f(.26,-.16),f(.26,.16),f(-.26,.16),'#d3a454');
    for(const s of [-1,1])tri(f(0,-.1),f(.23*s,.11),f(.06*s,.085),'#45605c');
  }
  // Geometric rosettes on the ochre panels flanking the central light.
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const x=c+s*(5.9+2.14*j),y=floor+13.94;
    const spoke=(r,t)=>p(x+r*Math.sin(t),y+r*Math.cos(t),.24);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      tri(spoke(0,0),spoke(.83,a),spoke(.83,a+Math.PI/6),i%2?cream:'#96563b');
      tri(spoke(.24,a),spoke(.51,a+.16),spoke(.24,a+.42),'#34465f');
    }
  }
  // Abstract tesserae in robes and aureoles, intentionally no copied art.
  const tones=['#57777a','#852f36','#42689a','#7d6957','#f0d3a0'];
  for(const s of [-1,1])for(let j=0;j<8;j++){
    const a=c+s*(1.4+j*.99),y=wall+2.97-j*.38+(j%2)*.17;
    const t=tones[(j+(s>0?2:0))%tones.length];
    band(a,y,.225,.48,.43,.06,gold);
    band(a,y-.06,.27,.255,.28,.04,'#a76a4d');
    quad(p(a-.18,y-.19,.26),p(a+.18,y-.19,.26),p(a+.47,y-1.55,.26),p(a-.43,y-1.46,.26),t);
    tri(p(a-.14,y-.26,.29),p(a+.21,y-.34,.29),p(a+.39,y-1.28,.29),cream);
  }
  // Central medallion and drapery under the stepped gable.
  for(let i=0;i<18;i++){
    const at=(r,t)=>p(c+r*Math.sin(t*Math.PI/9),wall+3+r*Math.cos(t*Math.PI/9),.27);
    tri(at(0,0),at(.76,i),at(.76,i+1),i%2?cream:gold);
  }
  band(c,wall+2.97,.33,.56,.67,.05,'#a9643f');
  tri(p(c,wall+2.84,.34),p(c-1.1,wall-.04,.34),p(c+1.13,wall-.04,.34),'#793238');
  tri(p(c-.04,wall+2.78,.36),p(c+.21,wall+1.8,.36),p(c-.97,wall,.36),cream);
  for(const j of [0,1,2])band(c,wall-.39+j*.17,.21,l+.4,.125,.5,j===1?shade:cream);
}

// Keep the same ridge over the streamed church in the distant block mesh.
const naveDepth=32,naveRise=5.6;
function naveSky(b,top,triangle){
  const {x,z,dx,dz,length}=b.campusArt.door;
  const {p}=surface(x,z,dx,dz,{});
  const w=length/2,front=p(0,top+naveRise,0),back=p(0,top+naveRise,-naveDepth);
  const left=p(-w,top,0),right=p(w,top,0);
  const farLeft=p(-w,top,-naveDepth),farRight=p(w,top,-naveDepth);
  triangle(left,farLeft,back,clay);
  triangle(left,back,front,clay);
  triangle(front,back,farRight,'#cb6948');
  triangle(front,farRight,right,'#cb6948');
  triangle(left,front,right,stone);
  triangle(farRight,back,farLeft,stone);
}

export function nave(b,top,{box,quad,tri}){
  const {x,z,dx,dz,length}=b.campusArt.door;
  const {p,band,yaw}=surface(x,z,dx,dz,{box,quad,tri});
  const w=length*.5,d=naveDepth/2,rise=naveRise;
  band(0,top+rise+.03,-d,.39,.24,2*d+.68,clay);
  for(const s of [-1,1]){
    const edge=s*w;
    const slope=(a,k)=>p(edge*k,top+rise*(1-k),a);
    const strip=(a,b,c,e,color)=>{tri(a,b,c,color,true);tri(a,c,e,color,true)};
    // Gentle clay variation across courses. Keep the surveyed ridge continuous.
    for(let i=0;i<48;i++){
      const a=.32-i*(2*d+.32)/48,b=a-(2*d+.32)/48;
      strip(slope(a,0),slope(a,1),slope(b,1),slope(b,0),i%3?clay:'#cb6948');
    }
    // North rake, Robert Siegel IMG_2614 and IMG_6961.
    const rake=(k,h,z)=>p(edge*k,top+rise*(1-k)-h,z);
    const ribbon=(a,b,y,z,tint)=>quad(rake(0,a,y),rake(1,a,y),rake(1,b,z),rake(0,b,z),tint);
    ribbon(0,.12,.32,.49,cream);
    ribbon(.12,.23,.49,.49,stone);
    ribbon(.23,.29,.49,.25,shade);
    ribbon(.29,.71,.25,.25,'#895736');
    ribbon(.71,.76,.25,.43,cream);
    ribbon(.76,.84,.43,.43,stone);
    ribbon(.84,.84,.43,0,shade);
    const n=Math.max(1,Math.round(w/.63));
    for(let j=0;j<n;j++){
      const at=(t,h,d)=>rake((j+t)/n,h,d);
      const relief=(a,b,h,k,d,e,color)=>
        quad(at(a,h,d),at(b,h,d),at(b,k,e),at(a,k,e),color);
      relief(.06,.94,.29,.37,.25,.46,cream);
      relief(.06,.94,.37,.45,.46,.46,stone);
      relief(.06,.94,.45,.52,.46,.25,shade);
      relief(.29,.71,.52,.63,.25,.39,cream);
      relief(.29,.71,.63,.71,.39,.25,stone);
      for(const t of [.29,.71])tri(at(t,.52,.25),at(t,.63,.39),at(t,.71,.25),shade);
    }
    band(edge,top-.1,-d,.45,.35,2*d+.5,cream);
  }
  for(const depth of [0,-2*d])tri(p(-w,top,depth),p(0,top+rise,depth),p(w,top,depth),stone);
  for(let j=-9;j<=9;j++){
    const a=j*w/11,h=rise*(1-Math.abs(j/11))-.92;
    if(h>.2)band(a,top+h*.5,.11,w/11-.04,h,.11,j%3?'#d79748':'#dab15e');
  }
  band(0,top+rise+.85,0,.22,2,.22,gold);
  band(0,top+rise+1.05,0,1.22,.2,.22,gold);
  const [cx,,cz]=p(0,top,-d);
  return {x:cx,z:cz,w,d,yaw,top:top+rise,height(a,c){
    return top+rise*Math.max(0,1-Math.abs((a-cx)*dx+(c-cz)*dz)/w);
  }};
}

// Hoover Tower. OpenFreeMap 14/2632/6352 supplies the setbacks, bearing and
// centre. The outer 87 m polygon is the envelope, not a second 37 m shaft.
// https://architectplanning.stanford.edu/hoover-tower (285 feet, Quad view)
// https://www.argcs.com/project/hoover-tower/ (concrete and red clay tile)
// https://www.hoover.org/press/court-rules-li-rui-collection-remain-hoover-institution-stanford-university
// Window recesses, fluting and lantern proportions estimated from photos.
const ivory='#efe2cb',reveal='#ccbaa4',stoneLight='#faedd9',dark='#344152';
const tilt=.259,cos=Math.cos(tilt),sin=Math.sin(tilt);
export function hoover(data,frame){
  const [x,z]=frame.position(37.427617,-122.166987);
  let cell=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128));
  const at=(a,d)=>[x+cos*a+sin*d,z+sin*a-cos*d];
  // Parts can lie on either side of a 128 m cell boundary after a rebase.
  // Re-home them together, with one ground sample and one streaming lifetime.
  for(let i=Math.floor((x-12)/128);i<=Math.floor((x+12)/128);i++)
  for(let j=Math.floor((z-24)/128);j<=Math.floor((z+8)/128);j++){
    const c=data.cells.get(i+','+j);
    if(!c)continue;
    c.houses=c.houses.filter(h=>{
      const a=(h.x-x)*cos+(h.z-z)*sin,d=(h.x-x)*sin-(h.z-z)*cos;
      if(Math.abs(a)>5||d< -4||d>21||h.size>1800)return true;
      cell??=c;
      return false;
    });
  }
  if(!cell)return;
  // ADA 03-100, July 2019. Traitel courtyard to intercom, with the
  // rear turns to the parking-side footway. 03-100 ADA path nodes
  // registered to the four base corners, cross-checked with footway
  // 198525800. Preserve terrain heights. Do not infer an ADA gradient or
  // follow the separate service steps beside the south wall.
  // Tower at() is positive north, unlike the plan's south ordinate.
  // 307756590 and 2328056882 agree on the tapered west edge. Extend
  // it to the two existing deck seams, leaving the shaft datum fixed.
  const west=south=>-19.5+.4*(south+17.9)/36.7;
  approachPaving(data,(u,v)=>at(u,-v),[
    [-28.5,-10.55],[west(-10.55),-10.55],[west(-8.55),-8.55],[-26.5,-8.55],
    [-26.5,19.4],[26.3,19.4],[26.3,26.4],[16.6,26.4],
    [16.6,33.3],[14.6,33.3],[14.6,24.4],[24.3,24.4],[24.3,21.4],
    [-22.35,21.4],[-22.35,42.1],[-7.6,42.1],[-7.6,44.1],
    [-24.35,44.1],[-24.35,21.4],[-28.5,21.4]
  ],'stanford-hoover-north/west/court-walk');
  // Stanford access sheet 03-100. Branch before the north flight,
  // double back around the courtyard steps and meet the west walk
  // at u=-28.5. Width is schematic. No grade or door transfer implied.
  approachPaving(data,(u,v)=>at(u,-v),[
    [-0.82,-32.4],[-1.58,-31.82],[-7.97,-31.72],[-9.6,-30.54],
    [-9.8,-27.16],[-10.34,-26.62],[-25.58,-26.62],[-27.61,-24.21],
    [-27.72,-18.92],[-29.22,-16.27],[-31.76,-14.56],[-38.16,-14.31],
    [-39.62,-13.08],[-39.62,-10.08],[-30.97,-10.08],[-29.77,-8.73],
    [-28.5,-8.73],[-28.5,-10.37],[-29.03,-10.37],[-30.23,-11.72],
    [-37.98,-11.72],[-37.98,-12.32],[-37.54,-12.69],[-31.24,-12.94],
    [-27.98,-15.13],[-26.08,-18.48],[-25.99,-23.59],[-24.82,-24.98],
    [-9.66,-24.98],[-8.2,-26.44],[-8.0,-29.66],[-7.43,-30.08],
    [-1.02,-30.18],[0.82,-31.6],[0.82,-35.9],[-0.82,-35.9]
  ],'stanford-hoover-north/west/north-approach');
  const anchor={x,z},visit=hooverEntry(at(-.38,23.03),west(-18.55)+.38);
  function tier(w,d,north,lift,height,art,name,edge,offset=0){
    const rim=[at(offset-w,north+d),at(offset+w,north+d),at(offset+w,north-d),at(offset-w,north-d)];
    if(edge){
      rim[0]=at(edge(-d),d);
      rim[3]=at(edge(d),-d);
    }
    const [u,v]=at(offset,north);
    // All three flat caps above the car need the same opening. Keep
    // upper walls intact. The lift kit supplies all four shaft faces.
    const rings=[rim];
    if(north===0||height===14.3){
      rings.push([at(-1.39,1.275),at(-1.39,-1.20),at(1.39,-1.20),at(1.39,1.275)]);
      art={...art,innerRingArt:{splitContact:()=>true,drawElevation:()=>true}};
    }
    cell.houses.push({...handmade,x:u,z:v,anchor,rim:rings,size:edge?(2*w-edge(-d)-edge(d))*d:4*w*d,height,lift,
      tiered:true,shape:'flat',unknown:false,colour:ivory,tile:height===65?'#b57857':'#c8b8a5',
      metadata:{'building:material':'concrete'},campusArt:{wall:hooverWall,...art},name});
  }
  tier(18.55,18.55,0,0,11,{...visit.plinth,drawElevation:hooverWindows,components:['west-door','intercom'].map(part=>({
    id:'stanford-hoover-north/west/'+part,glass:part==='west-door'?null:false,lightSource:false
  }))},undefined,west);
  // OSM 1346548887 and 1346548886 (2024-12-27), local metres.
  // Separate the projecting portal from its two shoulders at the
  // plinth seam. Keep its stair and the entrance node on the same axis.
  tier(12.5,12.55,.1,11,14.3,undefined,undefined,undefined,-.25);
  tier(4.905,2.24,20.79,0,18.5,{...visit.portal,entryId:'stanford-hoover-north',drawElevation:towerPortal,
    components:['arch','threshold','doors','hardware','upper-infill','steps','landing'].map((part,i)=>({
      id:'stanford-hoover-north/front/'+part,glass:i===4?null:false,lightSource:false
    })),approach:19,pitch:-.55},'Hoover Tower',undefined,-.38);
  tier(6.88,4.615,13.935,11,18.5,undefined,undefined,undefined,-.43);
  tier(.995,.905,19.455,0,18.5,undefined,undefined,undefined,-6.28);
  tier(.96,.765,19.315,0,18.5,undefined,undefined,undefined,5.485);
  // 1346548884, north elevation 03-100-1. Inclusive peak 21.9 m.
  const drum=[[-2.11,18.94],[1.55,18.99],[4.18,16.31],[4.19,12.43],
    [1.45,9.5],[-2.18,9.55],[-4.75,12.44],[-4.92,16.32]];
  const area=drum.reduce((sum,[a,b],i)=>{
    const [c,d]=drum[(i+1)%drum.length];
    return sum+(b*c-a*d)/2;
  },0);
  const [rx,rz]=at(-.36,14.24);
  cell.houses.push({...handmade,x:rx,z:rz,anchor,rim:[drum.map(([a,d])=>at(a,d))],size:area,
    height:19.3,lift:18.5,tiered:true,shape:'flat',unknown:false,colour:ivory,tile:'#ab5b42',
    campusArt:{wall:hooverWall,roof:entryRoof,skyline:entrySky,
      components:['drum','tile-roof'].map(part=>({id:'stanford-hoover-north/front/'+part,glass:false,lightSource:false}))}});
  tier(9.32,9.32,0,14.3,65,{drawElevation:hooverWindows,roof:hooverCrown,skyline:hooverSky,
    components:Array.from({length:8},(_,i)=>['grille','surround','lantern-slot'].map(part=>({
      id:'stanford-hoover-north/crown/'+i+'/'+part,glass:false,lightSource:false
    }))).flat()});
}

// https://www.hoover.org/visit-us-hoover-tower
// https://www.hoover.org/library-archives/visit
// Normal visitor circulation, not opening hours. The two gallery positions,
// cut through the plinth, cabin, case layouts and deck datum are estimates.
// Front frame: x east, d south. The centre lies .38 m east of the portal.
function hooverEntry([x,z],west){
  const id='stanford-hoover-north',rise=1.65,hinge=1.07,cx=.38,cz=23.03,gate=cz-1.275,deck=65;
  const local=(px,pz)=>[(px-x)*cos+(pz-z)*sin,(pz-z)*cos-(px-x)*sin];
  const world=(a,d)=>[x+a*cos-d*sin,z+a*sin+d*cos];
  const door={x:x-hinge*sin,z:z+hinge*cos,id,normal:Math.PI-tilt,length:4,primary:true,thresholdDepth:hinge+1.4};
  const room=(name,x,z,w,d)=>({name,x,z,w,d,kind:'hall',estimated:true});
  const stop=to=>({id:'hoover-visitor',kind:'lift',name:'Visitor elevator',x:cx,z:gate,liftDir:-1,to:[to],estimated:true});
  const lower={building:id,id:'1',revision:2,floorLabel:'1 · Lobby',y:rise,estimated:true,partial:true,
    rooms:[room('Vestibule',-2.83,hinge,5.66,4.48-hinge),room('Rotunda',-5,4.48,10,10.52),
      room('Elevator lobby',-3,15,6,gate-15),room('Visitor elevator',cx-1.38,gate,2.76,2.43)],
    doors:[[0,hinge,4,0],[0,4.48,5.66,0],[0,15,6,0],[cx,gate,1.56,0]],
    features:[{id,kind:'exit',name:'North steps',x:0,z:hinge,to:[],publicEntry:true,outdoors:true},stop('14')],
    furniture:[],footprints:[]};
  const ring=Array.from({length:8},(_,i)=>{
    const a=(i+.5)*Math.PI/4,r=7.28/Math.cos(Math.PI/8);
    return [cx+r*Math.cos(a),cz+r*Math.sin(a)];
  });
  const upper={building:id,id:'14',revision:3,floorLabel:'14 · Observation deck',y:deck,estimated:true,
    rooms:[{...room('Lou Henry Hoover Observation Deck',cx-7.28,cz-7.28,14.56,14.56),
      visitRings:[ring],labelAt:[cx,cz+4.6]}],
    doors:[[cx,gate,1.56,0]],features:[stop('1')],furniture:[],footprints:[]};
  const plans=[lower,upper];
  const partition=(plan,a,d,w,t)=>plan.footprints.push({kind:'partition',points:[
    [a-w/2,d-t/2],[a+w/2,d-t/2],[a+w/2,d+t/2],[a-w/2,d+t/2]]});
  for(const f of plans){
    for(const side of [-1,1])partition(f,cx+side*1.44,cz,.12,2.55);
    partition(f,cx,gate+2.49,2.8,.12);
  }
  for(const side of [-1,1]){
    lower.rooms.push(room('Exhibition gallery',side<0?-14:5,5,9,10));
    lower.doors.push([side*5,10,0,2.8]);
    for(const d of [6.8,13.2])partition(lower,side*5,d,.18,3.6);
    for(const d of [7.7,12.3])lower.furniture.push([side*9.5,d,4.5,.86]);
  }
  // Hoover Institution, The history of the Hoover Carillon (2002)
  // https://www.hoover.org/events/history-hoover-carillon
  // https://facts.stanford.edu/about
  // https://stanfordmag.org/contents/what-you-don-t-know-about-the-carillonneur
  // September 2022 view through the deck enclosure. Count documented,
  // rack spacing, orientation behind the lift, slide and dimensions inferred.
  const cabin=cz+4.94,back=cz+1.34,desk=back+.82;
  const booth=room('Carillon',cx-2.24,back,4.48,cabin-back);
  booth.labelAt=[cx,cabin-1.12];
  upper.rooms[0].labelAt=[cx-4.5,cz];
  upper.rooms.push(booth);
  upper.doors.push([cx,cabin,1.42,0]);
  upper.furniture.push([cx,desk,1.96,.82]);
  const screens=[];
  for(const side of [-1,1]){
    screens.push([cx+side*2.24,(back+cabin)/2,.1,cabin-back]);
    screens.push([cx+side*1.475,cabin,1.53,.1]);
    screens.push([cx+side*1.89,back,.70,.1]);
  }
  for(const panel of screens)partition(upper,...panel);
  let slide=0,slidePose,slideTime;
  function carillon(kit,draw,hit){
    const {T,parent,store}=kit,steel='#37414a',wood='#a36d40';
    const key=id+'/14/carillon/';
    // The top of the case and the closed bottom of each rack are
    // overhead contacts. Leave the elevator shaft and deck loop clear.
    const block=(a,y,d,w,h,t,color)=>draw(cx+a,deck+y,cz+d,w,h,t,color);
    const xyz=(u,h,v)=>{
      const [a,d]=world(cx+u,cz+v);
      return [a,datum+deck+h,d];
    };
    const pieces=[];
    for(const side of [-1,1]){
      const center=side*3.12;
      hit(cx+center,cz,2.72,5.5,deck+3.04,deck+9.67);
      for(const a of [-1.33,1.33])for(const d of [-2.68,2.68])
        block(center+a,6.36,d,.105,6.66,.105,steel);
      for(let j=0;j<4;j++){
        const y=3.12+j*2.12;
        for(const a of [-1.33,1.33])block(center+a,y,0,.11,.16,5.5,steel);
        for(const d of [-2.68,2.68])block(center,y,d,2.72,.16,.12,steel);
        if(!j)continue;
        for(const u of [-.655,.655]){
          block(center+u,y,0,.12,.17,5.4,steel);
          for(let k=0;k<4;k++){
            const a=center+u,d=(k-1.5)*1.32,r=.594-.0087*pieces.length;
            const lid=y-.22,lip=lid-1.57*r;
            block(a,y-.15,d,.22,.21,.22,'#594a3a');
            block(a,(lid+lip)/2,d,.038,lid-lip,.038,steel);
            block(a,lip+.035,d,.14,.15,.14,'#423532');
            const point=(s,h,i)=>xyz(a+r*s*Math.cos(i*Math.PI/6),lip+r*h,d+r*s*Math.sin(i*Math.PI/6));
            // Flared mouth, recessed underside, waist and crown.
            const profile=[[.08,1.23],[.57,1.07],[.83,.03],[1,0],[.96,.12],
              [.83,.22],[.64,.71],[.59,1.24],[.48,1.44],[.08,1.57]];
            for(let m=1;m<profile.length;m++){
              const q=profile[m-1],b=profile[m];
              const tint=m<3?'#43362d':m===3||m===5||m===8?'#b08d57':j===1?'#796342':'#6e6650';
              for(let i=0;i<12;i++){
                const lo=point(...q,i),hi=point(...b,i+1);
                kit.tri(lo,point(...b,i),hi,tint);
                kit.tri(lo,hi,point(...q,i+1),tint);
              }
            }
            pieces.push({id:key+'bell-'+(pieces.length+1),glass:false,lightSource:false});
          }
        }
      }
    }
    const group=new T.Group();
    group.position.set(x,datum+deck,z);group.rotation.y=-tilt;
    group.name=key+'enclosure';
    group.userData.components=pieces;
    parent.add(group);
    const unit=new T.BoxGeometry();
    const glass=new T.MeshStandardMaterial({color:'#a8c4ce',transparent:true,opacity:.22,roughness:.18,depthWrite:false});
    const frame=new T.MeshLambertMaterial({color:steel});
    const panel=(owner,name,a,h,d,w,r,t,material)=>{
      const mesh=new T.Mesh(unit,material);
      mesh.position.set(a,h,d);mesh.scale.set(w,r,t);
      mesh.name=key+name;
      mesh.userData.components=[{id:mesh.name,glass:material===glass,lightSource:false}];
      owner.add(mesh);
    };
    for(const [i,[a,d,w,t]] of screens.entries()){
      hit(a,d,w,t,deck,deck+2.83);
      draw(a,deck+.43,d,w,.86,t,ivory);
      panel(group,'glass-'+i,a,1.79,d,w>.1?w:.035,1.86,t>.1?t:.035,glass);
      for(const side of [-1,1])
        draw(a+side*(w-.1)/2,deck+1.8,d+side*(t-.1)/2,.09,1.96,.09,steel);
    }
    const mid=(cabin+back)/2;
    draw(cx,deck+2.83,mid,4.62,.2,cabin-back+.2,steel);
    hit(cx,mid,4.62,cabin-back+.2,deck+2.73,deck+2.93);
    draw(cx,deck+2.54,cabin,1.44,.38,.1,steel);
    hit(cx,cabin,1.44,.1,deck+2.35,deck+2.73);
    // Console, music rest, batons and pedalboard. No playback.
    hit(cx,desk,1.96,.82,deck,deck+1.36);
    for(const side of [-1,1])draw(cx+side*.92,deck+.63,desk,.12,1.26,.82,wood);
    draw(cx,deck+1.02,desk-.32,1.87,.65,.12,wood);
    draw(cx,deck+1.37,desk-.21,1.22,.38,.055,'#815332');
    for(let j=0;j<48;j++){
      const high=[1,3,6,8,10].includes(j%12);
      draw(cx+(j-23.5)*.035,deck+(high?1.12:.97),desk+.04,.024,.042,high?.43:.69,high?'#5e3925':'#dbad74');
      if(j%2===0)draw(cx+(j-23)*.033,deck+.13,desk,.047,.065,.74,wood);
    }
    const leaf=new T.Group();
    group.add(leaf);
    panel(leaf,'sliding-pane',0,1.17,0,1.42,2.34,.035,glass);
    for(const side of [-1,1]){
      panel(leaf,'stile'+side,side*.694,1.17,0,.055,2.34,.07,frame);
      panel(leaf,'rail'+side,0,1.17+side*1.135,0,1.42,.07,.07,frame);
    }
    const [u,v]=world(cx,cabin-.11);
    const moving=store.add(contact(offset.x+u,offset.z+v,.722,.035,-tilt,
      offset.y+datum+deck,offset.y+datum+deck+2.34,'smooth',{noGrip:true,sweepRadius:2.4}));
    const update=()=>{
      const shift=1.48*slide;
      leaf.position.set(cx+shift,0,cabin-.11);
      moving.x=offset.x+u+shift*cos;
      moving.z=offset.z+v+shift*sin;
    };
    update();
    slidePose=update;
    parent.addEventListener('removed',function detach(){
      parent.removeEventListener('removed',detach);
      if(slidePose===update)slidePose=null;
      unit.dispose();glass.dispose();frame.dispose();
    });
  }
  const inside=(a,d)=>lower.rooms.find(q=>a>=q.x&&a<=q.x+q.w&&d>=q.z&&d<=q.z+q.d);
  const onDeck=(a,d)=>{
    const u=Math.abs(a-cx),v=Math.abs(d-cz);
    return Math.max(u,v,(u+v)*Math.SQRT1_2)<=7.28;
  };
  let bank,datum,offset,doorGrade,toe;
  function lobby(b,kit){
    const {parent,T,store,ground}=kit;
    if(!kit.offset||!store)return;
    datum=b.base;offset=kit.offset;doorGrade=ground(door.x,door.z);
    const base=offset.y+datum;
    const draw=(a,y,d,w,h,t,color,angle=0)=>{
      const [u,v]=world(a,d);
      kit.box(u,datum+y,v,w,h,t,-tilt-angle,color);
    };
    function hit(a,d,w,t,lo,hi,angle=0){
      const [u,v]=world(a,d);
      return store.add(contact(offset.x+u,offset.z+v,w/2,t/2,-tilt-angle,base+lo,base+hi,'smooth',{noGrip:true}));
    }
    function wall(a,y,d,w,h,t,color=ivory){
      draw(a,y+h/2,d,w,h,t,color);
      return hit(a,d,w,t,y,y+h);
    }
    // Close back-of-house rooms. Keep a continuous floor from the
    // vestibule to the car and a clear return through both galleries.
    wall(0,rise-.24,13.1175,10,.24,17.275,'#c79f76');
    const charcoal='#383632',sand='#eddfbf',edge='#916a43';
    const H=4.9;
    function lid(a,d,w,t){
      wall(a,rise+H,d,w,.22,t,sand);
    }
    lid(0,13.1175,10,17.275);
    for(const k of [-1,1]){
      wall(k*9.5,rise-.24,10,9,.24,10,'#a27e5a');
      lid(k*9.5,10,9,10);
      wall(k*14.1,rise,10,.2,H,10,charcoal);
      for(const d of [4.9,15.1])wall(k*9.5,rise,d,9,H,.2,charcoal);
      for(const d of [6.54,13.2])wall(k*5,rise,d,.18,H,d<10?4.12:3.6);
      wall(k*5,rise+3.36,10,.18,H-3.36,2.8);
      wall(k*4,rise,15,2,H,.2);
      wall(k*3.1,rise,18.43,.2,H,6.86);
      const start=cx+k*1.5;
      wall((start+k*3)/2,rise,gate,Math.abs(k*3-start),H,.16);
      for(const d of [7.7,12.3]){
        wall(k*9.5,rise,d,4.5,.9,.86,charcoal);
        draw(k*9.5,rise+.925,d,4.5,.05,.86,edge);
        for(let j=-2;j<=2;j++)draw(k*9.5+j*.82,rise+.963,d,.61,.026,.45,j%2?sand:'#d7c191');
      }
      for(let j=0;j<5;j++){
        const d=6+j*2;
        draw(k*9.5,rise+H-.12,d,8.95,.24,.21,stoneLight);
        draw(k*9.5,rise+H-.26,d,5.25,.04,.09,'#fff5da');
        draw(k*13.96,rise+2.15,d,.08,1.22,1.25,edge);
        draw(k*13.91,rise+2.15,d,.025,1.08,1.11,j%2?'#b3a689':'#c2b395');
      }
      draw(k*13.91,rise+1.34,10,.04,.045,9.85,stoneLight);
      for(const d of [8.52,11.48])draw(k*4.84,rise+1.69,d,.16,3.38,.16,edge);
      draw(k*4.84,rise+3.42,10,.16,.16,3.12,edge);
    }
    // Recessed rotunda mouldings and concentric inset ceiling.
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12;
      for(const r of [3.3,4.14])draw(r*Math.sin(a),rise+H-.14,10-r*Math.cos(a),r*.264,.23,.17,r>4?edge:stoneLight,a);
    }
    carillon(kit,draw,hit);
    // Deck screens are visually open between the steel bars. A continuous
    // octagon inside their inner faces keeps a walking circle off the ledge.
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,m=7.28,l=2*m*Math.tan(Math.PI/8)+.04;
      const u=cx+m*Math.sin(a),v=cz-m*Math.cos(a);
      hit(u,v,l,.14,deck,deck+9.92,a);
      for(const h of [.12,.95])draw(u,deck+h,v,l,.085,.09,edge,a);
      for(const k of [-2,-1,0,1,2])draw(u+k*Math.cos(a),deck+.51,v+k*Math.sin(a),.055,.98,.055,edge,a);
    }
    // A second face below the existing crown closes its underside.
    const soffit=(a,d)=>{
      const [u,v]=world(cx+(a-cx)*1.02,cz+(d-cz)*1.02);
      return [u,datum+deck+9.69,v];
    };
    for(let i=0;i<8;i++)kit.tri(soffit(cx,cz),soffit(...ring[i]),soffit(...ring[(i+1)%8]),sand);
    hit(cx,cz,15.32,15.32,deck+9.69,deck+10);
    hit(0,4.48,5.66,.22,rise+3.84,11);
    wall(cx,deck+3.65,cz,3.06,6.04,2.64,ivory);
    // Keep the moving car through same-datum block rebuilds. Replay its
    // static faces into the new batch, and retain the two mutable gates.
    if(!bank||bank.base!==base){
      bank?.lift.dispose();
      const root=new T.Group(),fixed=[],gates=[];
      root.position.set(x,datum,z);root.rotation.y=-tilt;
      const record=solid=>(...args)=>fixed.push([solid,args]);
      const lift=installLifts({fittedJambs:true,G,T,root,base,plans,wall:record(true),box:record(false),zone(){},
        liftBanks:[{id:'hoover-visitor',name:'Hoover Tower',levels:['1','14'],xs:[cx],z:gate,dir:-1,
          labels:{1:'1 · Lobby',14:'14 · Observation deck'}}]});
      lift.bind((a,d,depth=.12)=>{
        const [u,v]=world(a,d);
        const q=contact(offset.x+u,offset.z+v,.785,depth/2,-tilt,base,base+2.56,'smooth',{noGrip:true});
        gates.push(q);return q;
      });
      bank={lift,base,root,fixed,gates};
    }
    const session=bank;
    for(const [solid,args] of bank.fixed)(solid?wall:draw)(...args);
    for(const q of bank.gates)store.add(q);
    const y=bank.lift.surface(cx,cz);
    bank.car=hit(cx,cz,2.78,2.55,y-.17,y);
    parent.add(bank.root);
    parent.addEventListener('removed',function detach(){
      parent.removeEventListener('removed',detach);
      if(session.root.parent===parent)session.lift.dispose();
    });
  }
  let pose,last,t=0,held=false;
  // Register the walkable projection as an interior. A split facade
  // alone still leaves the district's full-height solid under the roof.
  function interior(b,kit){
    const sill=b.base+rise;
    const grade=kit.ground(...world(0,-6.2));
    toe=Number.isFinite(grade)&&sill-grade>.35&&sill-grade<2.75?grade:b.base;
    const {block}=outside(kit,[x,z],cos,sin);
    block(0,sill-.18,-2.24,5.66,.36,4.48,'#c4b599');
    for(const side of [-1,1])block(side*2.94,sill+1.95,-2.775,.22,3.9,3.41,ivory);
    block(0,sill+3.97,-2.775,5.66,.24,3.41,ivory);
    if(kit.store&&kit.offset){
      // Keep the closed volume above the head continuous to the roof.
      // A short box ending at the spring line would invent a foothold.
      const o=kit.offset,depth=(hinge+4.48)/2;
      kit.store.add(contact(o.x+x-depth*sin,o.z+z+depth*cos,2.83,depth-hinge,-tilt,
        o.y+sill+3.84,o.y+b.eave,'smooth',{noGrip:true}));
    }
  }
  function mount(base,kit){
    const {T,parent}=kit.fixtureKit;
    const {store,offset}=kit,sill=base+rise;
    const parts=[[.995,1.92,0,1.99,3.84,.1,'#604439'],[1.78,1.6,-.095,.09,.72,.1,gold],
      [1.78,1.6,.095,.09,.72,.1,gold]];
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.65}),6);
    mesh.name=id+'/front/doors';
    mesh.userData.components=[];
    mesh.boundingSphere=new T.Sphere(new T.Vector3(x,sill+1.92,z),5);
    const matrix=new T.Matrix4(),size=new T.Vector3(),color=new T.Color(),contacts=[];
    for(let j=0;j<6;j++){
      const [,y,,w,h,d,tint]=parts[j%3],side=j<3?-1:1;
      mesh.setColorAt(j,color.set(tint));
      mesh.userData.components.push({id:mesh.name+'/'+j,instance:j,glass:false,lightSource:false});
      if(store&&offset)contacts[j]=store.add(contact(offset.x+x+side*2*cos-hinge*sin,
        offset.z+z+side*2*sin+hinge*cos,w/2,d/2,0,offset.y+sill+y-h/2,offset.y+sill+y+h/2,
        'smooth',{noGrip:true,sweepRadius:2.3}));
    }
    function draw(){
      const angle=t*t*(3-2*t)*Math.PI/2;
      for(let j=0;j<6;j++){
        const [u,y,v,w,h,d]=parts[j%3],side=j<3?-1:1;
        const a=side*(2-u*Math.cos(angle)+v*Math.sin(angle)),depth=hinge+u*Math.sin(angle)+v*Math.cos(angle);
        const px=x+a*cos-depth*sin,pz=z+a*sin+depth*cos,yaw=side*angle-tilt;
        mesh.setMatrixAt(j,matrix.makeRotationY(yaw).scale(size.set(w,h,d)).setPosition(px,sill+y,pz));
        const q=contacts[j];
        if(q){q.x=offset.x+px;q.z=offset.z+pz;q.c=Math.cos(yaw);q.s=Math.sin(yaw)}
      }
      mesh.instanceMatrix.needsUpdate=true;
    }
    pose=draw;
    draw();
    parent.add(mesh);
    function detach(){
      if(pose===draw){pose=null;last=undefined}
      parent.removeEventListener('removed',detach);
    }
    parent.addEventListener('removed',detach);
  }
  const plinth={interior:lobby,
    splitContact(i,wall){
      if(i!==0)return false;
      wall(...world(west,4.48),...world(-2.83,4.48));
      wall(...world(2.83,4.48),...world(18.93,4.48));
      return true;
    }};
  // Subdivide the door arc to keep both the leaf and projecting hardware
  // outside a .4 m walking circle during lateral arrivals and reversals.
  function clear(a,d,to){
    if(Math.abs(a)>2.6||d<hinge-.6||d>hinge+2.6)return true;
    const n=Math.max(1,Math.ceil(Math.abs(to-t)*100));
    for(let i=1;i<=n;i++){
      const f=t+(to-t)*i/n,r=f*f*(3-2*f)*Math.PI/2;
      for(const side of [-1,1]){
        const dx=2-side*a,dz=d-hinge;
        const u=dx*Math.cos(r)+dz*Math.sin(r),v=Math.abs(dz*Math.cos(r)-dx*Math.sin(r));
        if(Math.hypot(Math.max(0,-u,u-1.99),Math.max(0,v-.05))<.412||
           Math.hypot(Math.max(0,Math.abs(u-1.78)-.045),Math.max(0,v-.145))<.412)return false;
      }
    }
    return true;
  }
  const portal={door,mount,interior,fixtures:true,stepBase:()=>toe,
    splitContact(i,wall){
      if(i===2)return true;
      if(i!==0)return false;
      const at=a=>[x+a*cos,z+a*sin];
      wall(...at(-4.905),...at(-2));
      wall(...at(2),...at(4.905));
      return true;
    },
    blockedAt(px,pz){
      const [a,d]=local(px,pz);
      return d>=0&&d<=4.48&&Math.abs(a)<=4.905&&Math.abs(a)>(d<hinge?2:2.83);
    },
    tickEntry(px,pz){
      if(bank&&G.player?.pos){
        const [a,d]=local(px,pz),y=G.player.pos.y-bank.base;
        if(slidePose){
          const time=performance.now(),delta=Math.min(.075,(time-(slideTime??time))/1000);
          slideTime=time;
          const onFloor=Math.abs(y-deck)<1.65;
          const next=Math.max(0,Math.min(1,slide+(onFloor&&Math.abs(a-cx)<1.6&&
            Math.abs(d-cabin)<1.86?1:-1)*delta/.72));
          const left=cx+1.48*Math.min(slide,next)-.722,right=cx+1.48*Math.max(slide,next)+.722;
          // Sliding parallel to the pane cannot reduce clearance for someone
          // resting against its face. Keep the leading stile sweep guarded.
          const pastEdge=next>slide?a<=cx+1.48*slide+.722:a>=cx+1.48*slide-.722;
          if(next!==slide&&(!onFloor||pastEdge||Math.abs(d-cabin+.11)>.46||a<left-.43||a>right+.43)){
            slide=next;slidePose();
          }
        }
        bank.lift.tick(a,d,y,true);
        bank.car.top=bank.base+bank.lift.surface(cx,cz);
        bank.car.lo=bank.car.top-.17;
      }
      if(!pose)return;
      const [a,d]=local(px,pz),now=performance.now(),dt=Math.min(.075,(now-(last??now))/1000);
      last=now;
      const pad=held ? .7 : 0;
      held=Math.abs(a)<3.15+pad&&d> -4.95-pad&&d<6.9+pad;
      const next=Math.max(0,Math.min(1,t+(held?1:-1)*dt/.68));
      if(next!==t&&clear(a,d,next)){t=next;pose()}
    },
    mapAt(px,pz,h){
      const [a,d]=local(px,pz);
      if(!bank)return;
      const feet=h+doorGrade-datum,riding=bank.lift.ridingFrom(a,d);
      const room=inside(a,d),car=Math.abs(a-cx)<1.38&&d>=gate&&d<gate+2.43;
      const floor=riding||(Math.abs(feet-rise)<1.5&&room?lower:
        Math.abs(feet-deck)<1.5&&onDeck(a,d)?upper:null);
      if(!floor)return;
      return {name:'Hoover Tower',room:car?'Visitor elevator':floor===upper?
        (Math.abs(a-cx)<2.24&&d>back&&d<cabin?booth.name:upper.rooms[0].name):room?.name,
        id:floor.id,x:a,z:d,plans,planAngle:tilt,outline:true,liftStops:bank.lift.stops};
    }};
  return {portal,plinth};
}

// The wall and its steel-window reveals share the same cut perimeter.
// Keep the concrete blind arches, crown grilles and service entry opaque.
function hooverWindows(b,kit){
  const {i,x,z,u,v,l,base,top,T,parent,tri,quad}=kit;
  const {p,band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const c=l/2,shaft=b.height===65,holes=[],panes=[],components=[],cuts=[];
  const vector=ring=>ring.map(([a,y])=>new T.Vector2(a,y));
  function fill(ring,cuts,d,tint){
    const points=[ring,...cuts].flat().map(([a,y])=>p(a,y,d));
    for(const [a,e,f] of T.ShapeUtils.triangulateShape(vector(ring),cuts.map(vector)))
      tri(points[a],points[f],points[e],tint);
  }
  function windowAt(a,y,w,h,r=0,front=0){
    const left=a-w/2,right=a+w/2,head=y+h;
    const ring=[[left,y],[right,y],[right,head]];
    if(r)for(let j=1;j<6;j++)ring.push([a+r*Math.cos(j*Math.PI/6),head+r*Math.sin(j*Math.PI/6)]);
    ring.push([left,head]);
    const start=panes.length/3;
    for(let j=0;j<ring.length;j++){
      const A=ring[j],B=ring[(j+1)%ring.length];
      quad(p(...A,front),p(...B,front),p(...B,-.31),p(...A,-.31),reveal);
      if(j>0&&j<ring.length-1)panes.push(...p(...ring[0],-.16),...p(...A,-.16),...p(...B,-.16));
    }
    components.push({id:'stanford-hoover-north/'+(shaft?'shaft':'base')+'/'+i+'/window-'+holes.length,
      glass:true,lightSource:false,start,count:panes.length/3-start});
    holes.push(ring);
    band(a,y+(h+r)/2,-.13,.06,h+r,.08,'#675e54','windowFrame');
    return ring;
  }
  if(shaft){
    const spring=top-5.45;
    for(const side of [-1,1])windowAt(c+side*.67,top-2.85,.81,1.74);
    cuts.push(...holes);
    for(const a of [c-5.36,c,c+5.36]){
      const first=holes.length;
      for(const side of [-1,1])windowAt(a+side*.83,spring-2.45,1.08,2.45,.54,.045);
      if(a===c)for(let k=0;k<(i%2?5:1);k++)windowAt(c,spring-6.15-k*8.2,.95,1.92,0,.045);
      const arch=[[a-1.59,base+.1],[a+1.59,base+.1]];
      for(let j=0;j<=12;j++)arch.push([a+1.59*Math.cos(j*Math.PI/12),spring+1.59*Math.sin(j*Math.PI/12)]);
      cuts.push(arch);
      for(let j=0;j<arch.length;j++){
        const A=arch[j],B=arch[(j+1)%arch.length];
        quad(p(...A,0),p(...B,0),p(...B,.045),p(...A,.045),reveal);
      }
      fill(arch,holes.slice(first),.045,'#d5c5b0');
    }
  }else{
    for(let j=-4;j<=4;j++){
      if((!i&&Math.abs(j)<2)||(i===3&&Math.abs(j*3.87-(l/2-9*l/37.1))<2.4))continue;
      const a=c+j*3.87;
      windowAt(a,base+1.45,1.69,6.57);
      for(const h of [1.4,4.93,8.05])band(a,base+h,.04,1.93,.16,.45,stoneLight);
    }
  }
  if(!shaft&&i===0){
    const a=(b.x-x)*cos+(b.z-z)*sin-.38;
    holes.push([[a-2.83,base+1.65],[a+2.83,base+1.65],[a+2.83,base+5.49],[a-2.83,base+5.49]]);
  }
  fill([[0,base-(shaft?0:9)],[l,base-(shaft?0:9)],[l,top],[0,top]],shaft?cuts:holes,0,ivory);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(panes,3));
  geometry.computeVertexNormals();
  const material=new T.MeshStandardMaterial({color:'#9cb6c1',roughness:.3,transparent:true,
    opacity:.37,depthWrite:false,side:T.DoubleSide});
  material.forceSinglePass=true;
  geometry.addEventListener('dispose',()=>material.dispose());
  const mesh=new T.Mesh(geometry,material);
  mesh.name='Hoover Tower · '+(shaft?'shaft':'base')+' glazing '+i;
  mesh.userData.components=components;
  parent.add(mesh);
  hooverWall(b,{...kit,wall:top});
  return true;
}

function towerPortal(b,{i,x,z,u,v,l,base,top,box,quad,tri}){
  if(i===2)return true;
  if(i!==0||l<9||top-base<11||!box)return false;
  const c=l/2,spring=base+7.05;
  const sill=base+1.65;
  const {p,band}=surface(x,z,(u-x)/l,(v-z)/l,{box,quad,tri});
  b.doors.push({...b.campusArt.door,y:sill});
  const layers=[[3.65,0],[3.65,-.24],[3.19,-.24],[3.19,-.53],[2.83,-.53],[2.83,-1.07]];
  const point=(j,[r,d])=>p(c+r*Math.cos(j*Math.PI/20),spring+r*Math.sin(j*Math.PI/20),d);
  for(const s of [-1,1])band(c+s*(c+3.65)/2,(base+top)/2,-.1,c-3.65,top-base,.2,ivory);
  const high=([a,,d])=>[a,top,d];
  for(let j=0;j<20;j++){
    const a=point(j,layers[0]),e=point(j+1,layers[0]);
    quad(a,e,high(e),high(a),ivory);
    tri(p(c,spring,-1.07),point(j+1,layers[5]),point(j,layers[5]),'#433932');
  }
  for(let k=1;k<layers.length;k++){
    const outer=layers[k-1],inner=layers[k],tint=k%2?reveal:stoneLight;
    for(let j=0;j<20;j++)
      quad(point(j,outer),point(j+1,outer),point(j+1,inner),point(j,inner),tint);
    for(const j of [0,20]){
      const a=point(j,outer),e=point(j,inner);
      quad(a,e,[e[0],base,e[2]],[a[0],base,a[2]],tint);
    }
  }
  band(c,(sill+3.84+spring)/2,-1.12,5.66,spring-sill-3.84,.1,'#433932');
  band(c,base+.645,-.54,5.66,1.29,1.08,reveal);
  for(const s of [-1,1]){
    band(c+s*2.415,sill+1.92,-1.12,.83,3.84,.1,'#433932');
  }
  band(c,top-.17,.04,l+.26,.3,.34,stoneLight);
  return true;
}

// The side callback has both the permanent parent and its contact store.
function hooverWall(b,kit){
  const {x,z,u,v,l,i,base,wall,quad}=kit,c=l/2;
  const {p,band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const face=(a,y,w,h,d,t)=>quad(p(a-w/2,y,d),p(a-w/2,y+h,d),p(a+w/2,y+h,d),p(a+w/2,y,d),t);
  band(c,wall-.17,.04,l+.26,.3,.34,stoneLight);
  // The ordinary side callback supplies the shared collision store.
  // Build the north flight once from the same endpoints as towerPortal.
  if(b.campusArt.entryId&&i===1){
    const [[a,bz],[e,f]]=b.rim[0],len=Math.hypot(e-a,f-bz);
    const s=outside(kit,[(a+e)/2,(bz+f)/2],(e-a)/len,(f-bz)/len);
    const toe=b.campusArt.stepBase()??base;
    stoop(s,toe,8.2,6.2,1.4,11,base+1.65-toe);
    b.campusArt.mount(base,kit);
  }
  if(b.height===65){
    // Three tall blind arches per side. The wide middle pier steps up at the deck.
    band(c,wall+.75,0,7.5,1.56,.5,ivory);
    band(c,wall+1.58,0,7.68,.12,.65,stoneLight);
    const spring=wall-5.45;
    for(const a of [c-5.36,c,c+5.36]){
      const foot=base+.1;
      for(const s of [-1,1]){
        face(a+s*1.53,foot,.12,spring-foot,.095,reveal);
        band(a+s*1.68,(foot+spring)/2,.13,.2,spring-foot,.35,stoneLight);
      }
      for(let k=0;k<12;k++){
        const at=(j,r,d)=>p(a+r*Math.cos(j*Math.PI/12),spring+r*Math.sin(j*Math.PI/12),d);
        quad(at(k,1.59,.045),at(k+1,1.59,.045),at(k+1,1.77,.31),at(k,1.77,.31),'#b69e82');
      }
      for(const s of [-1,1]){
        const m=a+s*.83;
        band(m,spring-2.51,.18,1.28,.14,.39,stoneLight);
      }
    }
    return;
  }
  if(b.height!==11)return;
  // 03-100 ADA sheet: west jamb about 9 m south of the NW corner.
  // Locked intercom for escorted admission. No free entrance or assumed ramp grade.
  if(i===3){
    const a=l*(1-9/37.1);
    band(a,base+1.24,.08,1.92,2.48,.16,'#51483d');
    for(const side of [-1,1])band(a+side*1.02,base+1.28,.14,.12,2.56,.26,stoneLight);
    band(a,base+2.64,.13,2.22,.16,.34,stoneLight);
    band(a+.68,base+1.04,.22,.055,.44,.08,'#b29873');
    band(a-1.3,base+1.22,.14,.19,.32,.1,'#3f4446');
    band(a-1.3,base+1.16,.2,.055,.055,.035,'#c6b8a1');
  }
}

// Use the same eaves and apex in both renderers. Tile shades are
// approximated from the Stanford north view, not individual tile surveys.
function entrySky(b,cap,triangle){
  const ring=b.rim[0],peak=[b.x,cap+2.6,b.z];
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
    triangle([x,cap,z],peak,[u,cap,v],i%2?'#ba684c':'#ad563e');
  }
}
function entryRoof(b,cap,{tri}){
  entrySky(b,cap,tri);
}

function hooverCrown(b,cap,kit){
  const {x,z}=b,{quad,tri,box}=kit;
  const point=(t,r,h)=>[x+r*Math.cos(t),cap+h,z+r*Math.sin(t)];
  const step=Math.PI/4;
  // Octagonal carillon, fluted vertical piers and dark grilles.
  for(let j=0;j<8;j++){
    const t=tilt+j*step;
    const [u,,v]=point(t-step/2,8.36,0);
    const {p,band}=surface(u,v,-Math.sin(t),Math.cos(t),kit);
    const c=8.36*Math.sin(step/2),r=1.55;
    // ARG/CS restoration view. Recess the open grille between the fluted
    // piers. The carillon stays outside the visitor route.
    const spring=5.89,low=1.02,depth=.36;
    for(const side of [-1,1])band(c+side*(c+r)/2,cap+5,-depth/2,c-r,10,depth,ivory);
    band(c,cap+low/2,-depth/2,2*r,low,depth,ivory);
    const arc=(k,d)=>p(c+r*Math.cos(k*Math.PI/16),cap+spring+r*Math.sin(k*Math.PI/16),d);
    for(let k=0;k<16;k++){
      const a=arc(k,0),b=arc(k+1,0),e=arc(k,-depth),f=arc(k+1,-depth);
      const high=([x,,z])=>[x,cap+10,z];
      quad(a,b,high(b),high(a),ivory);
      quad(f,e,high(e),high(f),reveal);
      quad(a,e,f,b,'#ad9984');
    }
    const steel='#403e41';
    for(let k=-6;k<=6;k++){
      const off=r*k/7,h=spring-low+Math.sqrt(r*r-off*off);
      band(c+off,cap+low+h/2,-.22,.042,h,.05,steel);
    }
    for(const h of [2.15,3.42,4.69,5.89])band(c,cap+h,-.185,2*r,.055,.05,steel);
    band(c,cap+.86,.11,3.45,.32,.48,stoneLight);
    band(c,cap+8.32,.22,.55,.57,.42,reveal);
    band(c,cap+9.87,-.06,2*c+.09,.26,.36,stoneLight);
    const angle=t-step/2;
    box(...point(angle,8.19,4.67),1.12,8.41,1.94,-angle,stoneLight);
    // Cut the flutes across the outer face of the corner, not the arch plane.
    const flute=(a,h)=>[x+Math.cos(angle)*8.78-Math.sin(angle)*a,cap+h,z+Math.sin(angle)*8.78+Math.cos(angle)*a];
    for(let k=-2;k<=2;k++){
      const a=k*.29;
      quad(flute(a,1.2),flute(a,8.73),flute(a+.075,8.73),flute(a+.075,1.2),reveal);
    }
    for(let k=0;k<2;k++){
      const m=t+(k-1)*step/2;
      tri([x,cap+10,z],point(m+step/2,k?8.36:7.72,10),point(m,k?7.72:8.36,10),ivory);
    }
  }
  for(let j=0;j<4;j++){
    const [a,,d]=point(tilt+(2*j+1)*step,11.24,0);
    box(a,cap+1.59,d,2.25,3.18,2.25,-tilt,ivory);
    const corner=k=>[a+1.65*Math.cos(tilt+(2*k+1)*step),cap+3.18,d+1.65*Math.sin(tilt+(2*k+1)*step)];
    for(let k=0;k<4;k++)tri(corner(k),[a,cap+6.44,d],corner(k+1),k%2?stoneLight:'#dcc5a3');
  }
  // Latitude bands on a red-tiled dome taper into a slotted stone lantern.
  const layers=[[7.59,10,ivory],[7.48,10.3,ivory]];
  for(let j=1;j<=10;j++){
    const a=j*Math.PI/23;
    layers.push([7.48*Math.cos(a),10.3+6.53*Math.sin(a),j%2?'#b04a36':'#bd543d']);
  }
  layers.push([1.96,16.77,reveal],[1.91,17,stoneLight],[1.57,17.27,ivory],
    [1.47,20.19,ivory],[1.08,20.99,ivory],[.4,21.56,stoneLight],[.34,21.87,ivory]);
  for(let i=1;i<layers.length;i++){
    const [r,h]=layers[i-1],[s,y,t]=layers[i];
    for(let j=0;j<32;j++){
      const a=j*step/4,c=a+step/4;
      const paint=t;
      const q=point(a,r,h),u=point(a,s,y),v=point(c,s,y),w=point(c,r,h);
      if(y===20.19&&j%4===0){
        // The eight lantern slots are voids, with returns on all four sides.
        const inset=([a,b,c])=>[x+.85*(a-x),b,z+.85*(c-z)];
        for(const [m,n] of [[q,u],[u,v],[v,w],[w,q]])quad(m,n,inset(n),inset(m),reveal);
        continue;
      }
      tri(q,u,v,paint,y<16.74);tri(q,v,w,paint,y<16.74);
      if(i===layers.length-1)tri(u,[x,cap+y,z],v,ivory);
    }
  }
  return {x,z,w:8.36,d:8.36,yaw:-tilt,top:cap+21.87,height(a,c){
    const radius=Math.hypot(a-x,c-z);
    if(radius<1.64)return cap+21.87;
    if(radius>7.48)return cap+10;
    return cap+10.3+6.53*Math.sqrt(1-(radius/7.48)**2);
  }};
}

// Seen from the Main Quad, the crown rises well above the tiled arcades.
// Eight-sided drum, paired dark openings and a low-poly red dome. All
// vertices go into the ordinary horizon batch, with no per-frame work.
function hooverSky({x,z},top,triangle){
  const point=(i,r,h)=>[x+r*Math.cos(tilt+(i-.5)*Math.PI/4),top+h,z+r*Math.sin(tilt+(i-.5)*Math.PI/4)];
  const rings=[[8.36,0],[8.36,10,ivory],[7.48,10.3,stoneLight],[6.37,13.7,'#ab4933'],
    [4.1,15.72,'#be523a'],[1.68,16.77,'#ca6042'],[1.48,20.2,ivory],[0,21.87,stoneLight]];
  for(let i=0;i<8;i++){
    for(let j=1;j<rings.length;j++){
      const [r,h]=rings[j-1],[s,y,col]=rings[j];
      const a=point(i,r,h),b=point(i,s,y),d=point(i+1,r,h);
      if(s)triangle(a,b,point(i+1,s,y),col);
      triangle(a,point(i+1,s,y),d,col);
    }
    const u=point(i+.28,7.98,1.4),v=point(i+.72,7.98,1.4);
    const a=point(i+.28,7.98,7.25),b=point(i+.72,7.98,7.25);
    triangle(u,a,b,dark);triangle(u,b,v,dark);triangle(a,point(i+.5,7.95,8.44),b,dark);
  }
}
