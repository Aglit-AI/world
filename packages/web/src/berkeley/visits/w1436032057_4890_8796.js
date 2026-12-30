// Cámara de los Ornamentos, behind the Principal Temple.
// OpenStreetMap contributors, way 1436032057. The doorway position,
// niche rhythm, bench segments and wall heights are provisional.
import {draw} from '../machuPicchuAshlar.js';
import {handmade,preserved} from '../handmade.js';

const id='w1436032057',name='Casa de los Ornamentos';
const bearing=Math.PI-.5288,C=Math.cos(bearing),S=Math.sin(bearing);
const entries=[[0,1.64,1.24]];
const rect=(x,z,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2]);

export function apply(data,frame,key,i,j){
  if(i!==4890||j!==8796)return;
  const [X,Z]=frame.position(-13.16353595,-72.54541183);
  const local=(u,v)=>[(u-X)*C+(v-Z)*S,(v-Z)*C-(u-X)*S];
  const world=(x,z)=>[X+x*C-z*S,Z+x*S+z*C];
  const corners=[[5.23,-1.95],[4.47,1.65],[-4.7,2.36],[-4.95,-1.83]];
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(Math.hypot(b.x-X,b.z-Z)>1.4||b.rim?.length!==1||b.rim[0].length!==4||
       preserved(b)||b.model||b.profile||b.part||b.campusArt||b.lift)continue;
    const rim=b.rim[0].map(p=>local(...p));
    if(!corners.every(([x,z])=>rim.some(([a,c])=>Math.hypot(a-x,c-z)<.75)))continue;
    const doors=entries.map(([x,z,width],n)=>{
      const [u,v]=world(x,z);
      return {id:id+'-north-'+n,x:u,z:v,length:width,width,normal:-bearing,thresholdDepth:.1,primary:n===0};
    });
    const hit=[],blocks=[],footprints=[];
    // Each block owns its visual outline and a contact at its own height.
    let alongSide=false;
    function stone(l,r,z,d,bottom,top,left=l,right=r,shade=1){
      blocks.push({l,r,z,d,bottom,top,left,right,shade,alongSide});
      const lo=Math.min(l,left),hi=Math.max(r,right);
      const [u,v,w,depth]=alongSide?[z,(lo+hi)/2,d,hi-lo]:[(lo+hi)/2,z,hi-lo,d];
      hit.push([u,bottom,v,w,top-bottom,depth]);
      if(bottom<.35)footprints.push({kind:top<1?'furniture':'partition',points:rect(u,v,w,depth)});
    }
    function row(xs,z,d,y,h){
      for(let n=1;n<xs.length;n++)stone(xs[n-1],xs[n],z,d,y,h);
    }
    // The long bench faces the single entrance. The recesses are blind,
    // with separate backs set into the wall and continuous cap stones.
    const niches=[];
    function recesses(lo,hi,at,sign,centres){
      const inner=at-sign*.155;
      const bounds=[lo,...centres.slice(1).map((x,i)=>(x+centres[i])/2),hi];
      row(bounds,at+sign*.205,.31,1.31,2.03);
      let l=lo,u=lo;
      for(const c of centres){
        stone(l,c-.25,inner,.41,1.31,2.03,u,c-.19);
        const open=at-sign*.36;
        niches.push({id:id+'-niche-'+niches.length,kind:'landmark',
          name:'Hornacina '+(niches.length+1),x:alongSide?open:c,z:alongSide?c:open});
        l=c+.25;u=c+.19;
      }
      stone(l,hi,inner,.41,1.31,2.03,u,hi);
    }
    const rear=-1.64;
    row([-4.84,-3.36,-1.42,.15,1.92,3.17,4.84],rear,.72,-.28,.62);
    row([-4.84,-3.23,-2.2,-.39,1.45,2.86,4.84],rear,.72,.62,1.31);
    recesses(-4.84,4.84,rear,-1,[-3.36,-2.24,-1.12,0,1.12,2.24,3.36]);
    row([-4.84,-3.96,-2.82,-1.65,-.55,.54,1.68,2.77,3.9,4.84],rear,.72,2.03,2.31);
    row([-4.84,-3.19,-1.09,.17,1.6,3.26,4.84],rear,.68,2.31,2.53);
    row([-4.12,-2.7,-.08,2.38,4.12],-.94,.68,-.11,.52);
    alongSide=true;
    for(const sign of [-1,1]){
      const x=sign*4.48;
      row([-1.28,-.35,1.28],x,.72,-.3,.46);
      row([-1.28,.19,1.28],x,.72,.46,.88);
      row([-1.28,-.17,1.28],x,.72,.88,1.31);
      recesses(-1.28,1.28,x,sign,[-.56,.56]);
      row([-1.28,0,1.28],x,.72,2.03,2.31);
      row([-1.28,.26,1.28],x,.68,2.31,2.53);
    }
    alongSide=false;
    const front=1.64;
    for(const sign of [-1,1]){
      function section(a,b,y,h){
        const cuts=[a,(a+b)/2,b].map(x=>sign*x).sort((x,y)=>x-y);
        row(cuts,front,.72,y,h);
      }
      section(2.47,4.84,-.28,1.1);
      section(2.24,4.84,1.1,1.31);
      // Interlocking shoulders at each jamb narrow towards the open top.
      function jamb(a,b,c,d,y,h){
        if(sign<0)stone(-b,-a,front,.77,y,h,-d,-c);
        else stone(a,b,front,.77,y,h,c,d);
      }
      jamb(.73,2.47,.65,2.47,-.28,1.1);
      jamb(.65,2.24,.64,2.24,1.1,1.31);
      jamb(.64,1.31,.58,1.31,1.31,2.03);
      recesses(sign<0?-4.84:1.31,sign<0?-1.31:4.84,front,1,[-1.06,0,1.06].map(x=>sign*2.78+x));
      section(.58,4.84,2.03,2.31);
      section(.56,4.84,2.31,2.53);
    }
    const plan={id:'G',building:id,revision:1,floorLabel:'G',y:0,estimated:true,trainingEligible:false,
      rooms:[{id:id+'-hall',name,kind:'hall',x:-4.84,z:-2,w:9.68,d:4}],
      doors:entries.map(([x,z,w])=>[x,z,w,0]),links:[],furniture:[],footprints,
      windows:[],glazingLines:[],
      features:[...entries.map(([x,z],n)=>({id:doors[n].id,name:'Sendero del Intihuatana',kind:'exit',x,z,publicEntry:true,outdoors:true,to:[]})),
        ...niches,{id:id+'-bench',name:'Banco de piedra',x:0,z:-.94,kind:'landmark'}]};
    const plans=[plan],obstacles=hit.filter(p=>p[1]<1.8);
    let floor;
    const inside=(x,z)=>Math.abs(x)<=4.84&&Math.abs(z)<=2.03;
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
        if(i===0)draw(id,bearing,4.83,1.99,T,parent,X,Z,floor??h.base,blocks);
        return true;
      }
    };
    Object.assign(b,handmade,{campusArt:art,name,anchor:doors[0],height:2.53,levels:1,
      pitched:false,unknown:false,shape:'flat',roofHeight:0,fittings:null,outlets:[],doors:[]});
    return;
  }
}

