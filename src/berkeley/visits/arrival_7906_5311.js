// Chester Beatty, Dubh Linn Gardens. OpenStreetMap / OpenFreeMap 14/7906/5311.
// https://chesterbeatty.ie/assets/uploads/2020/06/CB_Exterior_18_crop-600x600.jpg
// Recess and approach from the mapped outline. Sash spacing and trim sizes inferred.
import {preserved} from '../handmade.js';

const outline='3128,474;3159,552;3155,554;3158,563;3160,568;3165,566;3193,636;3187,638;3192,648;3146,666;3143,659;3136,661;3106,593;3109,591;3103,575;3099,576;3068,497';
const id='chester-beatty-garden';
const iron='#233949';

export function apply(data,frame,key,i,j){
  if(i!==7906||j!==5311)return;
  const {ox,oz,span}=frame;
  const grid=(v,t)=>Math.round(4096*(v/span-t));
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.height!==11||h.lift||h.rim?.length!==1||h.rim[0].length!==17||
       preserved(h)||h.authored||h.edited||h.detailTier<=2||h.coverageTier<=2||
       h.claimed||h.owner||h.model||h.campusArt||h.entry||h.entryId||h.arrivalDoor||
       h.draw||h.profile||h.reviewedShell||h.shape||h.roofHeight||h.roofEvidence||
       h.styleInfo||h.doors?.length||h.part||h.hidden||h.protected)continue;
    if(h.rim[0].map(([x,z])=>[grid(x,i-ox),grid(z,j-oz)]).join(';')!==outline)continue;
    h.campusArt={id,entryId:id+'-entry',edgeHall:true,streetEdges:new Set([0,2,3]),
      interior,wall};
    h.colour??='#937c6d';
    h.protected=h.authored=true;
    h.detailTier=3;
    return;
  }
}

// The district mounts both moving leaves and splits the wall contact at this cut.
function interior(b,{ground,parent,T}){
  const [[x,z],[u,v]]=b.rim[0].slice(2,4);
  const l=Math.hypot(u-x,v-z),nx=(v-z)/l,nz=(x-u)/l;
  const a=(x+u)/2,c=(z+v)/2,y=ground(a,c);
  b.arrivalDoor={id:id+'-entry',primary:true,x:a,z:c,y,length:2.4,
    normal:Math.atan2(nx,nz),doorType:'hinged',glazedEntry:true,
    cut:{x:a,z:c,nx,nz,w:2.4,lo:y,hi:y+2.76}};
  const glass=new T.MeshStandardMaterial({color:0x9dbbc5,transparent:true,
    opacity:.28,roughness:.16,depthWrite:false});
  const unit=new T.BoxGeometry();
  b.gardenPane=(x,y,z,w,h,yaw)=>{
    const pane=new T.Mesh(unit,glass);
    pane.position.set(x,y,z);
    pane.rotation.y=yaw;
    pane.scale.set(w,h,.025);
    parent.add(pane);
  };
  parent.addEventListener('removed',function release(){
    parent.removeEventListener('removed',release);
    unit.dispose();
    glass.dispose();
  });
}

function wall(b,{i,x,z,u,v,l,box,openings}){
  if(!b.gardenPane)return;
  const dx=(u-x)/l,dz=(v-z)/l,nx=dz,nz=-dx,yaw=-Math.atan2(dz,dx);
  const y=b.arrivalDoor.y,top=b.eave-y;
  function bar(at,h,w,t,d,paint,out=.065){
    box(x+dx*at+nx*out,y+h,z+dz*at+nz*out,w,t,d,yaw,paint,'windowFrame');
  }
  function pane(at,lo,w,h,cols,rows,paint){
    const a=x+dx*at,c=z+dz*at;
    openings.push({x:a,z:c,nx,nz,w,lo:y+lo,hi:y+lo+h});
    b.gardenPane(a,y+lo+h/2,c,w,h,yaw);
    for(let k=0;k<=cols;k++)bar(at+w*(k/cols-.5),lo+h/2,k && k<cols ? .037 : .08,h,.09,paint);
    for(let k=0;k<=rows;k++)bar(at,lo+h*k/rows,w,k===rows/2 ? .078 : .045,.1,paint);
  }
  if(i===0){
    const count=Math.round(l/3.05);
    for(let k=0;k<count;k++){
      const at=l*(k+.5)/count;
      for(const lo of [.88,top-2.78]){
        pane(at,lo,1.12,2.08,3,4,'#ddd9cb');
        bar(at,lo-.07,1.4,.14,.29,'#776f63');
        bar(at,lo+2.18,1.38,.17,.17,'#927862');
      }
    }
    bar(l/2,top-.14,l,.22,.42,'#554f49');
    bar(l/2,top+.035,l,.13,.51,'#635f57');
    bar(l-.24,top/2,.115,top,.135,'#4e504f',.14);
    return;
  }
  const low=i===2?2.91:.15;
  pane(l/2,low,l-.14,top-low-.16,i===2?4:2,i===2?5:7,iron);
  bar(l/2,top-.08,l,.16,.25,iron);
  if(i===2){
    for(const s of [-1,1])pane(l/2+s*(l/4+.60),.1,(l-2.4)/2-.12,2.64,1,1,iron);
    bar(l/2,2.89,l,.17,1.22,iron,.54);
    bar(l/2,3.005,l,.055,1.25,'#827d76',.54);
  }
}
