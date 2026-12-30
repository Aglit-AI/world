// El Cóndor. OSM 1436032058 encloses an open court with natural
// outcrops, not a roof. Node 874540061 locates the carved stone.
// Lumbreras pp.224–226 and Gullberg & Malville fig.3. Rock profiles,
// stair counts, bends of the passage and relative datums estimated.
import {draw} from '../machuPicchuAshlar.js';
import {handmade,preserved} from '../handmade.js';
import {machuPicchu} from '../machuPicchu.js';

const id='w1436032058',name='Templo del Cóndor',crypt='Cripta del Cóndor';
const angle=2.8,C=Math.cos(angle),S=Math.sin(angle);
const rect=(x,z,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2]);
const reference=[[38.85,-236.88],[42.51,-238.13],[55.7,-236.56],[56.54,-227.35],[47.86,-215.74]];
const H=1.76;
export function apply(data,frame,key,i,j){
  if(i!==4890||j!==8796)return;
  const [ox,oz]=frame.position(...machuPicchu.loc),X=ox+46.11,Z=oz-230.44;
  const world=(x,z)=>[X+C*x-S*z,Z+S*x+C*z];
  const local=(x,z)=>[C*(x-X)+S*(z-Z),C*(z-Z)-S*(x-X)];
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(Math.hypot(b.x-X,b.z-Z)>3.6||b.rim?.length!==1||b.rim[0].length!==5||
      preserved(b)||b.campusArt||b.profile||b.model||b.part||b.lift)continue;
    if(!reference.every(([x,z])=>b.rim[0].some(([u,v])=>Math.hypot(u-ox-x,v-oz-z)<.74)))continue;
    const court=(x,z)=>x>=-5.75&&x<=4.20&&z>=-2.35&&z<=5.30;
    const flight=(x,z)=>Math.abs(x+3.03)<=.79&&z<=.25&&z>=-3.05;
    const chamber=(x,z)=>x>=-3.82&&x<=2.36&&z>=-6.72&&z<=-3.05;
    const keep=([u,v,k])=>{
      if(k==='mapped'||Math.abs(u-X)>13||Math.abs(v-Z)>13)return true;
      const [x,z]=local(u,v);
      return !(x>=-6.42&&x<=4.55&&z>=-7.58&&z<=5.59)&&!(Math.abs(x)<1.84&&z>5&&z<9.42);
    };
    for(const g of data.cells.values()){
      if(g.trees?.some(p=>!keep(p)))g.trees=g.trees.filter(keep);
      (g.artTreeChecks??=[]).push(keep);
    }
    if(data.mask){
      const prior=data.mask.paving;
      data.mask.paving=(u,v,...args)=>!keep([u,v])||prior?.(u,v,...args);
    }
    const openings=[[0,5.3,2.76,0]];
    const doors=openings.map(([x,z,width],n)=>{
      const [u,v]=world(x,z);
      return {id:id+'-forecourt',x:u,z:v,width,length:width,normal:-angle,thresholdDepth:.22,primary:!n};
    });
    const blocks=[],contacts=[],maps=[[],[]],steps=[];
    function solid(x,z,w,d,low,top,level=0){
      contacts.push([x,z,w,d,low,top]);
      if(level!=null)maps[level].push([x,low-(level?0:H),z,w,top-low,d]);
    }
    function slab(x,z,w,d,low,top,shade=1){
      blocks.push({l:x-w/2,r:x+w/2,left:x-w/2,right:x+w/2,z,d,bottom:low,top,shade});
    }
    function masonry(x,z,w,d,low,top,count,side=false,shade=1){
      for(let k=0;k<count;k++){
        const n=Math.max(1,Math.ceil((side?d:w)/(low<0&&top<=H?1.48:.79))+k%2);
        for(let j=0;j<n;j++){
          const length=(side?d:w)/n;
          const start=(side?z:x)+(j-n/2)*length;
          const a=start+.004,c=start+length-.004;
          blocks.push({l:a,r:c,left:a,right:c,z:(side?x:z)+.015*Math.sin(j*4+k*1.6),
            d:side?w:d,bottom:low+(top-low)*k/count,top:low+(top-low)*(k+1)/count-.005,
            alongSide:side,fieldstone:true,shade:shade*(.96+.09*Math.sin(k+j*2))});
        }
      }
    }
    function wall(x,z,w,d,low,top,count,level=0){
      masonry(x,z,w,d,low,top,count,d>w);
      solid(x,z,w,d,low,top,level);
    }
    // Approach, stair cut in front of the left slab, and steps at
    // the right of the court. Tread tops are the walking elevations.
    function flightRows(x,z,w,run,n,from,to,base){
      for(let k=0;k<n;k++){
        const v=z-(k+.5)*run/n,y=from+(to-from)*(k+1)/n;
        const d=run/n;
        steps.push([x,v,w,d,y]);
        slab(x,v,w,d+.003,base,y,.94+.07*Math.sin(k));
        solid(x,v,w,d,base,y-.43,null);
      }
    }
    flightRows(0,8.93,2.76,3.63,12,-.035,H,-.34);
    flightRows(-3.03,.25,1.58,3.30,11,H,0,-.36);
    flightRows(3.32,-.96,1.74,4.4,14,H,H+2.17,-.26);
    function bank(x,z,w,d){
      masonry(x,z,w,d,-.24,H,6,d>w);
      solid(x,z,w,d,-.24,H-.43,null);
    }
    bank(-3.565,2.775,4.37,5.05);
    bank(2.79,2.775,2.82,5.05);
    bank(0,2.775,2.76,5.05);
    bank(-4.785,-1.05,1.93,2.6);
    bank(.105,-1.05,4.69,2.6);
    bank(3.32,-.355,1.74,1.21);
    // Outer cheeks and surviving masonry framing the patio.
    wall(-5.50,.28,.56,5.28,-.25,H+2.45,12);
    wall(-4.88,2.82,1.80,.68,-.25,H+2.45,12);
    wall(3.96,2.38,.48,3.39,-.25,H+1.12,9);
    wall(-4.05,5.10,3.42,.42,-.25,H+.64,8);
    wall(3.38,5.10,1.65,.42,-.25,H+.56,8);
    // Carved slab and two segments of the collar inside a low cord.
    solid(.04,.08,2.76,3.47,H,H+.38);
    solid(-.22,-2.82,3.92,2.28,-.12,H+2.13);
    solid(1.98,-3.44,.81,4.35,H+.36,H+1.44);
    solid(-4.75,-3.41,1.84,2.54,-.16,H+3.98);
    solid(-2.86,-3.86,2.22,2.51,H+.52,H+4.45,null);
    for(let k=0;k<6;k++){
      const high=H+.48+.27*k;
      wall(2.16,-1.28-k*.63,.55,.64,-.17,high,7+k);
    }
    // The chamber returns behind the rock. A single square recess
    // opens toward the passage. Leave a solid back behind its jambs.
    wall(-4.10,-4.88,.56,3.68,-.22,2.53,8,1);
    wall(-3.97,-1.45,.30,3.35,-.18,H+.17,7,1);
    wall(-2.07,-1.89,.34,4.20,-.23,H+.18,7,1);
    wall(-1.46,-6.98,4.76,.54,-.22,2.72,9,1);
    wall(1.67,-7.08,1.57,.77,-.22,2.82,9,1);
    wall(1.65,-3.58,1.47,1.06,-.14,2.71,8,1);
    wall(2.62,-5.37,.54,2.72,-.22,.61,3,1);
    for(const z of [-4.40,-6.34])wall(2.62,z,.54,.79,.61,1.76,4,1);
    wall(2.62,-5.37,.54,2.72,1.76,2.78,3,1);
    wall(3.12,-5.37,.46,2.72,-.12,2.78,9,1);
    solid(-.74,-5.38,7.22,2.8,2.35,4.45,null);
    masonry(-.70,-6.69,6.66,.63,4.1,5.08,4);
    for(const x of [-3.50,-1.71,.18,2.03])masonry(x,-6.69,.98,.63,5.08,6.02,4);
    masonry(-.70,-6.69,6.66,.63,6.02,6.52,2);
    masonry(-2.76,-4.99,2.52,.84,5.29,6.28,4);
    masonry(1.70,-4.97,1.08,3.16,4.66,5.83,4,true);
    masonry(3.32,-5.91,1.74,1.11,-.24,H+2.17,13);
    solid(3.32,-5.91,1.74,1.11,-.24,H+1.75,null);
    wall(3.29,-6.61,1.88,.39,-.21,H+3.13,14);
    wall(4.37,-3.81,.36,5.69,-.22,H+2.79,13);
    function detail(T,face){
      const color=s=>new T.Color(s);
      // Angular joint faces with individual strike, overhang and lichen.
      function outcrop(points,depth,tint){
        // Split the visible plane into weathered bands that taper
        // toward the natural joint. Keep the outer silhouette fixed.
        function split(a,b,c,tone,index){
          const along=(p,t)=>p.map((v,k)=>v+t*(c[k]-v));
          let left=a,right=b;
          const stations=[.08,.19,.22,.37,.55,.69,.75,.90,1];
          for(const [j,t] of stations.entries()){
            const u=along(a,t),v=along(b,t);
            const light=.94+.088*Math.cos(index*3.3+j*.84);
            const shade=tone.clone().multiplyScalar(light);
            if(j===2||j===6)shade.lerp(color('#635b4b'),.33);
            face(left,right,v,t===1?left:u,shade);
            left=u;right=v;
          }
        }
        const center=points.reduce((c,p)=>c.map((v,k)=>v+p[k]/points.length),[0,0,0]);
        center[2]+=.21;
        const rear=points.map(([x,y,z])=>[x*.96,y+.14,z-depth]);
        const back=[center[0],center[1],center[2]-depth];
        for(let i=0;i<points.length;i++){
          const j=(i+1)%points.length,a=points[i],b=points[j];
          const light=.87+.20*Math.sin(i*3.85+points.length);
          const tone=color(tint).multiplyScalar(light);
          split(a,b,center,tone,i);
          face(a,rear[i],rear[j],b,tone.clone().multiplyScalar(.74));
          face(rear[j],rear[i],back,rear[j],tone.clone().multiplyScalar(.65));
        }
      }
      outcrop([[-5.25,2.77,-2.96],[-4.70,5.71,-3.48],[-3.24,7.18,-3.57],
        [-2.55,7.37,-3.61],[-2.30,5.05,-2.84],[-1.51,4.04,-2.67],
        [-1.92,2.83,-2.62],[-2.51,2.39,-2.68],[-4.1,2.53,-2.86]],2.58,'#827865');
      outcrop([[-4.55,2.77,-2.74],[-4.32,4.48,-2.70],[-3.51,6.22,-3.12],[-3.18,6.94,-3.38],
        [-2.72,7.26,-3.45],[-2.98,4.45,-2.22],[-3.62,2.68,-2.53]],.62,'#5d564d');
      outcrop([[-2.65,5.81,-2.74],[-1.32,5.04,-2.83],[-1.15,4.01,-2.65],
        [-1.67,3.68,-2.39],[-2.30,4.07,-2.13]],1.38,'#a6967d');
      outcrop([[-1.72,1.62,-1.96],[-1.46,3.42,-2.27],[1.72,5.14,-3.91],
        [2.21,5.88,-4.13],[2.02,4.11,-2.86],[1.53,2.02,-1.85],[.74,1.64,-1.62]],2.51,'#928574');
      outcrop([[-1.13,2.26,-1.8],[-.76,3.09,-1.9],[.64,3.65,-2.36],[1.22,4.14,-3.15],[1.67,5.00,-3.68],
        [1.22,2.76,-1.84],[.55,1.67,-1.58]],.46,'#655c52');
      outcrop([[-5.54,1.52,-1.38],[-5.43,4.61,-2.18],[-4.7,5.49,-2.91],
        [-4.14,3.74,-2.43],[-4.06,1.54,-1.16]],2.35,'#968977');
      outcrop([[2.76,1.67,2.4],[2.62,2.91,2.02],[3.22,3.57,1.74],
        [4.01,3.01,1.96],[4.04,1.63,2.41]],1.72,'#897e70');
      const stone=color('#796e5d');
      face([-4.34,2.35,-4.0],[-4.34,2.35,-6.79],[2.87,2.35,-6.79],[2.87,2.35,-4.0],stone);
      face([-4.34,2.35,-6.79],[-4.34,4.28,-6.79],[2.87,4.28,-6.79],[2.87,2.35,-6.79],stone);
      face([-4.34,4.28,-4.0],[-4.34,4.28,-6.79],[2.87,4.28,-6.79],[2.87,4.28,-4.0],stone);
      face([-4.34,2.35,-4.0],[-4.34,4.28,-4.0],[2.87,4.28,-4.0],[2.87,2.35,-4.0],stone);
      for(const x of [-4.34,2.87])face([x,2.35,-4],[x,4.28,-4],[x,4.28,-6.79],[x,2.35,-6.79],stone);
      const dirt=color('#aa956c');
      const patch=(a,b,c,d,y)=>face([a,y,c],[a,y,d],[b,y,d],[b,y,c],dirt);
      patch(-5.75,4.20,.25,5.3,H+.003);
      patch(-5.75,-3.82,-2.35,.25,H+.003);
      patch(-2.24,2.45,-2.35,.25,H+.003);
      patch(2.45,4.19,-.96,.25,H+.003);
      patch(-3.82,2.36,-6.72,-3.05,.002);
      // Low triangular relief, separate rounded gorget stones and
      // pointed beak. The opening below the tip is a rainwater drain.
      const outline=[[-1.14,-1.05],[-.36,-1.24],[.73,-1.15],[1.20,-.81],[.94,-.27],
        [.63,.18],[.28,.78],[.10,1.04],[-.17,1.03],[-.46,.57],[-.92,-.29]];
      const crown=[.02,H+.33,-.36];
      const edge=(i,k,h)=>{
        const [x,z]=outline[i];
        return [x*k,H+h+.02*Math.sin(i*3.7),z*k];
      };
      for(let i=0;i<outline.length;i++){
        const j=(i+1)%outline.length;
        const a=edge(i,.90,.239),b=edge(j,.90,.239);
        face(edge(i,1.04,-.025),edge(j,1.04,-.025),b,a,color('#857e77'));
        face(a,b,crown,a,color('#918982').multiplyScalar(.95+.065*Math.cos(i*2.3)));
      }
      for(const sign of [-1,1]){
        const arc=(i,j)=>{
          const t=.024+i*.112,r=.68+.148*Math.cos(j*Math.PI/7);
          return [sign*r*Math.sin(t),H-.004+.192*Math.sin(j*Math.PI/7),.69+r*Math.cos(t)];
        };
        for(let i=0;i<14;i++)for(let j=0;j<7;j++)
          face(arc(i,j),arc(i+1,j),arc(i+1,j+1),arc(i,j+1),color('#b7b1a2'));
        for(const i of [0,14])for(let j=1;j<7;j++)face(arc(i,0),arc(i,j),arc(i,j+1),arc(i,0),stone);
      }
      const tip=[.02,H+.139,1.194];
      const beak=t=>[.19*Math.sin(t),H+.34-.047*Math.cos(t),.69+.24*Math.cos(t)];
      for(let k=0;k<24;k++){
        const a=beak(k*Math.PI/12),b=beak((k+1)*Math.PI/12),top=[0,H+.41,.68];
        face(a,b,tip,a,color('#655c51'));
        const rim=t=>[.223*Math.sin(t),H+.281-.04*Math.cos(t),.69+.27*Math.cos(t)];
        face(rim(k*Math.PI/12),rim((k+1)*Math.PI/12),b,a,color('#534d45'));
        face(b,a,top,b,color('#a39886'));
        const hole=t=>[.018+.049*Math.cos(t),H+.009,1.165+.063*Math.sin(t)];
        const c=[.018,H+.009,1.165];
        face(c,hole(k*Math.PI/12),hole((k+1)*Math.PI/12),c,color('#312b27'));
      }
      function rod(a,b,r,tint){
        const u=new T.Vector3(...a),v=new T.Vector3(...b),dir=v.clone().sub(u).normalize();
        const axis=new T.Vector3(0,Math.abs(dir.y)<.95?1:0,Math.abs(dir.y)<.95?0:1);
        const normal=dir.clone().cross(axis).normalize(),other=dir.clone().cross(normal);
        const at=(p,i)=>p.clone().addScaledVector(normal,r*Math.cos(i*Math.PI/4)).addScaledVector(other,r*Math.sin(i*Math.PI/4)).toArray();
        for(let i=0;i<8;i++){
          face(at(u,i),at(u,i+1),at(v,i+1),at(v,i),tint);
          const center=v.toArray();
          face(center,at(v,i),at(v,i+1),center,tint);
        }
      }
      const posts=rect(.04,.08,2.76,3.47);
      for(let i=0;i<4;i++){
        const [x,z]=posts[i],[a,b]=posts[(i+1)%4];
        rod([x,H,z],[x,H+.36,z],.025,color('#514135'));
        const at=t=>[x+(a-x)*t,H+.32-.04*Math.sin(t*Math.PI),z+(b-z)*t];
        for(let j=0;j<5;j++)rod(at(j/5),at((j+1)/5),.008,color('#d3be91'));
      }
    }
    const platform=(x,z)=>x>=2.45&&x<=4.19&&z<-.96&&z>=-6.46;
    const link=(n,x,z)=>({id:id+'-steps-'+n,kind:'stairs',connectionId:id+'-descent',name:n?name:crypt,x,z,to:[n?'G':'B1']});
    const plans=maps.map((parts,n)=>({
      id:n?'B1':'G',building:id,revision:1,floorLabel:n?'B1':'G',y:n?-H:0,estimated:true,trainingEligible:false,
      rooms:n?[{id:id+'-passage',name:crypt,kind:'hall',x:-3.82,z:-6.72,w:6.18,d:3.67}]:
        [{id:id+'-court',name,kind:'hall',x:-5.75,z:-2.35,w:9.95,d:7.65}],
      doors:n?[]:openings,links:[],furniture:[],windows:[],glazingLines:[],
      footprints:parts.filter(p=>p[1]<1.8).map(([x,,z,w,,d])=>({kind:'partition',points:rect(x,z,w,d)})),
      features:n?[link(n,-3.03,-3.05),{id:id+'-niche',kind:'landmark',name:'Hornacina',x:2.34,z:-5.37}]:
        [link(n,-3.03,.25),{id:doors[0].id,name:'Acceso',kind:'exit',x:0,z:5.3,publicEntry:true,outdoors:true,to:[]},
          {id:id+'-stone',kind:'landmark',name:'Piedra del Cóndor',x:.02,z:.64}]}));
    let floor;
    function level(x,z){
      if(flight(x,z))return z< -1.4?1:0;
      if(platform(x,z)||court(x,z))return 0;
      if(chamber(x,z))return 1;
    }
    const art={...handmade,id,plans,door:doors[0],entryId:doors[0].id,approach:1.4,
      wall(){},splitContact:()=>true,
      roof(h){h.faces.length=0;return {clipped:true,height:()=>h.base-12}},
      blockedAt(u,v){
        const [x,z]=local(u,v),n=level(x,z);
        return n!=null&&maps[n].some(([a,y,b,w,t,d])=>y<1.8&&y+t>0&&Math.abs(x-a)<=w/2&&Math.abs(z-b)<=d/2);
      },
      walkAt(u,v){
        if(floor==null)return;
        const [x,z]=local(u,v);
        for(const [a,b,w,d,y] of steps)if(Math.abs(x-a)<=w/2+1e-6&&Math.abs(z-b)<=d/2+1e-6)return floor+y;
        if(platform(x,z))return floor+H+2.17;
        if(chamber(x,z))return floor;
        if(court(x,z))return floor+H;
      },
      mapAt(u,v,y){
        const [x,z]=local(u,v),n=level(x,z);
        if(floor==null||n==null||y< -2.7||y>5.6)return;
        return {id:plans[n].id,name,room:n?crypt:name,x,z,plans,planAngle:angle,obstacles:maps[n],outline:true};
      },
      interior(h,{ground,offset,solid,store}){
        floor=ground(X,Z)+.047;
        for(const d of doors)h.doors.push({...d,y:floor+H});
        if(!offset||!store)return;
        for(const [x,z,w,d,low,top] of contacts){
          const [u,v]=world(x,z),base=floor+offset.y;
          store.add(solid(offset.x+u,offset.z+v,w/2,d/2,-angle,base+low,base+top,'smooth',{noGrip:true}));
        }
      },
      drawElevation(h,{i,parent,T}){
        if(i===0)draw(id,angle,0,0,T,parent,X,Z,floor??h.base,blocks,null,detail);
        return true;
      }};
    Object.assign(b,handmade,{campusArt:art,name,anchor:doors[0],height:7.4,radius:15.2,levels:1,
      pitched:false,unknown:false,shape:'flat',roofHeight:0,fittings:null,outlets:[],doors:[]});
    return;
  }
}
