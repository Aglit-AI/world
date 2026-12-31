// Forest Avenue, Valley Fair. Google Street View, September 2022,
// panorama gSMeJih43reUjl7riGAuFA, headings 237 and 323 (reviewed 2026-12-30).
// Pale inset crossing and curved grass bed. Paver layout and planting extent
// estimated. Both ends follow the existing OSM 287143570 walk in valleyFair.
const id='valley-forest-crossing';

export function apply(data,frame,key,i,j){
  if(i!==2642||j!==6358)return;
  const [ax,az]=frame.position(37.3264743,-121.9448768);
  for(const cell of data.cells.values()){
    if(cell.sites.some(s=>s.id===id))return;
    const hall=cell.sites.find(s=>s.hall?.approach&&
      Math.hypot(s.hall.approach[0]-ax,s.hall.approach[1]-az)<.2)?.hall;
    if(!hall||!cell.houses.some(h=>h.campusArt?.id==='valley-north'))continue;
    const [x,z]=hall.door;
    if(!(Math.abs(x-ax)<.6&&z-az>10.4&&z-az<11.1))continue;
    cell.sites.push({id,kind:'monument',type:id,x:x-5.63,z:z-17.185,draw});
    return;
  }
}

function draw({x,z},ground,{quad,tri}){
  // Follow the road surface without changing traffic, grade or contacts.
  function point(u,v,h){
    return [x+u,ground(x+u,z+v)+h,z+v];
  }
  function course(left,right,a,b,h,color){
    const p=(u,v)=>point(u+v*.54/6.59,v,h);
    quad(p(left,b),p(right,b),p(right,a),p(left,a),color);
  }
  const stone=['#d6cfbe','#cec8ba','#e0daca','#c8c2b6'];
  for(let row=0;row<22;row++){
    const a=-3.295+row*6.59/22,b=a+6.59/22;
    course(-1.15,1.15,a,b,.091,'#999689');
    for(const side of [-1,1]){
      const edge=side*1.058;
      course(edge-.084,edge+.084,a+.006,b-.006,.099,'#e6e0d0');
    }
    for(let k=0;k<4;k++){
      const u=-.965+(k-(row%2)*.5)*1.93/3;
      if(u>=.965-1e-6)break;
      course(Math.max(-.965,u)+.006,Math.min(.965,u+1.93/3)-.006,
        a+.006,b-.006,.099,stone[(row*3+k)%4]);
    }
  }

  // Low grasses east of the parking walk. Keep the curved nose clear
  // of both the service lane and the path's westward bend.
  const rim=(i,r)=>point(3.62+2.06*r*Math.cos(i*Math.PI/10),
    -5.43+1.25*r*Math.sin(i*Math.PI/10),.098);
  const center=point(3.62,-5.43,.098);
  for(let i=0;i<20;i++){
    tri(center,rim(i+1,.91),rim(i,.91),'#816d50');
    quad(rim(i,1),rim(i,.91),rim(i+1,.91),rim(i+1,1),'#d4c9b5');
  }
  for(let i=0;i<31;i++){
    const angle=i*2.4,r=Math.sqrt(i/31);
    const [u,y,v]=point(3.62+1.59*r*Math.cos(angle),-5.43+.88*r*Math.sin(angle),.095);
    for(let k=0;k<7;k++){
      const a=angle+k*.898,c=Math.cos(a),s=Math.sin(a);
      const l=[u-s*.045,y,v+c*.045],b=[u+s*.045,y,v-c*.045];
      const tip=[u+c*.255,y+.21+.19*Math.sin(i+k)**2,v+s*.255];
      tri(l,b,tip,['#899250','#acaa64','#747e41','#c2af73'][(i+k)%4]);
      tri(b,l,tip,'#707841');
    }
  }
}
