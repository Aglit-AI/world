import {bindVisitSlab} from '../terrain.js';
// Machu Picchu, Sector I, OSM way 1436032059, nodes 874540057 and
// 874540031. Cabada figs 1–3, Gavazzi figs 11–13. Estimated stair
// runs and datums. The two floors have independent exterior approaches.
import {G} from '../../../../core.js';
import {machuPicchu} from '../machuPicchu.js';
import {handmade,preserved} from '../handmade.js';
import {draw} from '../machuPicchuAshlar.js';

const id='w1436032059',name='Templo del Sol',tomb='Tumba Real';
const angle=-.34,C=Math.cos(angle),S=Math.sin(angle),H=3.26;
const footprint=[[-6.57,7.58],[-5.61,-1.93],[2.53,-3.05],[2.8,.73],[-.95,1.81],[-.48,7.99]];
const arc=t=>[.22+2.85*Math.cos(t),2.63*Math.sin(t)];
const curve=Array.from({length:19},(_,i)=>arc(Math.PI*(i/18-.5)));
const upper=[[-5.84,-2.63],...curve,[-.87,2.63],[-.87,7.45],[-5.84,7.45]];
const lower=[[-1.77,-3.53],[3.9,-3.53],[3.9,.75],[-1.77,.75]];
const room=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
function inside(x,z,poly){
  let result=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[u,v]=poly[j];
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)result=!result;
  }
  return result;
}
export function apply(data,frame,key,i,j){
  if(i!==4890||j!==8796)return;
  const [ox,oz]=frame.position(...machuPicchu.loc),X=ox+23.89,Z=oz-174.48;
  const local=(x,z)=>[(x-X)*C+(z-Z)*S,(z-Z)*C-(x-X)*S];
  const world=(x,z)=>[X+x*C-z*S,Z+x*S+z*C];
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(Math.hypot(b.x-X,b.z-Z)>3.5||b.rim?.length!==1||b.rim[0].length!==6||
       b.campusArt||b.part||b.profile||b.model||b.lift||preserved(b))continue;
    const rim=b.rim[0].map(p=>local(...p));
    if(!footprint.every(([x,z])=>rim.some(([a,c])=>Math.hypot(a-x,c-z)<.61)))continue;
    const blocks=[],solids=[],maps=[[],[]],walls=[[],[]],features=[[],[]],windows=[];
    const entry=[[-5.57,4.32,1.54,-Math.PI/2],[3.66,-1.39,1.44,Math.PI/2]];
    const doors=entry.map(([x,z,width,yaw],n)=>{
      const [u,v]=world(x,z);
      return {id:id+(n?'-cave':'-court'),x:u,z:v,width,length:width,normal:yaw-angle,primary:!n,thresholdDepth:.12};
    });
    function label(n,k,title,x,z){
      features[n].push({id:id+'-'+k,name:title,x,z,kind:'landmark'});
    }
    function box(n,x,z,w,d,lo,hi,yaw=0,show=true){
      const level=n?0:H;
      solids.push([x,z,w,d,lo+level,hi+level,yaw]);
      if(!show)return;
      maps[n].push([x,lo,z,w,hi-lo,d,yaw]);
      const c=Math.cos(yaw),s=Math.sin(yaw);
      walls[n].push({kind:'partition',points:room(0,0,w,d).map(([u,v])=>[x+c*u-s*v,z+s*u+c*v])});
    }
    let seed=1436032059;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    // Local z wall if side is true. A recessed backing and a through
    // opening occupy different depths. Both share the same tapered reveal.
    function run(n,side,at,l,r,count,holes=[],sign=1,thick=.55){
      const line=(u,v)=>side?[v,u]:[u,v],y=n?0:H;
      const [x,z]=line((l+r)/2,at);
      box(n,x,z,...line(r-l,thick),-.09,count*.225);
      for(const [p,,rows,kind] of holes){
        const [u,v]=line(p,at-sign*thick*.5);
        if(kind==='niche')label(n,'n'+features[n].length,'Hornacina',u,v);
        else{
          label(n,'light'+windows.length,kind==='ceremonial'?'Ventana ceremonial':'Ventana',u,v);
          windows.push([...line(p-.4,at),...line(p+.4,at)]);
        }
      }
      for(let k=0;k<count;k++){
        const base=y+k*.225;
        function span(a,b,shift=0,d=thick,shade=1,single=false){
          while(b-a>.012){
            const end=single||b-a<1.15?b:a+.42+.39*rnd();
            blocks.push({l:a,r:end,z:at+shift,d,bottom:base-(k?0:.09),top:base+.225-(k===count-1?.035*rnd():0),
              left:a+.006,right:end-.006,shade:shade*(.94+.16*rnd()),alongSide:side});
            a=end;
          }
        }
        let start=l;
        for(const [p,sill,rows,kind] of holes){
          const t=k-sill;
          if(t<0||t>rows)continue;
          const blind=kind==='niche',cer=kind==='ceremonial';
          const gap=t===rows?(blind?.43:.67):cer?(t===0||t===rows-1?.29:.53):blind?.262-t*.016:.38-t*.013;
          span(start,p-gap);
          if(t===rows)span(p-gap,p+gap,0,thick,1,true);
          else if(blind)span(p-gap,p+gap,sign*(thick-.18)/2,.18,.55,true);
          start=p+gap;
        }
        span(start,r);
      }
    }
    const niche=p=>[p,5,4,'niche'];
    run(0,false,-2.36,-5.84,.22,13,[niche(-4.88),niche(-3.55),[-1.71,3,8,'ceremonial']],-1);
    run(0,true,-5.565,-2.085,3.55,12,[-1.28,.02,1.32,2.62].map(niche),-1);
    run(0,true,-5.565,5.09,6.9,11,[niche(5.99)],-1);
    run(0,false,7.175,-5.84,-.87,10,[niche(-4.84),niche(-3.37)]);
    run(0,true,-1.145,2.625,6.91,10,[niche(3.91),niche(5.5)]);
    run(0,false,2.355,-1.42,.22,13);
    // The access court is separate from the outcrop. Leave the throat
    // between the two jambs clear in plan and in physical contact.
    run(0,false,2.355,-5.29,-4.82,12);
    run(0,false,2.355,-3.33,-1.42,12,[niche(-2.4)]);
    const lights=[[-.15,.14],[.93,1.22]];
    for(const [a,b] of lights){
      const m=(a+b)/2,[x,z]=arc(m);
      label(0,'arc'+a,'Ventana',x,z);
      windows.push([...arc(a),...arc(b)]);
    }
    for(let i=0;i<18;i++){
      const a=curve[i],b=curve[i+1],dx=b[0]-a[0],dz=b[1]-a[1];
      const t=Math.atan2(dz,dx);
      box(0,(a[0]+b[0])*.5-.26*Math.sin(t),(a[1]+b[1])*.5+.26*Math.cos(t),
        Math.hypot(dx,dz)+.03,.54,-.08,2.9,t);
    }
    label(0,'outcrop','Roca tallada',-.27,.04);
    box(0,-.26,.06,2.48,2.19,0,.61);
    box(0,-1.96,.35,1.02,1.27,0,.36);
    for(const p of [-4.25,-2.83,-.56])blocks.push({peg:true,l:p,z:-2.096,bottom:H+2.38,shade:.86});
    // Lower cavity. A separate north wall and transverse return back
    // the recessed bays. The carved steps are a fixture, not a stair route.
    run(1,true,-1.46,-3.48,.66,12,[[-2.68,2,7,'niche'],[-1.49,3,6,'niche'],[-.27,2,7,'niche']],-1);
    run(1,false,-3.22,-1.18,3.54,12,[[.05,2,7,'niche'],[1.45,4,4,'niche']],-1);
    run(1,false,.41,-1.18,2.97,9,[[.1,3,5,'niche']]);
    label(1,'steps','Piedra escalonada',2.81,-2.62);
    for(let k=0;k<5;k++){
      const x=3.47-.294*k,top=.42+k*.255;
      blocks.push({l:x-.151,r:x+.151,left:x-.15,right:x+.15,z:-2.65,d:.87,bottom:-.06,top,shade:1.23});
      box(1,x,-2.65,.294,.87,0,top);
    }
    // Follow the diagonal lip of the granite overhang.
    box(1,1.12,.18,4.62,.94,-.35,2.62);
    box(1,2.45,-.48,1.38,.44,0,1.56);
    box(1,1.05,-1.46,4.82,3.91,2.57,H,0,false);
    box(1,-3.67,2.42,4.1,9.91,-2.5,H,0,false);
    box(1,-1.26,4.06,.78,6.68,-2.5,H,0,false);
    const plans=[upper,lower].map((poly,n)=>{
      const title=n?tomb:name;
      const [x,z]=entry[n];
      return {id:n?'B1':'G',building:id,floorLabel:n?'B1':'G',revision:1,y:n?-H:0,estimated:true,trainingEligible:false,
        rooms:[{id:id+'-room-'+n,name:title,kind:'hall',x:n?-1.77:-5.84,z:n?-3.53:-2.63,w:n?5.67:8.91,d:n?4.28:10.08,polygon:poly}],
        doors:[entry[n]],windows:[],glazingLines:n?[]:windows,footprints:walls[n],links:[],furniture:[],
        features:[...features[n],{id:doors[n].id,name:n?'Sendero inferior':'Escalinata',kind:'exit',x,z,publicEntry:true,outdoors:true,to:[]}]};
    });
    // Stagger the exposed retaining courses. Keep each run against
    // its own platform so that the passages are open below the overhang.
    function retaining(side,at,l,r,top){
      for(let k=0;k<13;k++){
        let a=l;
        while(a<r){
          const end=r-a<1.32?r:a+.47+.48*rnd();
          blocks.push({l:a,r:end,left:a+.008,right:end-.008,z:at,d:.17,
            bottom:top-(k+1)*.345,top:top-k*.345,alongSide:side,fieldstone:true,shade:.79+.2*rnd()});
          a=end;
        }
      }
    }
    retaining(true,-5.8,-2.63,7.45,H);
    retaining(true,-.91,2.63,7.45,H);
    retaining(false,7.41,-5.84,-.87,H);
    retaining(false,-2.59,-5.84,-1.62,H);
    retaining(true,3.86,-3.53,.75,0);
    retaining(false,-3.49,-1.77,3.9,0);
    const door=doors[0],stairs=[],treads=[];
    let floor,origin,datum;
    function approach(start,end,z,width,target,ground){
      const base=Math.max(...(target===0?[0]:[-1,1]).map(s=>ground(...world(start,z+s*width/2))))-floor+.04;
      const count=Math.max(1,1+Math.ceil(Math.abs(target-base)/.15)),dx=(end-start)/count;
      for(let k=0;k<count;k++){
        // Keep the first cave tread under the rear footing probe.
        const landing=target===0?Math.min(.4,Math.abs(end-start)/2):Math.abs(dx);
        const w=k?(Math.abs(end-start)-landing)/(count-1):landing;
        const x=start+Math.sign(dx)*(k?landing+(k-.5)*w:w/2),top=base+(target-base)*k/(count-1);
        stairs.push([x,z,w,width,top]);
        treads.push({l:x-w/2,r:x+w/2,left:x-w/2,right:x+w/2,z,d:width,bottom:Math.min(base,top)-.53,top,shade:1});
      }
    }
    function floorAt(x,z,y){
      if(y<H*.56&&inside(x,z,lower))return 1;
      if(inside(x,z,upper))return 0;
      if(inside(x,z,lower))return 1;
    }
    const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:H;
    const art={...handmade,id,plans,door,entryId:door.id,approach:2,
      wall(){},splitContact:()=>true,
      roof(h){h.faces.length=0;return {clipped:true,height:()=>h.base-12}},
      blockedAt(u,v){
        const [x,z]=local(u,v),n=floorAt(x,z,feet());
        return n!=null&&maps[n].some(([a,,b,w,,d,t])=>{
          const c=Math.cos(t),s=Math.sin(t);
          return Math.abs((x-a)*c+(z-b)*s)<=w/2&&Math.abs((z-b)*c-(x-a)*s)<=d/2;
        });
      },
      walkAt(u,v){
        if(floor==null)return;
        const [x,z]=local(u,v);
        for(const [a,b,w,d,y] of stairs)if(Math.abs(x-a)<=w/2+1e-6&&Math.abs(z-b)<=d/2)return floor+y;
        const n=floorAt(x,z,feet());
        if(n!=null)return floor+(n?0:H);
      },
      mapAt(u,v,y){
        if(floor==null)return;
        const [x,z]=local(u,v),height=y+datum-floor,n=floorAt(x,z,height);
        if(n==null||Math.abs(height-(n?0:H))>2.3)return;
        const title=n?tomb:name;
        return {id:plans[n].id,name,room:title,x,z,plans,planAngle:angle,obstacles:maps[n],outline:true};
      },
      interior(h,{ground,offset,solid,store,parent}){
        floor=ground(...world(-1.8,-3.53))+.12;
        datum=ground(door.x,door.z);
        origin=offset;
        stairs.length=treads.length=0;
        approach(-10.95,-5.84,4.32,1.5,H,ground);
        approach(9.9,3.9,-1.39,1.44,0,ground);
        doors.forEach((d,i)=>h.doors.push({...d,y:floor+(i?0:H)}));
        if(!offset||!store)return;
        if(parent){
          const release=bindVisitSlab(ground,parent,[X,Z,C,-S],[[3.9,9.9,.67,2.11]]);
          if(release)parent.addEventListener('removed',function retire(){
            parent.removeEventListener('removed',retire);
            release();
          });
        }
        function contact(x,z,w,d,lo,hi,yaw=0){
          const [u,v]=world(x,z);
          store.add(solid(offset.x+u,offset.z+v,w/2,d/2,-angle-yaw,offset.y+floor+lo,offset.y+floor+hi,'smooth',{noGrip:true}));
        }
        for(const p of solids)contact(...p);
        contact(1.065,-1.39,5.67,4.28,-5,-.14);
        for(const [x,z,w,d,y] of stairs)contact(x,z,w,d,-6,y-.38);
      },
      drawElevation(h,{i,parent,T}){
        if(!i)draw(id,angle,0,0,T,parent,X,Z,floor??h.base,blocks.concat(treads),null,detail);
        return true;
      }};
    Object.assign(b,handmade,{campusArt:art,name,anchor:door,height:H+2.93,levels:1,
      pitched:false,unknown:false,shape:'flat',roofHeight:0,fittings:null,outlets:[],doors:[]});

    function detail(T,face){
      const granite=new T.Color('#87857d'),soil=new T.Color('#bba789');
      function prism(poly,lo,hi,color=granite,scale=1){
        const cx=poly.reduce((sum,p)=>sum+p[0],0)/poly.length,cz=poly.reduce((sum,p)=>sum+p[1],0)/poly.length;
        const a=poly.map(([x,z],i)=>[x,lo[i]??lo,z]);
        const b=poly.map(([x,z],i)=>[cx+scale*(x-cx),hi[i]??hi,cz+scale*(z-cz)]);
        for(let i=0;i<a.length;i++){
          const j=(i+1)%a.length;
          face(a[i],b[i],b[j],a[j],color);
          if(i&&j){
            face(b[0],b[j],b[i],b[0],color);
            face(a[0],a[i],a[j],a[0],color);
          }
        }
      }
      // Back the clipped strip under the cave tread bevels. Overlap
      // neighbouring courses by 2 mm to avoid cracks after projection.
      for(const [x,z,w,d,y] of stairs){
        if(x>0)prism(room(x,z,w+.002,d+.002),y-.53,y-.055,soil);
      }
      prism(lower,-5,0,soil);
      prism(room(-3.73,2.41,4.22,10.08),-4,H,soil);
      prism(room(-1.245,4.1,.75,6.7),-4,H,soil);
      prism(room(-.7,0,1.84,5.26),2.65,H,soil);
      prism(curve,2.65,H,soil);
      prism([[-1.65,.1],[1.54,-.32],[3.15,-.66],[3.49,.65],[1.11,2.62],[-1.65,2.63]],-4,[2.7,2.81,2.72,1.77,2.82,2.7]);
      prism([[-1.64,-3.37],[3.52,-3.37],[3.66,-2.12],[3.31,-1.07],[3.23,-.64],[1.04,2.63],[-1.62,2.63]],
        [2.62,2.69,2.55,2.29,1.92,1.41,2.64],[2.88,2.81,2.83,2.84,2.88,2.94,2.92],granite,.85);
      prism([[-1.52,-.85],[-.43,-1.04],[.84,-.68],[1.02,.51],[.35,1.17],[-1.39,.97]],H,H+.42,granite,.89);
      prism(room(-.28,-.17,1.99,.71),H+.4,H+.61,granite,.98);
      prism(room(-1.96,.35,1.02,1.27),H-.03,H+.36,granite,.81);
      let state=2571;
      const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
      for(let k=0;k<13;k++){
        const y=H+k*.225;
        const at=(t,r)=>[.22+(2.85+r)*Math.cos(t),(2.63+r)*Math.sin(t)];
        function band(a,b){
          while(a<b-.004){
            const end=b-a<.36?b:a+.16+random()*.13;
            const r=-.008*k,l=a+.001,t=end-.001;
            prism([at(l,r),at(t,r),at(t,r-.54),at(l,r-.54)],y+.003,y+.222,granite.clone().multiplyScalar(.8+.44*random()),.989);
            a=end;
          }
        }
        let from=-Math.PI/2;
        if(k>=4&&k<10)for(const [a,b] of lights){
          band(from,a+(k-4)*.005);
          from=b-(k-4)*.005;
        }
        band(from,Math.PI/2);
      }
    }
    return;
  }
}
