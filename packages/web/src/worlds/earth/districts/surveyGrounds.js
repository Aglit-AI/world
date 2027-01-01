import {formOf,plantStand} from './treeForms.js';
import {taxa} from './berkleafNames.js';
import {stems} from './berkleafPoints.js';
import {treeHeight,crownRadius} from './crown.js';
import {box,round} from '../../../mechanics/climb/solids.js';

// Individual inventory coordinates only. Keep older/ambiguous stems out of
// the walk and avoid introducing duplicates of authored and scanned trees.
export function surveyGrounds(city,data,ground,kit,shade,m,store,offset,near,clear,soil){
 const audit=city.userData.berkleaf={ids:[],stones:0,walls:0};
 const blocked=[];
 // Haviland Path, Mar 2025 VdZkCzRxXoB_f35sUxK5cQ looking 303 degrees.
 for(const [x,z,w,h,d,c] of [[-194.4,-225.8,.69,.39,.5,0x988571],[-195.8,-226.6,.55,.62,.43,0xa9a79e],[-197.2,-227.1,.6,.5,.47,0x948e83]]){
  if(!soil(x,z,w+.04)||near(x,z,1))continue;
  const y=ground(x,z);
  m.bead(c,x,y+.09,z,w,h,d,x);
  m.bead(c,x+.08,y+h*.62,z,w*.76,h*.54,d*.72,x+.4);
  store?.add(round(x+offset.x,z+offset.z,w*.85,y+offset.y-.2,y+offset.y+h+.09,'wall'));
  audit.stones++;blocked.push([x,z]);
 }
 // Bauer Wurster west terrace NIJNDOlcPzCE5fZbkraVZA. The walls flank
 // the mapped approach. Leave all stairs and cross paths open.
 function wall(x,z,u,v,h){
  const length=Math.hypot(u-x,v-z),yaw=Math.atan2(u-x,v-z),n=Math.ceil(length/1.65);
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,a=x+(u-x)*t,b=z+(v-z)*t,y=ground(a,b);
   if(near(a,b,.62))continue;
   m.box(i%2?0xaaa89e:0xb5b1a7,a,y+h*.5-.12,b,.245,h+.24,length/n-.012,0,yaw);
   m.box(0xc9c4b7,a,y+h,b,.285,.067,length/n-.01,0,yaw);
   store?.add(box(a+offset.x,b+offset.z,.143,length/n/2,yaw,y+offset.y-.3,y+offset.y+h+.04,'wall'));
   audit.walls++;blocked.push([a,b]);
  }
 }
 wall(232.78,183.96,232.2,180.86,.63);
 wall(236.43,185.93,235.58,180.64,.83);
 wall(236.43,185.93,244.6,184.63,.83);
 // Haviland Hall west stair N9GgeAdtxt5Glb3JXxhAOQ. Dense low leaf
 // cover on either bank, no inferred species for indistinct vines.
 for(const side of [-1,1])for(let i=0;i<23;i++)for(let j=0;j<9;j++){
  const t=2+i*.422,s=side*(2.65+j*.42);
  const x=-312.3+t+.14*Math.sin(i*4+j)+.27*s,z=-177.9-.28*t+s+.12*Math.sin(j*7+i);
  if(!soil(x,z,.34)||!data.treeFits(x,z,.46))continue;
  const y=ground(x,z);
  m.bead([0x466332,0x557542,0x375c38,0x648044][(i*7+j*3)%4],x,y+.085,z,.42,.19,.36,t);
  m.bead(0x759356,x+.16,y+.22,z-.11,.17,.055,.12,s);
 }
 const stands=new Map();
 for(const [x,z,height,k,id] of stems){
  if(data.pollards?.some(([a,b])=>(a-x)**2+(b-z)**2<9))continue;
  if((x-279.4)**2+(z-284.5)**2<28||Math.abs(x+80)<4&&Math.abs(z+218.4)<2.7)continue;
  const [botanical,name]=taxa[k];
  const form=formOf(botanical),spire=form!=='broadleaf';
  const evergreen=spire&&!botanical.startsWith('Metasequoia')||/^(Quercus (agrifolia|suber|ilex|virginiana|wislizenii)|Umbellularia |Pittosporum |Laurus |Eucalyptus |Olea |Magnolia grandiflora|Arbutus )/.test(botanical);
  const h=Math.min(height,spire?32:24);
  const key=spire?'pine_b':h>11?'tree_twisted_b':id%2?'tree_round_a':'tree_round_c';
  const radiusRatio=form==='pine'?.255:form==='redwood'?.169:form==='cedar'?.224:botanical.startsWith('Quercus ' )?.47:.414;
  const r=Math.max(1.05,h*radiusRatio);
  if(near(x,z,Math.max(2.6,r*.92))||!clear(x,z,r+.78)||blocked.some(([a,b])=>Math.hypot(x-a,z-b)<1.5))continue;
  const w=r/crownRadius[key],scale=h/(spire?10:treeHeight[key]);
  const palette=spire?['#396b52','#416a4d','#426953']:evergreen?['#506e40','#527946','#557c4a']:['#79a048','#689245','#76a755'];
  if(spire){
   const group=form+'/'+(id%2),width=r/(form==='pine'?3.25:2.43);
   if(!stands.has(group))stands.set(group,[]);
   const y=ground(x,z);
   stands.get(group).push([x,y,z,id,width,h/10]);
   kit.trunk(x,y,z,width*(form==='redwood'?.246:.195),h*.75,name,'pine');
  }else kit.put(key,x,ground(x,z)-.13,z,id*2.4,w,scale,w*.97,palette[id%3],name,false,evergreen);
  data.trees.push([x,z,h]);shade.push({x,z,r:Math.min(6,r),s:.59});audit.ids.push(id);
 }
 plantStand(city,stands);
}
