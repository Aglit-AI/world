// Temple of the Three Windows, Sacred Plaza. OpenStreetMap contributors,
// way 844865407. Local +x runs southeast along the window wall, +z toward
// the plaza. Ashlar courses, batter and heights are estimates in metres.
import {draw} from '../machuPicchuAshlar.js';
import {handmade,preserved} from '../handmade.js';

const id='w844865407',name='Templo de las Tres Ventanas';
const bearing=.86589,C=Math.cos(bearing),S=Math.sin(bearing);
const openings=[-1.92,0,1.92];
const entries=[[-3.47,2.52,2.16],[3.59,2.52,1.98]];
const rect=(x,z,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2]);

export function apply(data,frame,key,i,j){
  if(i!==4890||j!==8796)return;
  const [X,Z]=frame.position(-13.16361233,-72.54525427);
  const local=(u,v)=>[(u-X)*C+(v-Z)*S,(v-Z)*C-(u-X)*S];
  const world=(x,z)=>[X+x*C-z*S,Z+x*S+z*C];
  // Attach only to the measured four-corner shell. The neighbouring
  // principal temple and priest's house have independent ownership.
  const corners=rect(0,0,10.86,5.55);
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(Math.hypot(b.x-X,b.z-Z)>1.4||b.rim?.length!==1||b.rim[0].length!==4||
       preserved(b)||b.model||b.profile||b.part||b.campusArt||b.lift)continue;
    const rim=b.rim[0].map(p=>local(...p));
    if(!corners.every(([x,z])=>rim.some(([a,c])=>Math.hypot(a-x,c-z)<.75)))continue;
    const doors=entries.map(([x,z,width],n)=>{
      const [u,v]=world(x,z);
      return {id:id+'-plaza-'+n,x:u,z:v,length:width,width,normal:-bearing,thresholdDepth:.1,primary:n===0};
    });
    const hit=[],blocks=[],footprints=[];
    // Each block owns its visual outline and a contact at its own height.
    function stone(l,r,z,d,bottom,top,left=l,right=r,shade=1){
      blocks.push({l,r,z,d,bottom,top,left,right,shade});
      const lo=Math.min(l,left),hi=Math.max(r,right);
      hit.push([(lo+hi)/2,bottom,z,hi-lo,top-bottom,d]);
      if(bottom<.35)footprints.push({kind:top<1?'furniture':'partition',points:rect((lo+hi)/2,z,hi-lo,d)});
    }
    function row(xs,z,d,y,h){
      for(let n=1;n<xs.length;n++)stone(xs[n-1],xs[n],z,d,y,h);
    }
    const back=-2.3,depth=.92;
    row([-5.42,-3.4,-1.4,.92,3.18,5.42],back,depth,-.38,.56);
    // The two end recesses have intact backs. Only the middle three
    // apertures go through the entire wall. All five narrow upward.
    let start=-5.42,upper=start;
    for(const x of [-3.72,...openings,3.72]){
      const blind=Math.abs(x)>3,half=blind ? .34 : .54;
      stone(start,x-half,back,depth,.56,1.92,upper,x-half+.096);
      if(blind)stone(x-half,x+half,back-.25,.42,.56,1.92,x-half+.096,x+half-.096,.76);
      start=x+half;upper=start-.096;
    }
    stone(start,5.42,back,depth,.56,1.92,upper,5.42);
    row([-5.42,-2.98,-.9,1.08,3,5.42],back,depth,1.92,2.34);
    for(const side of [-1,1]){
      const x=side*4.98;
      for(const [y,h,cuts] of [[-.34,.68,[-1.84,-.42,1.32,2.76]],[.68,1.63,[-1.84,.12,1.18,2.76]],[1.63,2.28,[-1.84,-.85,.72,2.76]]]){
        for(let k=1;k<cuts.length;k++){
          const a=cuts[k-1],b=cuts[k];
          stone(x-.44,x+.44,(a+b)/2,b-a,y,h);
        }
      }
      // Higher broken gable on the northwest return.
      const rows=side<0?5:2;
      for(let n=0;n<rows;n++){
        const half=2.23-n*.41,span=2*half,count=Math.ceil(span/.64);
        for(let k=0;k<count;k++)stone(x-.38,x+.38,.38-half+(k+.5)*span/count,
          span/count,2.28+n*.255,2.535+n*.255,x-.36,x+.36,.88);
      }
    }
    stone(-.69,.08,2.34,.71,-.08,2.07,-.62,.03);
    stone(-1.72,-.69,2.28,.86,-.08,.86,-1.56,-.7);
    stone(-2.36,-1.72,2.23,.85,-.08,.42);
    stone(.08,1.37,2.34,.75,-.08,.44);
    stone(1.37,2.6,2.34,.75,-.08,.49,1.43,2.49);
    stone(-1.34,-.45,1.46,.6,-.09,.36);
    stone(-.45,.36,1.51,.63,-.08,.45);
    const plan={id:'G',building:id,revision:1,floorLabel:'G',y:0,estimated:true,trainingEligible:false,
      rooms:[{id:id+'-hall',name,kind:'hall',x:-5.42,z:-2.76,w:10.84,d:5.52}],
      doors:entries.map(([x,z,w])=>[x,z,w,0]),links:[],furniture:[],footprints,
      windows:[],glazingLines:openings.map(x=>[x-.54,back,x+.54,back]),
      features:[...entries.map(([x,z],n)=>({id:doors[n].id,name:'Plaza Sagrada',kind:'exit',x,z,publicEntry:true,outdoors:true,to:[]})),
        {id:id+'-pillar',name:'Pilar de piedra',x:-.3,z:2.34,kind:'landmark'},
        {id:id+'-steps',name:'Piedra escalonada',x:-1.44,z:2.28,kind:'landmark'}]};
    const plans=[plan],obstacles=hit.filter(p=>p[1]<1.8);
    let floor;
    const inside=(x,z)=>Math.abs(x)<=5.42&&Math.abs(z)<=2.76;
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
        if(i===0)draw(id,bearing,5.4,2.74,T,parent,X,Z,floor??h.base,blocks);
        return true;
      }
    };
    Object.assign(b,handmade,{campusArt:art,name,anchor:doors[0],height:3.56,levels:1,
      pitched:false,unknown:false,shape:'flat',roofHeight:0,fittings:null,outlets:[],doors:[]});
    return;
  }
}
