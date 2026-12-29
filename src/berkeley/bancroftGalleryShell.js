// Doe F2. Koret metres, +X north, -Z west. Estimated from the public plan.
// The lobby owns the shared opening. Freestanding cases remain separate.
// map-ref: cal-bancroft-22-f2
// UC Berkeley Library, Doe Library and Annex F2, doe_2.pdf p.1 (edition
// uncertain, inspected 2026-12-27). East sill and roundel anchor the plan.
// Gallery photos 1redesign-bancgallery-8 and 3redesign-bancgallery-06578
// show timber rails, pale ledges and glazing. North bay and sizes estimated.
// Doe F3 gives no rise from this sill. The stair in wingPlans is estimated.
const display=[11.69,-16.75,.42,4.8]; // centre X,Z and full footprint in metres
const bays=[
 [4.09,11.2,-7.4,-3.1],
 [4.09,11.9,-12.25,-7.4],
 [2.3,11.9,-20.4,-12.25]
];
const door=[4,-5.05,0,2.8];
export const galleryPolygon=[
 [4.09,-3.1],[11.2,-3.1],[11.2,-7.4],[11.9,-7.4],
 [11.9,-20.4],[2.3,-20.4],[2.3,-12.25],[4.09,-12.25]
];
export function inGallery(x,z){
 return (x>=3.8&&x<=4.09&&Math.abs(z+5.05)<=1.4)||
  bays.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d);
}
export function galleryPlan(plan){
 const rooms=bays.map(([a,b,c,d],i)=>({
  name:i===1?'Bancroft Gallery':'',kind:'room',x:a,z:c,w:b-a,d:d-c
 }));
 return {...plan,revision:plan.revision+2,rooms:[...plan.rooms,...rooms],
  furniture:[...(plan.furniture||[]),display.slice()],
  doors:[...plan.doors,door],galleryPolygon};
}

// Shared fixture positions for visible apertures and real local illumination.
const lamps=[[7.65,-5.65],[8,-10.55],[7.1,-16.75]];
export function galleryLights(group,T){
 for(const [x,z] of lamps){
  const light=new T.PointLight(0xffe4bd,9,6.2,2);
  light.name='Bancroft Gallery downlight';
  light.position.set(x,3.74,z);
  group.add(light);
 }
}

export function bancroftGalleryShell(parts){
 const plaster=0xeee5d7,oak=0x844623,edge=0xb57543,H=3.96;
 function add(id,x,y,z,w,h,d,color,kind='trim',shape='box'){
  parts.push(['gallery/'+id,x,y,z,w,h,d,color,kind,false,0,0,shape]);
 }
 // One closed outline for the whole wall display, including the panes.
 const [x,z,w,d]=display,front=x-w/2;
 const timber=0x824125,lip=0xb66b3e,linen=0xe1d6bd;
 function panel(id,offset,y,dz,width,height,length,color,glass=false){
  parts.push(['gallery/display/'+id,front+offset,y,z+dz,width,height,length,
   color,'trim',glass]);
 }
 add('display/limit',x,1.35,z,w,2.7,d,0,'limit');
 // Leave the existing skirting behind the plinth and the wall intact.
 panel('toe',.21,.07,0,.30,.14,d-.08,0x532c1d);
 panel('plinth',.18,.24,0,.36,.20,d,timber);
 panel('sill',.18,.36,0,.36,.04,d,lip);
 panel('back',.34,1.43,0,.04,2.1,d-.20,linen);
 panel('header',.18,2.58,0,.36,.20,d,timber);
 panel('cap',.18,2.69,0,.36,.02,d,lip);
 for(const side of [-1,1]){
  panel('jamb/'+side,.18,1.43,side*(d/2-.05),.36,2.1,.10,timber);
  panel('rebate/'+side,.07,1.43,side*(d/2-.11),.04,2.1,.02,lip);
 }
 const span=d-.24;
 for(let i=0;i<3;i++){
  // A hairline joint separates the glass sheets. No exhibit content or
  // emitter inferred from reflected light. Long rails use the wing texture.
  panel('pane/'+i,.045,1.43,(i-1)*span/3,.012,2.1,span/3-.003,0xe0f0ed,true);
  panel('ledge/'+i,.22,.86+i*.54,0,.20,.026,span,0xf1ead9);
 }
 // Butt the floor to the lobby tile at X=4. No sill collider or floor step.
 const wood=[0xd49a5f,0xd8a166,0xdca56b,0xd6a067,0xd9a366];
 bays.forEach(([a,b,c,d],i)=>{
  add('plaster/'+i,(a+b)/2,H+.07,(c+d)/2,b-a,.14,d-c,0xf0ebdf,'solid');
  const rows=Math.round((d-c)/.145),pitch=(d-c)/rows;
  for(let j=0;j<rows;j++){
   const z=c+(j+.5)*pitch;
   const joint=a+1.45+((j*17+i*11)%29)/29*(b-a-2.9);
   for(const [k,left,right] of [[0,a,joint],[1,joint,b]]){
    add('oak/'+i+'/'+j+'/'+k,(left+right)/2,-.055,z,right-left,.11,pitch,
     wood[(j*j+3*j+i+2*k)%wood.length],'walk');
   }
  }
 });
 add('threshold',4.045,-.055,-5.05,.09,.11,2.8,oak,'walk');
 // Wall centerlines lie outside the clear polygon. Trim faces into the room.
 function wall(name,axis,line,start,end,sign){
  const mid=(start+end)/2,len=end-start;
  function band(id,offset,y,h,t,color,kind){
   const f=line+sign*offset;
   if(axis==='x')add(name+'/'+id,mid,y,f,len,h,t,color,kind);
   else add(name+'/'+id,f,y,mid,t,h,len,color,kind);
  }
  band('wall',-.08,(H+.14)/2,H+.14,.16,plaster,'solid');
  band('base',.021,.092,.184,.042,oak);
  band('cap',.026,.192,.016,.052,edge);
  band('cove',.029,H-.044,.088,.058,0xeadfcb);
 }
 wall('east','x',-3.1,4.09,11.36,-1);
 wall('return-west','z',11.2,-7.4,-6.5,-1);
 wall('return-east','z',11.2,-4.2,-3.1,-1);
 wall('step','x',-7.4,11.2,12.06,-1);
 wall('north','z',11.9,-20.4,-7.4,-1);
 wall('west','x',-20.4,2.14,12.06,1);
 wall('south','z',2.3,-20.4,-12.25,1);
 wall('recess','x',-12.25,2.14,3.93,-1);
 wall('link','z',4.09,-12.25,-12.085,1);
 // Lined opening in the existing hall wall. Keep its center free in both directions.
 for(const side of [-1,1]){
  const z=-5.05+side*1.36;
  add('liner/'+side,4,1.45,z,.18,2.9,.08,oak,'solid');
  for(const face of [-1,1]){
   const x=4+face*.121;
   add('casing/'+side+'/'+face,x,1.41,z+side*.045,.062,2.82,.17,oak,'solid');
   add('bead/'+side+'/'+face,x+face*.037,1.41,z-side*.02,.012,2.82,.022,edge);
  }
 }
 add('soffit',4,2.86,-5.05,.18,.08,2.64,oak,'solid');
 for(const face of [-1,1])
  add('head/'+face,4+face*.121,2.91,-5.05,.062,.18,2.98,oak,'solid');
 for(const [i,[x,z]] of lamps.entries()){
  add('flange/'+i,x,H-.02,z,.34,.04,.34,0x766550,'trim','cylinder');
  add('aperture/'+i,x,H-.046,z,.255,.012,.255,0xffefcd,'emitter','cylinder');
 }
}
