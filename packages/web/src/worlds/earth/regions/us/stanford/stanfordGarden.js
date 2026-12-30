// The outdoor west plaza and Garden Walk. Geometry is in metres east/south
// of a local survey point. Paving, benches and flowers share street batches.
// https://assets.simon.com/htmlcontent/garden%20walk%20map%20(1).pdf
// https://stanfordgardenwalk.splashthat.com/
// https://investors.simon.com/node/7356/pdf
import {garden,lamps,plazaOutline} from './stanfordWalkPlan.js';
import {box as solid} from '../../../../../mechanics/climb/solids.js';
import {LANTERN} from '../../../../../characters/look/palette.js';

export function gardenWalk(data,frame,key){
  const [x,z]=frame.position(...garden.origin);
  // Match the west walk to the mapped Apple / Macy's gap. Do not replace
  // anything on an incomplete tile or when the source moves a building here.
  const houses=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!h.lift&&Math.hypot(h.x-x+26,h.z-z-110)<150)houses.push(h);
  }
  function clear(a,d){
    const u=x+a,v=z+d;
    for(const h of houses){
      let inside=false;
      for(const ring of h.rim){
        for(let i=0,j=ring.length-1;i<ring.length;j=i++){
          const [a,b]=ring[i],[c,e]=ring[j];
          if((b>v)!==(e>v)&&u<(c-a)*(v-b)/(e-b)+a)inside=!inside;
        }
      }
      if(inside)return false;
    }
    return true;
  }
  if(!houses.length||!clear(-26,136)||!clear(-28,104))return;
  const cx=x+garden.offset[0],cz=z+garden.offset[1];
  const apple=houses.find(h=>h.campusArt?.entryId==='stanford-shopping-apple')?.campusArt;
  const apron=apple?.sill?.every(([u,v])=>u-cx> -9.2&&u-cx< -7.8&&
    v-cz>11&&v-cz<19&&clear(u-x,v-z))?apple:null;
  const k=key(cx,cz);
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],trees:[],rails:[],sites:[]});
  // The street renderer uses this same boundary to suppress grass blades.
  const ring=plazaOutline(garden.rim,apron?.sill,([u,v])=>[cx+u,cz+v]);
  // The mapped west turn (OSM 5907479363) falls beyond the old paving.
  // Keep the short infill off the adjacent shop if its footprint changes.
  const westTurn=[-11.3,-10.3,-9,-7.8].every(a=>[-3,-1.8,-.8].every(b=>
    clear(garden.offset[0]+a,garden.offset[1]+b)));
  data.cells.get(k).sites.push({kind:'monument',x:cx,z:cz,ring,westTurn,apron,lamps,draw:westGarden});
  // Clear generated shrubs through the pedestrian axis and fountain only.
  for(const c of data.cells.values()){
    if(!c.trees.length)continue;
    c.trees=c.trees.filter(([u,v,,mapped])=>mapped||v<z+96||v>z+159||Math.abs(u-cx)>(v<z+118?10:7));
  }
  data.names.push(['Stanford Shopping Center',cx,z+113,true]);
}

function westGarden({x,z,westTurn,apron,lamps},ground,{box,quad,tri,put},store,offset){
  const at=(a,b,h=0)=>[x+a,ground(x+a,z+b)+h,z+b];
  const piece=(a,b,h,w,d,t,colour,yaw=0)=>box(...at(a,b,h),w,t,d,yaw,colour);
  const stone='#e8d7be',bronze='#5b5053',slate='#50656a';
  function support(a,b,w,d,h){
    if(!store)return;
    const [u,y,v]=at(a,b);
    store.add(solid(offset.x+u,offset.z+v,w/2,d/2,0,offset.y+y-.18,offset.y+y+h,'thing'));
  }
  // Keep the entrance landing and adjacent plaza on the exact visible
  // triangles. Heights are display offsets above terrain, not survey data.
  // Use whole paving rows so the walk height does not switch back to
  // bare terrain at an arbitrary line in the middle of the plaza.
  const tiles=Array.from({length:17},()=>[]);
  const row=v=>Math.max(0,Math.min(16,Math.floor((v-z+3)/2)));
  function tile(a,b,c,tint){
    tri(a,b,c,tint);
    const dx=b[0]-a[0],dz=b[2]-a[2],ex=c[0]-a[0],ez=c[2]-a[2];
    const face={a,b,c,dx,dz,ex,ez,det:dx*ez-dz*ex};
    const last=row(Math.max(a[2],b[2],c[2]));
    for(let j=row(Math.min(a[2],b[2],c[2]));j<=last;j++)tiles[j].push(face);
  }
  const edgeHeight=b=>.133-.099*Math.max(0,Math.min(1,(6-Math.abs(b-15))/2));
  if(apron){
    const sill=apron.sill.map(([u,v])=>[u,ground(u,v)+.034,v]);
    const plaza=[11,13,15,17,19].map(b=>at(-7.8,b,edgeHeight(b)));
    // Merge two ordered edge samples. No independent resampling on either side.
    let i=0,j=0;
    while(i+1<sill.length||j+1<plaza.length){
      if(j+1===plaza.length||(i+1<sill.length&&sill[i+1][2]<plaza[j+1][2])){
        tile(sill[i],sill[i+1],plaza[j],stone);i++;
      }else{
        tile(sill[i],plaza[j+1],plaza[j],stone);j++;
      }
    }
    apron.apronAt=(u,v)=>{
      if(u<x-9.2||u>x+7.8||v<z-3||v>z+31)return;
      for(const {a,b,c,dx,dz,ex,ez,det} of tiles[row(v)]){
        const X=u-a[0],Z=v-a[2];
        const s=(X*ez-Z*ex)/det,t=(Z*dx-X*dz)/det;
        if(s>=-1e-7&&t>=-1e-7&&s+t<=1.0000001)
          return a[1]+s*(b[1]-a[1])+t*(c[1]-a[1]);
      }
    };
    apron.apronMaterial={id:'stanford-shopping-apple/landing',glass:false,
      lightSource:false,estimated:true,sourceRevision:'garden-landing-1'};
  }
  // Follow the terrain, leaving open seams along the backs of the shops.
  function paving(left,right,front,back,lawn=false){
    const nx=Math.ceil((right-left)/2),nz=Math.ceil((back-front)/2);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const a=left+i*(right-left)/nx,b=front+j*(back-front)/nz;
      const u=a+(right-left)/nx,v=b+(back-front)/nz;
      const tint=lawn?['#82a14d','#92ad5a'][i%2]:
        i===0||i===nx-1||j%6===0?'#b89880':['#e3cfb5','#dfcbb2','#e6d6bd'][(i+j*5)%3];
      const y=lawn ? .164 : .133;
      if(apron&&left===-7.8){
        const A=at(a,b,i?y:edgeHeight(b)),B=at(a,v,i?y:edgeHeight(v));
        const C=at(u,v,y),D=at(u,b,y);
        tile(A,B,C,tint);tile(A,C,D,tint);
      }else quad(at(a,b,y),at(a,v,y),at(u,v,y),at(u,b,y),tint);
    }
  }
  paving(-14,-2,-30,-24);
  paving(-14,4,-24,-20);
  paving(-14,8,-20,-3);
  paving(-7.8,7.8,-3,31);
  if(westTurn)paving(-11.3,-7.8,-3,-.8);
  paving(-8,12,31,40);
  paving(-5,1,-10,-4,true);
  // map-ref: stanford-west-pool. Keep the water level while the stone
  // skirt follows the paving. The angled southeast edge faces 625690498.
  const basin=garden.basin;
  const rim=basin.rim.map(([a,b])=>at(a,b));
  const cx=rim.reduce((sum,p)=>sum+p[0],0)/rim.length;
  const cz=rim.reduce((sum,p)=>sum+p[2],0)/rim.length;
  const level=Math.max(...rim.map(p=>p[1]))+.59;
  const contour=(p,k,h)=>[cx+(p[0]-cx)*k,level+h,cz+(p[2]-cz)*k];
  const edges=[];
  for(let i=0;i<rim.length;i++){
    const p=rim[i],q=rim[(i+1)%rim.length];
    const dx=q[0]-p[0],dz=q[2]-p[2],len=Math.hypot(dx,dz);
    const nx=dz/len,nz=-dx/len;
    quad(p,contour(p,1,0),contour(q,1,0),q,slate);
    // Inset coping, a narrow reflected lip and alternating water bands.
    const band=(outer,inner,tint)=>quad(contour(p,outer,0),contour(p,inner,0),
      contour(q,inner,0),contour(q,outer,0),tint);
    band(1,.94,'#697271');
    band(.94,.925,'#9ae5e1');
    for(let j=0;j<6;j++)band(.925-j*.125,.8-j*.125,j%2?'#398f93':'#35898e');
    tri([cx,level,cz],contour(q,.175,0),contour(p,.175,0),'#33868a');
    if(!store)continue;
    const u=offset.x+p[0],v=offset.z+p[2];
    edges.push({u,v,nx,nz});
    // The outside face of each contact lies exactly on the coping.
    store.add(solid(u+dx/2-nx*.035,v+dz/2-nz*.035,len/2,.035,-Math.atan2(dz,dx),
      offset.y+Math.min(p[1],q[1])-.18,offset.y+level,'thing'));
  }
  if(store){
    // A convex interior supports landings without filling its bounding
    // rectangle across the footway. Return the nearest outward face.
    const distance=(e,u,v)=>(u-e.u)*e.nx+(v-e.v)*e.nz;
    const footprint=(u,v)=>edges.every(e=>distance(e,u,v)<=0);
    const boundary=(u,v)=>{
      let best=edges[0];
      for(const e of edges)if(distance(e,u,v)>distance(best,u,v))best=e;
      const d=distance(best,u,v),{nx,nz}=best;
      return {x:u-d*nx,z:v-d*nz,nx,nz};
    };
    const extent=k=>Math.max(...rim.map(p=>Math.abs(p[k]-(k===0?cx:cz))));
    store.add(solid(offset.x+cx,offset.z+cz,extent(0),extent(2),0,
      offset.y+Math.min(...rim.map(p=>p[1]))-.18,offset.y+level,'thing',
      {id:basin.id,footprint,boundary}));
  }

  // Seasonal bands of roses, white feverfew and pink primroses.
  const tones=['#dd547b','#fff0db','#f59799','#ffcc64'];
  function bed(a,b,n){
    piece(a,b,.32,1.46,3.82,.53,'#ae8770');
    piece(a,b,.58,1.56,3.92,.14,stone);
    piece(a,b,.66,1.31,3.65,.08,'#59763e');
    support(a,b,1.44,3.8,.71);
    for(let j=-1;j<=1;j++)put('bush_flowers',...at(a,b+j*1.13,.68),n+j,.72,.54,.75,'#648742');
    for(let j=0;j<16;j++){
      const [u,y,v]=at(a+Math.cos(j*2.4)*.5,b-1.64+j*.218,.99+.13*Math.cos(j*4.31));
      const flower=tones[(n+(j%5===0?1:0))%4];
      for(let k=0;k<5;k++){
        const t=k*Math.PI*.4;
        const p=r=>[u+.125*Math.cos(r),y+.085,v+.125*Math.sin(r)];
        tri([u,y,v],p(t+1.257),p(t),flower);
      }
    }
  }
  for(const {center:[a,b],height} of lamps){
    piece(a,b,2.02,.136,.136,3.92,bronze);
    piece(a,b,.43,.32,.32,.76,slate);
    piece(a,b,4,.49,.49,.11,bronze);
    piece(a,b,height,.31,.31,.46,LANTERN);
    piece(a,b,4.51,.76,.76,.09,bronze);
    support(a,b,.24,.24,4.4);
  }
  for(const s of [-1,1]){
    for(const j of garden.rows){
      bed(5.93*s,j,s+1+(j===23?1:0));
    }
    put('bench',...at(s*5.91,7.93,.14),-s*Math.PI/2,.9,1,.9,'#995e3a');
  }
  // Lime patio umbrellas, slatted cafe tables and stools at the south end.
  for(const [a,b] of garden.tables){
    piece(a,b,1.63,.082,.082,3.1,bronze);
    piece(a,b,.88,1.43,1.43,.094,'#b77748');
    support(a,b,1.4,1.4,.94);
    const [u,y,v]=at(a,b);
    const edge=i=>[u+1.92*Math.sin(i*Math.PI/4),y+2.64,v+1.92*Math.cos(i*Math.PI/4)];
    for(let j=0;j<8;j++){
      const p=edge(j),q=edge(j+1);
      tri([u,y+3.24,v],p,q,j%2?'#c4c85d':'#d6d57a');
      quad(p,[p[0],p[1]-.13,p[2]],[q[0],q[1]-.13,q[2]],q,'#a1ab52');
    }
    for(const s of [-1,1]){
      piece(a+s*1.03,b,.58,.5,.56,.1,bronze);
      piece(a+s*1.03,b,.37,.13,.13,.38,bronze);
      piece(a+s*1.29,b,.81,.083,.55,.57,'#ad8055');
    }
  }
}
