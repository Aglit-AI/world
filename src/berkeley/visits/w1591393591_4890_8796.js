// Casa del Guardián, OSM way 1591393591. The long ridge runs SSE.
// Wall thickness, vent sizes and the reconstructed roof frame are estimates.
import {draw} from '../machuPicchuAshlar.js';
import {handmade,preserved} from '../handmade.js';
import {machuPicchu} from '../machuPicchu.js';

const id='w1591393591',name='Casa del Guardián';
const bearing=1.104,C=Math.cos(bearing),S=Math.sin(bearing);
const rect=(x,z,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2]);
const roofline=z=>5.55-1.29*Math.abs(z);

export function apply(data,frame,key,i,j){
  if(i!==4890||j!==8796)return;
  const [ox,oz]=frame.position(...machuPicchu.loc),X=ox+34.43,Z=oz-42.58;
  const local=(u,v)=>[(u-X)*C+(v-Z)*S,(v-Z)*C-(u-X)*S];
  const world=(x,z)=>[X+x*C-z*S,Z+x*S+z*C];
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(Math.hypot(b.x-X,b.z-Z)>1.2||b.rim?.length!==1||b.rim[0].length!==4||
       preserved(b)||b.model||b.profile||b.part||b.campusArt||b.lift)continue;
    const rim=b.rim[0].map(p=>local(...p));
    if(!rect(0,0,8,4.46).every(([x,z])=>rim.some(([a,c])=>Math.hypot(a-x,c-z)<1)))continue;
    // The point label and the room title are displayed on opposite sides
    // of the threshold. Keep the spelling consistent at this house only.
    for(const row of data.names||[]){
      if(row[0]==='Casa del Guardian'&&Math.hypot(row[1]-X,row[2]-Z)<12)row[0]=name;
    }
    const [u,v]=world(0,1.93);
    const door={id:id+'-entry',x:u,z:v,width:3.06,length:3.06,normal:-bearing,thresholdDepth:.1,primary:true};
    const blocks=[],hit=[],footprints=[],glazingLines=[];
    let seed=1591393591;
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
          top:(k+1)*.24,shade:.82+.37*random(),fieldstone:false,alongSide});
        l=end;
      }
    }
    // Three actual openings looking down the terraces. The entrance
    // opposite spans the central bay and has no reconstructed door leaf.
    wall(0,-1.93,6.8,.6,.96);
    const lights=[-2.17,0,2.17];
    for(const c of lights)glazingLines.push([c-.47,-1.93,c+.47,-1.93]);
    for(const [l,r] of [[-3.4,-2.64],[-1.7,-.47],[.47,1.7],[2.64,3.4]]){
      hit.push([(l+r)/2,.96,-1.93,r-l,1.68,.6]);
    }
    for(const sign of [-1,1])wall(sign*2.465,1.93,1.87,.6,2.64);
    for(let k=0;k<11;k++){
      course(-3.4,-1.53,1.93,k);
      course(1.53,3.4,1.93,k);
      if(k<4)course(-3.4,3.4,-1.93,k);
      else{
        let start=-3.4;
        for(const c of lights){
          const w=.47-.009*(k-4);
          course(start,c-w,-1.93,k);start=c+w;
        }
        course(start,3.4,-1.93,k);
      }
    }
    for(const sign of [-1,1]){
      wall(sign*3.7,0,.6,4.46,2.64);
      const [lo,hi,half]=sign>0?[2,7,.28]:[13,15,.16];
      glazingLines.push([sign*3.7,-half,sign*3.7,half]);
      for(let k=0;k<22;k++){
        const edge=Math.min(2.23,(5.35-k*.24)/1.29);
        if(k>=lo&&k<hi){
          course(-edge,-half,sign*3.7,k,true);
          course(half,edge,sign*3.7,k,true);
        }else course(-edge,edge,sign*3.7,k,true,k>10?.042:0);
      }
      for(let j=-2;j<=2;j++)hit.push([sign*3.7,2.64,j*.8,.6,2.68-1.02*Math.abs(j),.8]);
    }
    const inside=(x,z)=>Math.abs(x)<=4&&Math.abs(z)<=2.23;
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
    const plans=[{id:'G',floorLabel:'G',building:id,revision:1,y:0,estimated:true,trainingEligible:false,
      rooms:[{id:id+'-hall',name,kind:'hall',x:-4,z:-2.23,w:8,d:4.46}],
      doors:[[0,1.93,3.06,0]],windows:[],glazingLines,footprints,links:[],furniture:[],
      features:[{id:door.id,name:'Terraza',kind:'exit',x:0,z:1.93,publicEntry:true,outdoors:true,to:[]},
        ...lights.map((x,i)=>({id:id+'-view-'+i,name:'Ventana',kind:'landmark',x,z:-1.93}))]}];
    const obstacles=hit.filter(p=>p[1]<1.8);
    let floor;
    const art={...handmade,id,plans,door,entryId:door.id,approach:2,
      wall(){},splitContact:()=>true,
      roof(h){
        h.faces.length=0;
        const y=floor??h.base;
        return {clipped:true,height:(u,v)=>y+roofline(local(u,v)[1]),
          contactBounds:{underside:y+2.36,top:y+5.55}};
      },
      blockedAt(u,v){
        const [x,z]=local(u,v);
        return inside(x,z)&&obstacles.some(([a,,c,w,,d])=>Math.abs(a-x)<=w/2&&Math.abs(c-z)<=d/2);
      },
      walkAt(u,v){if(floor!=null&&inside(...local(u,v)))return floor},
      mapAt(u,v,y){
        const [x,z]=local(u,v);
        if(floor==null||!inside(x,z)||y<-.6||y>5.55)return;
        return {id:'G',name,room:name,x,z,plans,planAngle:bearing,obstacles,outline:true};
      },
      interior(h,{ground,offset,solid,store}){
        floor=ground(X,Z)+.035;
        h.doors.push({...door,y:floor});
        if(!offset||!store)return;
        // Enclose the exposed foundation beneath the floor. The
        // sloping apron meets the free stair on its uphill side.
        store.add(solid(offset.x+X,offset.z+Z,4,2.23,-bearing,
          offset.y+floor-4.55,offset.y+floor-.04,'smooth',{noGrip:true}));
        const [ax,az]=world(-4.03,3.08),[bx,bz]=world(1.9,7.02);
        store.add(solid(offset.x+(ax+bx)/2,offset.z+(az+bz)/2,
          Math.hypot(ax-bx,az-bz)/2,.055,-Math.atan2(bz-az,bx-ax),
          offset.y+floor-4,offset.y+floor-.61,'smooth',{noGrip:true}));
        for(const [x,y,z,w,rise,d] of hit){
          const [u,v]=world(x,z),bottom=offset.y+floor+y;
          store.add(solid(offset.x+u,offset.z+v,w/2,d/2,-bearing,bottom,bottom+rise,'smooth',{noGrip:true}));
        }
      },
      drawElevation(h,{i,parent,T}){
        if(i===0)draw(id,bearing,4,2.23,T,parent,X,Z,floor??h.base,blocks,null,thatch);
        return true;
      }};
    Object.assign(b,handmade,{campusArt:art,name,anchor:door,height:5.55,levels:1,
      pitched:false,unknown:false,shape:'flat',roofHeight:0,fittings:null,outlets:[],doors:[]});
    return;
  }
}

// Continuous underside, round poles and overlapping bundles of ichu.
// Run fibres down both pitches, with uneven tails beyond the eaves.
function thatch(T,face){
  let seed=1591393591;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const wood=new T.Color('#61422b'),dry=new T.Color('#927149'),dark=new T.Color('#533e2a');
  function pole(a,b,r){
    const dir=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
    const p=new T.Vector3(0,1,0).cross(dir).normalize(),q=p.clone().cross(dir);
    const at=(v,j)=>v.map((x,i)=>x+r*(p.getComponent(i)*Math.cos(j*Math.PI/4)+q.getComponent(i)*Math.sin(j*Math.PI/4)));
    for(let j=0;j<8;j++){
      face(at(a,j),at(a,j+1),at(b,j+1),at(b,j),wood);
      face(b,at(b,j),at(b,j+1),b,dry);
      face(a,at(a,j+1),at(a,j),a,dry);
    }
  }
  pole([-4.38,5.2,0],[4.38,5.2,0],.105);
  for(const sign of [-1,1]){
    const at=(x,z,h=0)=>[x,roofline(z)+h,z*sign];
    // Fold the overlapping ridge bundles over the last row of poles.
    for(let j=0;j<97;j++){
      const x=-4.35+j*.089,h=.042+.045*rand(),end=.13+rand()*.13;
      face(at(x,0,h),at(x+.11,0,h),at(x+.108,end,.033),at(x,end,.058),dry.clone().multiplyScalar(.7+.55*rand()));
    }
    const sheet=(x,y,h,tone)=>face(at(x,0,h),at(y,0,h),at(y,2.54,h),at(x,2.54,h),tone);
    sheet(-4.31,4.31,-.21,dark);sheet(-4.31,4.31,-.04,dry);
    for(const x of [-4.31,4.31])face(at(x,0),at(x,2.54),at(x,2.54,-.22),at(x,0,-.22),dry);
    face(at(-4.31,2.54),at(4.31,2.54),at(4.31,2.54,-.22),at(-4.31,2.54,-.22),dark);
    for(const z of [.58,1.34,2.04])pole(at(-4.19,z,-.29),at(4.19,z,-.29),.069);
    for(let i=-6;i<=6;i++)pole(at(i*.69,0,-.23),at(i*.69,2.51,-.23),.052);
    for(let j=0;j<238;j++){
      const x=-4.31+j*.03625;
      const shade=dry.clone().multiplyScalar(.61+rand()*.65);
      const drift=(rand()-.5)*.063;
      for(let k=0;k<5;k++){
        const z=k*.49,t=z+.57+.086*rand(),u=x+drift*z/2;
        const lift=.025*rand();
        face(at(u,z,-.023),at(u+.054,z,-.023),at(u+.044+drift*.25,t,lift),at(u+drift*.25,t,lift+.02),shade);
      }
    }
  }
}
