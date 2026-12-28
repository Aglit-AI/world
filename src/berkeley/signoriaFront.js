// OpenFreeMap 20261220, OSM contributors, ODbL. Palace and Arnolfo tower
// have separate ground-level polygons. Preserve all four inner rings.
// Exterior study only. Estimates from the paired statues and entrance views:
// https://townsofeurope.com/images/Italy/Tuscany/Florence/P-Vecchio-door.jpg
// https://buffaloah.com/a/virtual/italy/flor/pds/vecc.html
export function signoria(hidden,at,frame){
  const [x,z]=frame.position(43.76923825,11.2558909); // David / Hercules midpoint
  // https://www.openstreetmap.org/node/2292273576 (2015, checked 2026)
  // Top of stair way 1271960270. Medium confidence in entrance axis.
  // Keep the paired pedestal midpoint for footprint selection only.
  const [doorX,doorZ]=frame.position(43.7692225,11.2559321);
  const index=hidden.findIndex(h=>!h.lift&&h.rim.length===5&&h.height===19&&
    h.rim[0].some(([a,b])=>Math.hypot(a-x-1.7,b-z-10.3)<1.5)&&
    h.rim[0].some(([a,b])=>Math.hypot(a-x-10.7,b-z+34.1)<1.5));
  if(index<0)return;
  const [h]=hidden.splice(index,1);
  Object.assign(h,{name:'Palazzo Vecchio',tiered:true,shape:'flat',colour:'#ab9173',tile:'#925c47',
    campusArt:{wall:front,x:doorX,z:doorZ},anchor:{x,z}});
  at(h.x,h.z).houses.push(h);
}
function front(b,{x,z,u,v,l,base,wall,box,tri,courtyard}){
  if(l<1)return;
  const dx=(u-x)/l,dz=(v-z)/l,yaw=Math.atan2(-dz,dx);
  const sand='#d4b990',light='#efe1c5',dark='#382d26',trim='#806347',blue='#334978',gold='#d5ac55';
  const a=b.campusArt,along=(a.x-x)*dx+(a.z-z)*dz;
  const portal=!courtyard&&l>40&&along>7&&along<l-7&&Math.hypot(x+dx*along-a.x,z+dz*along-a.z)<5;
  // Exterior rings run clockwise on east/south axes. Positive depth faces the square.
  const pos=(s,y,d)=>[x+s*dx+d*dz,base+y,z+s*dz-d*dx];
  const block=(s,y,d,w,h,t,c)=>box(...pos(s,y,d),w,h,t,yaw,c);
  const band=(y,h,d,c)=>block(l/2,y,d/2,l,h,d,c);
  const rise=wall-base;
  band(.35,.7,.24,trim);
  for(const y of [10.7,rise-1.2,rise-.4])band(y,.22,.38,sand);
  const count=Math.max(1,Math.floor(l/4.4));
  for(let i=0;i<count;i++){
    const s=(i+.5)*l/count;
    if(l<3)break;
    if(!portal||Math.abs(s-along)>4){
      block(s,6,.08,1.1,2.3,.16,dark);
      for(const n of [-1,0,1])block(s+n*.3,6,.18,.055,2.3,.05,trim);
    }
    block(s,12.45,.07,2.04,3.16,.14,sand);
    for(const side of [-1,1]){
      const t=s+side*.46;
      block(t,12.26,.16,.81,2.68,.07,'#38434a');
      tri(pos(t-.41,13.58,.2),pos(t+.41,13.58,.2),pos(t,14,.2),'#38434a');
    }
    block(s,10.92,.18,2.21,.16,.41,light);
    block(s,rise-.79,.21,.53,.9,.55,sand);
  }
  if(!portal)return;
  const piece=(s,...args)=>block(along+s,...args);
  const p=(s,y,d)=>pos(along+s,y,d);
  // Closed timber leaves. Keep the existing solid shell until the cortile is walkable.
  piece(0,2.83,.17,2.96,4.2,.21,dark);
  for(let i=-5;i<=5;i++)piece(i*.26,2.8,.29,.23,4.1,.06,i%2?'#4a3527':'#533c2c');
  for(let i=0;i<19;i++){
    const t=i*Math.PI/19,r=(i+1)*Math.PI/19;
    const arc=(angle,k)=>p(Math.cos(angle)*1.48*k,4.92+Math.sin(angle)*k,.31);
    tri(p(0,4.92,.31),arc(t,1),arc(r,1),dark);
    const c=i%2?sand:'#b89a72';
    tri(arc(t,1),arc(t,1.49),arc(r,1.49),c);
    tri(arc(t,1),arc(r,1.49),arc(r,1),c);
  }
  for(const side of [-1,1]){
    for(let j=0;j<10;j++)piece(side*1.79,.94+j*.42,.21,.62,.4,.4,j%2?sand:'#b89975');
    piece(side*2.33,7.05,.38,1.27,.87,.76,light);
    piece(side*2.33,7.76,.49,.89,.42,.48,gold);
    piece(side*1.95,8.02,.49,.35,.45,.43,gold);
  }
  piece(0,6.59,.29,5.95,.21,.61,light);
  piece(0,7.07,.19,3.35,.82,.42,light);
  piece(0,8.23,.14,6.12,1.52,.26,blue);
  tri(p(-3.06,8.97,.28),p(3.06,8.97,.28),p(0,10.13,.28),blue);
  for(let i=-6;i<=6;i++){
    const h=9.03+1.05*(1-Math.abs(i)/6);
    piece(.47*i,h,.32,.48,.18,.39,light);
    if(i)piece(.47*i,8.54,.31,.095,.12,.06,gold);
  }
  for(let j=0;j<24;j++){
    const pt=i=>p(.53*Math.cos(i*Math.PI/12),8.97+.53*Math.sin(i*Math.PI/12),.41);
    tri(p(0,8.97,.41),pt(j),pt(j+1),gold);
  }
}
