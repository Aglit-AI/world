// Casa del Sacerdote, south of Plaza Sagrada. OpenStreetMap contributors,
// way 844865408. Both openings face the court. Wall heights, coursing,
// side niche count and exact widths are estimates.
import {draw} from '../machuPicchuAshlar.js';
import {handmade,preserved} from '../handmade.js';

const id='w844865408',name='Casa del Sacerdote';
const bearing=Math.PI-.662,C=Math.cos(bearing),S=Math.sin(bearing);
const entries=[[-2.19,4.39,1.46],[2.19,4.39,1.46]];
const rect=(x,z,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2]);

export function apply(data,frame,key,i,j){
  if(i!==4890||j!==8796)return;
  const [X,Z]=frame.position(-13.16375442,-72.54523728);
  const local=(u,v)=>[(u-X)*C+(v-Z)*S,(v-Z)*C-(u-X)*S];
  const world=(x,z)=>[X+x*C-z*S,Z+x*S+z*C];
  const corners=rect(0,0,11.1,9.52);
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(Math.hypot(b.x-X,b.z-Z)>1.4||b.rim?.length!==1||b.rim[0].length!==4||
       preserved(b)||b.model||b.profile||b.part||b.campusArt||b.lift)continue;
    const rim=b.rim[0].map(p=>local(...p));
    if(!corners.every(([x,z])=>rim.some(([a,c])=>Math.hypot(a-x,c-z)<.75)))continue;
    const doors=entries.map(([x,z,width],n)=>{
      const [u,v]=world(x,z);
      return {id:id+'-north-'+n,x:u,z:v,length:width,width,normal:-bearing,thresholdDepth:.1,primary:n===0};
    });
    // Rough fieldstone with staggered joints. Collision follows the six
    // continuous runs, not every individual stone in a course.
    const hit=[],blocks=[],footprints=[],niches=[];
    let seed=844865408;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    function wall(side,at,lo,hi,sign,centres,levels){
      const length=hi-lo,mid=(hi+lo)/2;
      const [x,z,w,d]=side?[at,mid,.74,length]:[mid,at,length,.74];
      hit.push([x,-.24,z,w,levels*.217+.24,d]);
      footprints.push({kind:'partition',points:rect(x,z,w,d)});
      for(const c of centres){
        const inner=at-sign*.37;
        niches.push({id:id+'-n'+niches.length,name:'Hornacina '+(niches.length+1),
          kind:'landmark',x:side?inner:c,z:side?c:inner});
      }
      for(let k=-1;k<levels;k++){
        const bottom=k<0?-.24:k*.217,top=(k+1)*.217;
        function course(start,end,offset=0,depth=.74,shade=1){
          let l=start;
          while(l<end-.01){
            const r=end-l<.78?end:l+.3+rand()*.31;
            const wear=k===levels-1?rand()*.067:0;
            blocks.push({l,r,left:l+.025*(rand()-.5),right:r+.025*(rand()-.5),
              bottom,top:top-wear,z:at+offset+.031*(rand()-.5),d:depth+.041*rand(),
              alongSide:side,fieldstone:true,shade:shade*(.93+.13*rand())});
            l=r;
          }
        }
        // Blind recesses below a single lintel apiece.
        let start=lo;
        if(k>=7&&k<=11)for(const c of centres){
          if(k===11){
            course(start,c-.38);
            course(c-.38,c+.38);
            start=c+.38;
          }else{
            const half=.258-.015*(k-7);
            course(start,c-half);
            course(c-half,c+half,sign*.215,.31,.43);
            start=c+half;
          }
        }
        course(start,hi);
      }
    }
    wall(false,-4.39,-5.55,5.55,-1,[-3.56,-1.78,0,1.78,3.56],16);
    for(const sign of [-1,1])wall(true,sign*5.18,-4.02,4.02,sign,[-2.55,-.85,.85,2.55],15);
    wall(false,4.39,-5.55,-2.92,1,[],14);
    wall(false,4.39,-1.46,1.46,1,[],12);
    wall(false,4.39,2.92,5.55,1,[],14);
    // Stone pegs project into the room above head height.
    for(const x of [-4.45,-2.67,-.89,.89,2.67,4.45]){
      blocks.push({peg:true,l:x,z:-4.04,bottom:2.31,shade:.92});
    }
    const inside=(x,z)=>Math.abs(x)<=5.55&&Math.abs(z)<=4.76;
    const covered=(u,v)=>Math.abs(u-X)<8&&Math.abs(v-Z)<8&&inside(...local(u,v));
    if(data.mask){
      const prior=data.mask.paving;
      data.mask.paving=(u,v,...args)=>covered(u,v)||prior?.(u,v,...args);
    }
    for(const group of data.cells.values()){
      const keep=([x,z,kind])=>kind==='mapped'||!covered(x,z);
      if(group.trees?.some(p=>!keep(p)))group.trees=group.trees.filter(keep);
      (group.artTreeChecks??=[]).push(keep);
    }
    const plan={id:'G',building:id,revision:1,floorLabel:'G',y:0,estimated:true,trainingEligible:false,
      rooms:[{id:id+'-hall',name,kind:'hall',x:-5.55,z:-4.76,w:11.1,d:9.52}],
      doors:entries.map(([x,z,w])=>[x,z,w,0]),links:[],furniture:[],footprints,
      windows:[],glazingLines:[],
      features:[...entries.map(([x,z],n)=>({id:doors[n].id,name:'Plaza Sagrada',kind:'exit',x,z,publicEntry:true,outdoors:true,to:[]})),
        ...niches]};
    const plans=[plan],obstacles=hit.filter(p=>p[1]<1.8);
    let floor;
    const art={...handmade,id,door:doors[0],plans,entryId:doors[0].id,approach:5,
      wall(){},splitContact:()=>true,
      roof(h){
        h.faces.length=0;
        const y=h.base-12;
        return {clipped:true,height:()=>y,contactBounds:{underside:y-.2,top:y}};
      },
      blockedAt(u,v){
        const [x,z]=local(u,v);
        return inside(x,z)&&obstacles.some(([a,,c,w,,d])=>Math.abs(a-x)<=w/2&&Math.abs(c-z)<=d/2);
      },
      walkAt(u,v){if(floor!=null&&inside(...local(u,v)))return floor},
      mapAt(u,v,y){
        const [x,z]=local(u,v);
        if(floor==null||!inside(x,z)||y<-.65||y>3.8)return;
        return {id:'G',name,room:name,x,z,plans,planAngle:bearing,obstacles,outline:true};
      },
      interior(h,{ground,offset,solid,store}){
        floor=ground(X,Z)+.045;
        for(const door of doors)h.doors.push({...door,y:floor});
        if(!offset||!store)return;
        for(const [x,y,z,w,rise,d] of hit){
          const [u,v]=world(x,z),bottom=offset.y+floor+y;
          store.add(solid(offset.x+u,offset.z+v,w/2,d/2,-bearing,bottom,bottom+rise,'smooth',{noGrip:true}));
        }
      },
      drawElevation(h,{i,parent,T}){
        if(i===0)draw(id,bearing,5.54,4.75,T,parent,X,Z,floor??h.base,blocks);
        return true;
      }
    };
    Object.assign(b,handmade,{campusArt:art,name,anchor:doors[0],height:3.48,levels:1,
      pitched:false,unknown:false,shape:'flat',roofHeight:0,fittings:null,outlets:[],doors:[]});
    return;
  }
}

