// Parque Berrío, Medellín. OSM way 129724091, starting at the west
// end of the park frontage. Retain the street engine's doors and glass.
import * as T from 'three';
import {preserved} from '../handmade.js';

const id='overture-7dc42db9-1924-4827-a2a3-49920b951092';
const corners=[
  [6.2493762,-75.5685878],[6.2491788,-75.5681066],
  [6.2487277,-75.5682939],[6.2489252,-75.5687751]
];
const podium=15.6, crown=69;

export function apply(data,frame,key,i,j){
  if(i!==4752||j!==7907)return;
  const ring=corners.map(([lat,lon])=>frame.position(lat,lon));
  const [[ax,az],[bx,bz],,[dx,dz]]=ring;
  const width=Math.hypot(bx-ax,bz-az),depth=Math.hypot(dx-ax,dz-az);
  if(!(width>54&&width<61&&depth>51&&depth<59))return;
  const point=(u,v)=>[ax+u*(bx-ax)+v*(dx-ax),az+u*(bz-az)+v*(dz-az)];
  const [x,z]=point(.5,.5);
  const inside=([px,pz])=>{
    const u=((px-ax)*(bx-ax)+(pz-az)*(bz-az))/width;
    const v=((px-ax)*(dx-ax)+(pz-az)*(dz-az))/depth;
    return u>-.4&&u<width+.4&&v>-.4&&v<depth+.4;
  };
  for(const c of data.cells.values()){
    if(c.houses.some(h=>h.id===id||inside([h.x,h.z])||h.rim?.[0]?.some(inside))||
       c.sites.some(s=>s.id===id+'-trim'))return;
  }
  if(data.authoredSpans?.some(s=>s.matchesSpan?.({x,z,rim:[ring],id})))return;
  // The base layer omits this parcel. Install its mapped ring before
  // supplemental outlines arrive. Keep normal mapped-entry selection.
  const common={protected:true,detailTier:1,design:'glass',shape:'flat',
    pitched:false,tile:'#888785',colour:'#cdc6b9'};
  const base={...common,id,x,z,rim:[ring],size:width*depth,height:podium,
    lift:0,levels:4,kind:'bank',name:'Banco de la República',mappedEntry:point(.5,0)};
  // Rear slab and park-facing canopy proportions from the aerial and
  // plaza views. The upper shell shares the podium's terrain datum.
  const [tx,tz]=point(.5,.725);
  const tower={...common,id:id+'-tower',x:tx,z:tz,anchor:base,lift:podium,
    height:crown,levels:15,size:width*depth*.9*.39,colour:'#53575b',
    rim:[[point(.05,.53),point(.95,.53),point(.95,.92),point(.05,.92)]]};
  const k=Math.floor(x/128)+','+Math.floor(z/128);
  const cell=data.cells.get(k)??{houses:[],roads:[],rails:[],trees:[],sites:[]};
  cell.houses.push(base,tower);
  cell.sites.push({kind:'monument',id:id+'-trim',x,z,detailTier:1,
    draw(site,ground,{parent}){
      if(!preserved(base))return;
      const pieces=[];
      const beam=(u,y,v,w,h,d,color)=>pieces.push([u,y,v,w,h,d,color]);
      const stone='#d1cabb',shadow='#434748',metal='#777775';
      // Keep the public walk clear below the projecting soffit.
      beam(0,4.12,-1.45,width+.42,.42,3.05,stone);
      beam(0,4.4,-2.91,width+.42,.14,.12,shadow);
      beam(0,podium-.15,-.94,width+1.4,.36,2.1,stone);
      beam(0,podium+.08,-1.94,width+1.4,.1,.14,metal);
      for(const side of [-1,1]){
        beam(side*(width/2-.42),9.86,-.21,.84,11.04,.5,stone);
        beam(side*(width*.45-.53),(podium+crown)/2,depth*.53-.16,
          1.06,crown-podium,.39,stone);
      }
      beam(0,crown-.42,depth*.53-.15,width*.9,.84,.42,stone);
      for(let n=1;n<30;n++)beam(width*(n/30-.5),8.27,-.31,.065,7.86,.57,metal);
      const geometry=new T.BoxGeometry(),material=new T.MeshStandardMaterial({roughness:.79});
      const mesh=new T.InstancedMesh(geometry,material,pieces.length);
      const matrix=new T.Matrix4();
      pieces.forEach(([u,y,v,w,h,d,color],index)=>{
        mesh.setMatrixAt(index,matrix.makeScale(w,h,d).setPosition(u,y,v));
        mesh.setColorAt(index,new T.Color(color));
      });
      mesh.position.set((ax+bx)/2,ground(x,z),(az+bz)/2);
      mesh.rotation.y=-Math.atan2(bz-az,bx-ax);
      mesh.receiveShadow=true;
      geometry.addEventListener('dispose',()=>{mesh.dispose();material.dispose()});
      parent.add(mesh);
    }});
  data.cells.set(k,cell);
}
