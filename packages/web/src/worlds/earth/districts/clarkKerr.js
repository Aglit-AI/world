// Clark Kerr Campus. OpenFreeMap 14/2628/6327, registered to the measured
// walking network in the same local metre frame as Berkeley's district.
// https://p2sl.berkeley.edu/wp-content/uploads/2023/02/clarkkerr_map.pdf
// https://housing.berkeley.edu/explore-housing-options/residence-halls/clark-kerr-residence-hall/
// https://housing.berkeley.edu/wp-content/uploads/Clark-Kerr-Ext-750px-700x500.jpg
// https://housing.berkeley.edu/wp-content/uploads/Clark-Kerr-Hall-750px-700x500.jpg
// The tower's position on the Grand Court side of Administration and its
// dimensions are estimated. The tile does not split it from the hall.
// Original arcade profile from the housing gallery. Openings, plantings,
// canopy extents and lamp intervals are estimates along mapped paths.
import {box as solid,round} from '../../../mechanics/climb/solids.js';
import {LANTERN} from '../../../characters/look/palette.js';
import {surface} from '../../../buildings/architecture/masonry.js';

const lime='#f1dfc3', ivory='#f7ead4', timber='#704933', coal='#43382f';
const terracotta='#ac553c', glaze='#485967', sand='#d2b392';
const anchors=[
  [708,805],[787,789],[780,874],[750,927],[758,993],
  [767,1048],[811,947],[811,994],[826,1035],[851,867],
  [854,939],[879,811],[898,917],[936,987],[944,1035]
];
const routes=[
  [714.4,936.72,745.9,934.9], // arcade past the inner lawn
  [721.65,955.52,747.6,953.41],
  [747.13,857.7,748.84,895.2],
  [775.42,848.4,778.37,892.8]
];
export function clarkKerr(data,frame,key){
  const [x0,z0]=frame.position(37.87206,-122.257832);
  const k=frame.span/(40075016.686*Math.cos(37.87206*Math.PI/180)/16384);
  const at=(x,z)=>[x0+x*k,z0+z*k];
  const halls=[];
  for(const part of data.cells.values())for(const h of part.houses){
    if(h.lift||h.part||h.campusArt||h.size<340)continue;
    const x=(h.x-x0)/k,z=(h.z-z0)/k;
    if(x<690||x>960||z<770||z>1065)continue;
    const index=anchors.findIndex(([u,v])=>Math.hypot(u-x,v-z)<8);
    if(index>=0)halls.push({part,h,index});
  }
  if(!halls.length)return;
  const decorate=(h,index)=>{
    const ring=h.rim[0];
    let length=0,edge=0;
    for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length];
      const run=Math.hypot(a-x,b-z);
      if(run>length){edge=i;length=run}
    }
    const height=h.lift?11:index===9?9.7:index===11?10.9:Math.max(9.3,Math.min(13,h.height));
    Object.assign(h,{shape:'gabled',measured:true,height,roofHeight:h.lift?0:2.21,
      unknown:false,levels:h.lift?1:2,colour:lime,tile:terracotta,kind:'school',
      campusArt:{wall:mission,edge,index,approach:5,entryId:'clark-kerr-'+index}});
  };
  for(const {part,h,index} of halls){
    if(index===3&&h.rim.length===1){
      // The existing 2.1 m path crosses the long wing. The map encodes the
      // upper storey as a single polygon. Cut an actual passage for feet,
      // hands and line-of-sight, leaving a bridge above it.
      const [x,z]=at(712,919.1);
      const clip=(points,side,pad)=>{
        const distance=([a,b])=>side*(a-x-.06*(b-z))-pad;
        const out=[];let prev=points.at(-1),d=distance(prev);
        for(const next of points){
          const f=distance(next);
          if((d>=0)!==(f>=0)){
            const t=d/(d-f);
            out.push([prev[0]+t*(next[0]-prev[0]),prev[1]+t*(next[1]-prev[1])]);
          }
          if(f>=0)out.push(next);
          prev=next;d=f;
        }
        return out;
      };
      const r=h.rim[0],left=clip(r,-1,2.22),right=clip(r,1,2.22),bridge=clip(clip(r,-1,-2.22),1,-2.22);
      if(left.length>=4&&right.length>=4&&bridge.length===4){
        const piece=(ring,lift=0)=>{
          const size=Math.abs(ring.reduce((s,[x,z],j)=>{
            const [a,b]=ring[(j+1)%ring.length];return s+x*b-z*a;
          },0))*.5;
          const midpoint=i=>ring.reduce((s,p)=>s+p[i],0)/ring.length;
          const p={...h,x:midpoint(0),z:midpoint(1),rim:[ring],size,lift,anchor:{x,z}};
          decorate(p,index);
          return p;
        };
        const west=piece(left),east=piece(right),link=piece(bridge,4.55);
        part.houses.push(west,link);
        Object.assign(h,east);
        continue;
      }
    }
    decorate(h,index);
  }

  const add=(x,z,draw,fields={})=>{
    const part=data.cells.get(key(x,z));
    if(part)part.sites.push({kind:'monument',x,z,draw,...fields});
  };
  for(const [a,b,u,v] of routes){
    const [x,z]=at(a,b),[r,t]=at(u,v);
    add(x,z,arcade,{r,t});
  }
  add(...at(734.4,945.34),garden);
  if(halls.some(h=>h.index===2)){
    add(...at(797.75,872.45),clockTower);
    data.names.push(['Clark Kerr Clock Tower',...at(801,872.2),true,'poi']);
  }
  for(const [name,x,z] of [['Clark Kerr Campus',750,869],['Clark Kerr Courtyard',732,942]]){
    if(!data.names.some(row=>row[0]===name))data.names.push([name,...at(x,z),true,'poi']);
  }
  const rows=[[727,943],[742,944],[727,949],[739,950],[753,865],[753,881],[770,863],[770,880],[766,854],[764,885]];
  const lines=routes.map(([a,b,u,v])=>[...at(a,b),...at(u,v)]);
  for(const part of data.cells.values())if(part.trees.length){
    part.trees=part.trees.filter(([x,z])=>{
      if(Math.abs(x-x0-742*k)>45||Math.abs(z-z0-905*k)>60)return true;
      return !lines.some(([a,b,u,v])=>{
        const l=u-a,d=v-b,t=Math.max(0,Math.min(1,((x-a)*l+(z-b)*d)/(l*l+d*d)));
        return (x-a-l*t)**2+(z-b-d*t)**2<3.9**2;
      });
    });
  }
  for(const [x,z] of rows){
    const [a,b]=at(x,z),cell=data.cells.get(key(a,b));
    if(cell&&!cell.trees.some(([u,v])=>Math.hypot(a-u,b-v)<4))
      cell.trees.push([a,b,'garden',z>900?'coastOak':'redwood']);
  }
}

function mission(h,kit){
  const {i,x,z,u,v,l,wall,base,courtyard}=kit;
  const {p,band,arch}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const mid=l/2,entry=i===h.campusArt.edge&&!courtyard&&!h.lift;
  band(mid,wall-.15,.11,l+.3,.29,.54,timber);
  band(mid,wall-.36,.09,l+.18,.16,.33,ivory);
  if(l<2.45)return;
  const n=Math.max(1,Math.floor(l/3.62)),step=l/n;
  for(let j=0;j<n;j++){
    const a=(j+.5)*step;
    if(entry&&j===Math.floor(n/2)){
      const r=Math.min(1.27,step*.36),spring=base+2.31;
      arch(a,base-.16,spring,r,.21,.13,timber,true);
      for(const side of [-1,1]){
        band(a+side*r*.48,base+1.06,.22,r*.91,2.19,.12,'#885539');
        band(a+side*r*.48,base+1.43,.29,r*.59,.97,.063,glaze);
        band(a+side*.14,base+1.12,.34,.046,.52,.06,'#dfb578');
      }
      const [dx,,dz]=p(a,0,0);
      h.doors.push({x:dx,z:dz,normal:Math.atan2(v-z,x-u),length:2*r,primary:true});
    }
    const w=Math.min(1.38,step*.54);
    for(let level=0;level<h.levels;level++){
      if(!level&&entry&&j===Math.floor(n/2))continue;
      const height=(wall-base)/h.levels,y=base+height*(level+.52),t=Math.min(2.0,height*.56);
      band(a,y,.033,w+.25,t+.27,.15,sand);
      band(a,y,.084,w+.05,t+.08,.21,coal);
      band(a,y,.15,w,t,.204,glaze);
      band(a,y+.22*t,.263,w,.056,.046,'#bf996e');
      band(a,y-t/2-.096,.19,w+.37,.15,.48,ivory);
    }
  }
}

// Timber gable, visible rafters, round plaster columns, occasional cross
// arches and pendant lights. The passage is open between the actual posts.
function arcade({x,z,r,t},ground,{box,quad,tri},store,offset){
  const len=Math.hypot(r-x,t-z),c=(r-x)/len,s=(t-z)/len,yaw=-Math.atan2(s,c);
  const p=(u,y,v)=>[x+c*u-s*v,y,z+s*u+c*v];
  const slab=(u,y,v,w,h,d,col)=>box(...p(u,y,v),w,h,d,yaw,col);
  const grade=(u,v)=>{
    const [a,,b]=p(u,0,v);
    return ground(a,b);
  };
  const bays=Math.round(len/4.25),pitch=len/bays;
  let top=-Infinity;
  for(let j=0;j<=bays;j++)top=Math.max(top,grade(j*pitch,0)+3.45);
  const span=1.82,rise=.61;
  const roof=(u,v)=>p(u,top+rise*(1-Math.abs(v)/span),v);
  for(const side of [-1,1]){
    const start=side>0?-.33:len+.33,end=len-start;
    const a=roof(start,0),b=roof(start,side*span),d=roof(end,side*span),e=roof(end,0);
    tri(a,b,d,terracotta,true);tri(a,d,e,terracotta,true);
    const down=([x,y,z])=>[x,y-.12,z];
    quad(down(e),down(d),down(b),down(a),'#8a6044');
    quad(a,down(a),down(b),b,timber);quad(e,d,down(d),down(e),timber);
    slab(len/2,top-.074,side*span,len+.69,.199,.144,'#9f4e33');
    slab(len/2,top-.225,side*1.51,len+.63,.32,.24,timber);
    for(let i=1;i<=4;i++){
      const v=side*i*span/5;
      slab(len/2,roof(0,v)[1]+.014,v,len+.65,.064,.1,i%2?'#c9734c':'#a04e35');
    }
  }
  slab(len/2,top+rise,0,len+.9,.166,.26,'#c96c43');
  if(store){
    const [a,,b]=p(len/2,0,0);
    store.add(solid(offset.x+a,offset.z+b,len/2+.33,span,yaw,
      offset.y+top-.28,offset.y+top,'roof',{ridge:'x',rise}));
  }
  for(let j=0;j<=bays;j++){
    const u=j*pitch;
    for(const side of [-1,1]){
      const v=side*1.48,foot=grade(u,v)-.17;
      const [a,,b]=p(u,0,v);
      if(store)store.add(round(offset.x+a,offset.z+b,.207,-Infinity,offset.y+top,'wall'));
      if(j%3===0||j===bays){
        slab(u,(top+foot)/2,v,.37,top-foot,.47,lime);
      }else{
        const shaft=(k,y,radius)=>p(u+Math.cos(k*Math.PI/5)*radius,y,v+Math.sin(k*Math.PI/5)*radius);
        for(let k=0;k<10;k++){
          quad(shaft(k,top-.56,.148),shaft(k+1,top-.56,.148),shaft(k+1,foot,.18),shaft(k,foot,.18),ivory);
          quad(shaft(k,top-.38,.233),shaft(k+1,top-.38,.233),
            shaft(k+1,top-.56,.148),shaft(k,top-.56,.148),lime);
        }
      }
      slab(u,top-.35,v,.455,.13,.45,ivory);
    }
    if(j%3===0||j===bays){
      const arch=i=>{
        const t=i*Math.PI/14;
        return [top-1.02+Math.sin(t)*1.005,1.27*Math.cos(t)];
      };
      for(let i=0;i<14;i++){
        const [y,a]=arch(i),[h,b]=arch(i+1);
        quad(p(u-.15,y,a),p(u+.15,y,a),p(u+.15,h,b),p(u-.15,h,b),sand);
        for(const side of [-1,1]){
          const d=u+side*.15,A=p(d,y,a),B=p(d,h,b),C=p(d,top+.025,b),D=p(d,top+.025,a);
          if(side>0)quad(A,B,C,D,lime);else quad(D,C,B,A,lime);
        }
      }
    }
    slab(u,top-.04,0,.16,.15,3.4,timber);
    if(j===bays)break;
    const lantern=u+pitch/2;
    slab(lantern,top-.012,0,.137,.13,3.49,'#825333');
    slab(lantern,top-.17,0,.032,.34,.032,coal);
    slab(lantern,top-.36,0,.27,.09,.27,coal);
    slab(lantern,top-.55,0,.192,.296,.192,LANTERN);
    slab(lantern,top-.725,0,.242,.074,.242,coal);
    for(const side of [-1,1])slab(lantern+side*.104,top-.55,0,.028,.31,.23,coal);
    for(let m=0;m<4;m++){
      const a=u+pitch*m/4,b=a+pitch/4;
      const floor=(x,z)=>p(x,grade(x,z)+.115,z);
      for(const [l,r,col] of [[-1.66,-.94,'#ae6749'],[-.94,.94,m%2?'#d4af91':'#cea889'],[.94,1.66,'#ae6749']]){
        quad(floor(a,l),floor(a,r),floor(b,r),floor(b,l),col);
      }
    }
  }
}

// Viewed from the east, a square plaster shaft, open lantern, four faces
// with inset metal strokes, and a steep pyramidal roof in red clay courses.
function clockTower({x,z},ground,{box,quad,put},store,offset){
  const y=ground(x,z),yaw=.069,c=Math.cos(yaw),s=Math.sin(yaw);
  const p=(u,h,v)=>[x+c*u+s*v,y+h,z+c*v-s*u];
  const slab=(u,h,v,w,b,d,t)=>box(...p(u,h,v),w,b,d,yaw,t);
  const shaft=2.38,eave=2.96,rise=3.41,peak=15.67;
  slab(0,5.56,0,shaft*2,16.24,shaft*2,ivory);
  slab(0,13.64,0,5.02,.26,5.02,coal);
  slab(0,peak-.16,0,eave*2,.34,eave*2,'#53392b');
  for(const u of [-1,1])for(const v of [-1,1])
    slab(u*1.92,14.51,v*1.92,.73,1.83,.73,'#d6cbb6');
  const rotate=(u,h,v,n)=>{
    for(let j=0;j<n;j++){const q=u;u=-v;v=q}
    return p(u,h,v);
  };
  for(let n=0;n<4;n++){
    const stroke=(a,r0,r1,w,d)=>{
      const at=(r,b)=>rotate(shaft+d,11.79+Math.cos(a)*r-Math.sin(a)*b,
        Math.sin(a)*r+Math.cos(a)*b,n);
      quad(at(r0,-w),at(r1,-w),at(r1,w),at(r0,w),coal);
    };
    for(let j=0;j<12;j++)stroke(j*Math.PI/6,1.11,1.34,.043,.015);
    stroke(-Math.PI/3,-.13,.78,.072,.03);
    stroke(Math.PI/3,-.23,1.05,.046,.045);
    for(let j=0;j<14;j++){
      // Narrow courses project at the foot, casting a dark tile lip.
      const edge=(k,dir,lip=0)=>{
        const half=eave*(1-k/14)+lip;
        return rotate(half,peak+rise*k/14,half*dir,n);
      };
      const a=edge(j,-1,.057),b=edge(j,1,.057);
      quad(a,edge(j+1,-1),edge(j+1,1),b,['#a15236','#bb643e','#b15936'][j%3]);
      quad(a,b,edge(j,1),edge(j,-1),'#783722');
    }
  }
  for(let j=0;j<16;j++)slab(shaft+.03,4.23+j*.207,0,.074,.088,1.32,'#635448');
  slab(0,peak+rise+.28,0,.06,.68,.06,coal);
  if(store){
    const a=offset.x+x,b=offset.z+z,h=offset.y+y+peak;
    store.add(solid(a,b,shaft,shaft,yaw,-Infinity,h,'wall'));
    store.add(solid(a,b,eave,eave,yaw,h-.34,h+rise,'roof',{
      sampleTop:(X,Z)=>h+rise*Math.max(0,1-Math.max(Math.abs(c*(X-a)-s*(Z-b)),
        Math.abs(s*(X-a)+c*(Z-b)))/eave)
    }));
  }
  // A red inlay across the main approach, interrupted by the two beds.
  const paving=(u,v)=>{
    const [a,,b]=p(u,0,v);
    return [a,ground(a,b)+.116,b];
  };
  for(let j=0;j<13;j++){
    const a=2.48+j;
    quad(paving(a,-.24),paving(a,.24),paving(a+1,.24),paving(a+1,-.24),'#b67459');
  }
  for(const v of [-2.85,2.85])for(let j=0;j<5;j++){
    const [a,,b]=p(3.8+j*1.1,0,v),g=ground(a,b);
    box(a,g-.17,b,1.102,.77,1.25,yaw,sand);
    put('bush_flowers',a,g+.19,b,j,.85,.62,.82,'#698050');
  }
}

function garden({x,z},ground,{box,quad,tri,put},store,offset){
  const y=ground(x,z)+.43;
  const pt=(j,r,h)=>[x+r*Math.cos(j*Math.PI/16),h,z+r*Math.sin(j*Math.PI/16)];
  for(let j=0;j<32;j++){
    const a=pt(j,1.74,y),b=pt(j+1,1.74,y),c=pt(j,1.41,y),d=pt(j+1,1.41,y);
    quad(a,b,pt(j+1,1.74,y-1.19),pt(j,1.74,y-1.19),sand);
    quad(a,c,d,b,j%2?ivory:lime);
    const l=pt(j,1.415,y-.046),r=pt(j+1,1.415,y-.046);
    quad(l,r,d,c,terracotta);
    tri([x,y-.046,z],r,l,'#4e8681');
  }
  if(store)store.add(round(offset.x+x,offset.z+z,1.74,-Infinity,offset.y+y,'thing'));
  for(const side of [-1,1]){
    const u=x+side*4.54;
    put('bench',u,ground(u,z)+.04,z,-side*Math.PI/2,1,1,1,'#8e6344');
    for(const v of [z-1.88,z+1.88]){
      const high=ground(u,v)+.41;
      box(u,high-.23,v,.92,.55,.92,.06,'#aa6246');
      put('bush_flowers',u,high,v,.3,.75,.69,.75,'#658047');
    }
  }
}
