// Sector IV. The two open-sided wayranas share construction and
// face one another. Stone dimensions and thatch pitch are estimates.
import {draw} from './machuPicchuAshlar.js';
import {handmade,preserved} from './handmade.js';
import {machuPicchu} from './machuPicchu.js';

const rect=(x,z,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2]);
const roofline=z=>5.72-1.12*Math.abs(z);
export function wayrana(id,name,east,south,bearing,length){
  const C=Math.cos(bearing),S=Math.sin(bearing),w=length/2,d=2.695;
  const span=length-1.26;

  return function apply(data,frame,key,i,j){
    if(i!==4890||j!==8796)return;
    const [ox,oz]=frame.position(...machuPicchu.loc),X=ox+east,Z=oz+south;
    const local=(u,v)=>[(u-X)*C+(v-Z)*S,(v-Z)*C-(u-X)*S];
    const world=(x,z)=>[X+x*C-z*S,Z+x*S+z*C];
    for(const cell of data.cells.values())for(const b of cell.houses){
      if(Math.hypot(b.x-X,b.z-Z)>1.2||b.rim?.length!==1||b.rim[0].length!==4||
         preserved(b)||b.model||b.profile||b.part||b.campusArt||b.lift)continue;
      const rim=b.rim[0].map(p=>local(...p));
      if(!rect(0,0,length,2*d).every(([x,z])=>rim.some(([a,c])=>Math.hypot(a-x,c-z)<1)))continue;
      const [u,v]=world(0,d-.30);
      const door={id:id+'-entry',x:u,z:v,width:span,length:span,normal:-bearing,thresholdDepth:.1,primary:true};
      const blocks=[],hit=[],footprints=[],glazingLines=[];
      let seed=Number(id.slice(1));
      const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      function wall(x,z,w,d,h){
        hit.push([x,-.08,z,w,h+.08,d]);
        footprints.push({kind:'partition',points:rect(x,z,w,d)});
      }
      function course(l,r,z,k,alongSide=false,taper=0){
        while(l<r-.008){
          const end=r-l<.8?r:l+.285+.4*random();
          const cut=Math.min(taper,(end-l)*.38);
          const skew=taper?0:(random()-.5)*.056;
          const split=end-l>.54&&random()<.28;
          const bottom=k?k*.24:-.085;
          if(split)blocks.push({l,r:end,left:l,right:end,z,d:.64,bottom,
            top:bottom+.106,shade:.85+.19*random(),fieldstone:true,alongSide});
          blocks.push({l,r:end,left:l+cut+skew,right:end-cut+skew,z,d:.6+.072*random(),bottom:split?bottom+.106:bottom,
            top:(k+1)*.24,shade:.82+.37*random(),fieldstone:true,alongSide});
          l=end;
        }
      }
      wall(0,-d+.31,span,.62,2.64);
      // Blind trapezoidal bays, with a deep backing and a single
      // spanning lintel. Number and spacing inferred from the wall runs.
      const count=length>10?5:4;
      const bays=Array.from({length:count},(_,k)=>span*((k+.5)/count-.5));
      for(let k=0;k<11;k++){
        let next=-span/2;
        if(k>=3&&k<=9)for(const center of bays){
          const half=k===9?.57:.402-.016*(k-3);
          const l=center-half,r=center+half;
          course(next,l,-d+.31,k);
          const lintel=k===9;
          blocks.push({l,r,left:l+.008,right:r-.008,z:-d+(lintel?.31:.101),
            d:lintel?.63:.2,bottom:k*.24,top:(k+1)*.24,shade:lintel?1.1:.53,fieldstone:true});
          next=r;
        }
        course(next,span/2,-d+.31,k);
      }
      for(const side of [-1,1]){
        const x=side*(w-.315);
        wall(x,0,.63,2*d,2.64);
        for(let k=0;k<21;k++){
          const edge=Math.min(d,(5.54-k*.24)/1.12);
          course(-edge,edge,x,k,true,k>10?.036:0);
        }
        for(let j=-3;j<=3;j++)hit.push([x,2.64,j*.74,.63,2.4-.69*Math.abs(j),.74]);
      }
      const inside=(x,z)=>Math.abs(x)<=w&&Math.abs(z)<=d;
      const covered=(u,v)=>Math.abs(u-X)<7&&Math.abs(v-Z)<7&&inside(...local(u,v));
      if(data.mask){
        const prior=data.mask.paving;
        data.mask.paving=(u,v,...args)=>covered(u,v)||prior?.(u,v,...args);
      }
      for(const group of data.cells.values()){
        const keep=([x,z,kind])=>kind==='mapped'||!covered(x,z);
        if(group.trees?.some(p=>!keep(p)))group.trees=group.trees.filter(keep);
        (group.artTreeChecks??=[]).push(keep);
      }
      const plans=[{id:'G',floorLabel:'G',building:id,revision:2,y:0,estimated:true,trainingEligible:false,
        rooms:[{id:id+'-hall',name,kind:'hall',x:-w,z:-d,w:length,d:2*d}],
        doors:[[0,d-.30,span,0]],windows:[],glazingLines,footprints,links:[],furniture:[],
        features:[...bays.map((x,k)=>({id:id+'-bay-'+k,name:'Hornacina',kind:'landmark',x,z:-d+.62})),
          {id:door.id,name:'Plazoleta de la Roca Sagrada',kind:'exit',x:0,z:d-.30,publicEntry:true,outdoors:true,to:[]}]}];
      const obstacles=hit.filter(p=>p[1]<1.8);
      let floor;
      const art={...handmade,id,plans,door,entryId:door.id,approach:2,
        wall(){},splitContact:()=>true,
        roof(h){
          h.faces.length=0;
          const y=floor??h.base;
          return {clipped:true,height:(u,v)=>y+roofline(local(u,v)[1]),
            contactBounds:{underside:y+2.36,top:y+5.72}};
        },
        blockedAt(u,v){
          const [x,z]=local(u,v);
          return inside(x,z)&&obstacles.some(([a,,c,w,,d])=>Math.abs(a-x)<=w/2&&Math.abs(c-z)<=d/2);
        },
        walkAt(u,v){if(floor!=null&&inside(...local(u,v)))return floor},
        mapAt(u,v,y){
          const [x,z]=local(u,v);
          if(floor==null||!inside(x,z)||y<-.6||y>5.72)return;
          return {id:'G',name,room:name,x,z,plans,planAngle:bearing,obstacles,outline:true};
        },
        interior(h,{ground,offset,solid,store}){
          floor=ground(X,Z)+.035;
          h.doors.push({...door,y:floor});
          if(!offset||!store)return;
          // The open side meets the level plaza at the same datum.
          store.add(solid(offset.x+X,offset.z+Z,w,d,-bearing,
            offset.y+floor-4.55,offset.y+floor-.04,'smooth',{noGrip:true}));
          for(const [x,y,z,w,rise,d] of hit){
            const [u,v]=world(x,z),bottom=offset.y+floor+y;
            store.add(solid(offset.x+u,offset.z+v,w/2,d/2,-bearing,bottom,bottom+rise,'smooth',{noGrip:true}));
          }
        },
        drawElevation(h,{i,parent,T}){
          if(i===0)draw(id,bearing,w,d,T,parent,X,Z,floor??h.base,blocks,null,(T,face)=>thatch(T,face,w));
          return true;
        }};
      Object.assign(b,handmade,{campusArt:art,name,anchor:door,height:5.72,levels:1,
        pitched:false,unknown:false,shape:'flat',roofHeight:0,fittings:null,outlets:[],doors:[]});
      return;
    }
  };
}

// Slender rafters, continuous underside and overlapping bundles of ichu.
function thatch(T,face,w){
  const edge=w+.32;
  let seed=731;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const wood=new T.Color('#87664a'),dry=new T.Color('#b29a75'),dark=new T.Color('#533e2a');
  function pole(a,b,r,tint=wood){
    const dir=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
    const p=new T.Vector3(0,1,0).cross(dir).normalize(),q=p.clone().cross(dir);
    const at=(v,j)=>v.map((x,i)=>x+r*(p.getComponent(i)*Math.cos(j*Math.PI/4)+q.getComponent(i)*Math.sin(j*Math.PI/4)));
    for(let j=0;j<8;j++){
      face(at(a,j),at(a,j+1),at(b,j+1),at(b,j),tint);
      face(b,at(b,j),at(b,j+1),b,dry);
      face(a,at(a,j+1),at(a,j),a,dry);
    }
  }
  // Split collars, diagonal braces and bindings below the ridge.
  // The gable masonry stops short of the peak around the ridge timber.
  const cord=new T.Color('#b69e76');
  const rows=Math.floor((w-.44)/.79);
  pole([-edge,5.37,0],[edge,5.37,0],.105);
  for(let i=-rows;i<=rows;i++){
    const x=i*(w-.51)/rows;
    pole([x,3.44,-1.66],[x,3.44,1.66],.061);
    if(i===-rows||i===rows)continue;
    for(const sign of [-1,1]){
      pole([x,3.44,0],[x+sign*.48,4.57,sign*.7],.051);
      for(let n=0;n<3;n++){
        const z=sign*(.055+n*.035);
        pole([x-.075,3.52,z],[x+.075,3.52,z],.018,cord);
        pole([x-.075,3.36,z],[x+.075,3.36,z],.018,cord);
        for(const end of [-.075,.075])pole([x+end,3.36,z],[x+end,3.52,z],.018,cord);
      }
    }
  }
  for(const sign of [-1,1]){
    const at=(x,z,h=0)=>[x,roofline(z)+h,z*sign];
    // Fold the overlapping ridge bundles over the last row of poles.
    for(let j=0;j<Math.ceil(2*edge/.089);j++){
      const x=-edge+j*.089,h=.042+.045*rand(),end=.13+rand()*.13;
      face(at(x,0,h),at(x+.11,0,h),at(x+.108,end,.033),at(x,end,.058),dry.clone().multiplyScalar(.7+.55*rand()));
    }
    const sheet=(x,y,h,tone)=>face(at(x,0,h),at(y,0,h),at(y,2.975,h),at(x,2.975,h),tone);
    sheet(-edge,edge,-.21,dark);sheet(-edge,edge,-.04,dry);
    for(const x of [-edge,edge])face(at(x,0),at(x,2.975),at(x,2.975,-.22),at(x,0,-.22),dry);
    face(at(-edge,2.975),at(edge,2.975),at(edge,2.975,-.22),at(-edge,2.975,-.22),dark);
    for(const z of [.7,1.34,2.31])pole(at(-edge,z,-.31),at(edge,z,-.31),.079);
    for(let j=1;j<14;j++){
      const z=j*.192;
      pole(at(-w,z,-.228),at(w,z,-.228),.025);
    }
    for(let i=-rows;i<=rows;i++){
      const x=i*(w-.51)/rows;
      pole(at(x,0,-.33),at(x,2.68,-.33),.057);
    }
    for(let j=0;j<Math.ceil(2*edge/.03625);j++){
      const x=-edge+j*.03625;
      const shade=dry.clone().multiplyScalar(.61+rand()*.65);
      const drift=(rand()-.5)*.063;
      for(let k=0;k<6;k++){
        const z=k*.49,t=z+.57+.086*rand(),u=x+drift*z/2;
        const lift=.025*rand();
        face(at(u,z,-.023),at(u+.054,z,-.023),at(u+.044+drift*.25,t,lift),at(u+drift*.25,t,lift+.02),shade);
      }
    }
  }
}
