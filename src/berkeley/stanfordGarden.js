// The outdoor west plaza and Garden Walk. Geometry is in metres east/south
// of a local survey point. Paving, benches and flowers share street batches.
// https://assets.simon.com/htmlcontent/garden%20walk%20map%20(1).pdf
// https://stanfordgardenwalk.splashthat.com/
// https://investors.simon.com/node/7356/pdf
import {garden,lamps} from './stanfordWalkPlan.js';
import {box as solid} from '../climb/solids.js';
import {LANTERN} from '../anime/look/palette.js';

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
  const k=key(cx,cz);
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],trees:[],rails:[],sites:[]});
  // The street renderer uses this same boundary to suppress grass blades.
  const ring=garden.rim.map(([u,v])=>[cx+u,cz+v]);
  // The mapped west turn (OSM 5907479363) falls beyond the old paving.
  // Keep the short infill off the adjacent shop if its footprint changes.
  const westTurn=[-11.3,-10.3,-9,-7.8].every(a=>[-3,-1.8,-.8].every(b=>
    clear(garden.offset[0]+a,garden.offset[1]+b)));
  data.cells.get(k).sites.push({kind:'monument',x:cx,z:cz,ring,westTurn,lamps,draw:westGarden});
  // Clear generated shrubs through the pedestrian axis and fountain only.
  for(const c of data.cells.values()){
    if(!c.trees.length)continue;
    c.trees=c.trees.filter(([u,v,,mapped])=>mapped||v<z+96||v>z+159||Math.abs(u-cx)>(v<z+118?10:7));
  }
  data.names.push(['Stanford Shopping Center',cx,z+113,true]);
}

function westGarden({x,z,westTurn,lamps},ground,{box,quad,tri,put},store,offset){
  const at=(a,b,h=0)=>[x+a,ground(x+a,z+b)+h,z+b];
  const piece=(a,b,h,w,d,t,colour,yaw=0)=>box(...at(a,b,h),w,t,d,yaw,colour);
  const stone='#e8d7be',bronze='#5b5053',slate='#50656a';
  function support(a,b,w,d,h){
    if(!store)return;
    const [u,y,v]=at(a,b);
    store.add(solid(offset.x+u,offset.z+v,w/2,d/2,0,offset.y+y-.18,offset.y+y+h,'thing'));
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
      quad(at(a,b,y),at(a,v,y),at(u,v,y),at(u,b,y),tint);
    }
  }
  paving(-14,-2,-30,-24);
  paving(-14,4,-24,-20);
  paving(-14,8,-20,-3);
  paving(-7.8,7.8,-3,31);
  if(westTurn)paving(-11.3,-7.8,-3,-.8);
  paving(-8,12,31,40);
  paving(-5,1,-10,-4,true);
  // A dark stone reflecting pool with an overhanging sheet of water.
  const [a,b,width,length]=garden.pool;
  piece(a,b,.26,width,length,.32,slate);
  piece(a,b,.46,6.22,8.22,.19,'#338d97');
  piece(a,b,.565,6.33,8.33,.04,'#75c8c7');
  for(const s of [-1,1]){
    piece(a+s*3.16,b,.46,.072,8.34,.21,'#9ae5e1');
    piece(a,b+s*4.16,.46,6.34,.072,.21,'#9ae5e1');
  }
  for(let i=0;i<14;i++)piece(a+Math.sin(i*9)*1.87,b-3.5+i*.52,.594,.4+.5*(1+Math.cos(i*5)),.044,.012,'#c9f6e8',.14);
  support(a,b,width-.04,length-.04,.59);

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
    bed(a+s*5.15,b-3.5,1+s);
    bed(a+s*5.15,b+3.5,2+s);
    put('bench',...at(a+s*5.15,b,.14),-s*Math.PI/2,1,1,1,'#995e3a');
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
