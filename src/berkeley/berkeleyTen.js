// Berkeley survey exterior details. Names + centre + rim count bind each
// drawing to one model.json building. Keep survey geometry, grade and roofs.
// Campus entrance references: https://dac.berkeley.edu/navigating-cal/buildings
// Bay dimensions, entrance offsets and materials are visual estimates.
// Slot, name, x,z,count, primary edge, secondary edges, pitch, storey,
// facade treatment, wall, roof. Edges follow survey order, east/south metres.
const plans=[
  // Chemistry court and Physics. Gilman shares its east party wall with Giauque.
  // https://chemistry.berkeley.edu/impact-report
  // https://www.mccloskeylab.com/alumni
  [17,'Birge Hall',51.1,-16.5,7,1,[],4.4,3.85,'balcony',0xbdb9ae,0x858783],
  [19,'Tan Hall',121.5,-117,10,1,[4],4.15,4.2,'grid',0xd3c4a9,0xa35d44],
  [35,'Lewis Hall',232.1,-104.9,13,12,[3],3.7,4.1,'lab',0xc9c0aa,0x888476],
  [36,'Hildebrand Hall',185.9,-59,13,5,[4],4.8,3.95,'fins',0xb8b0a2,0x848177],
  [38,'Gilman Hall',132.7,-64.5,9,1,[],3.5,4.3,'stone',0xd8d0bc,0x756d5c],
  // Music court. East timber portico at Morrison, west lobby at Hertz.
  // https://dac.berkeley.edu/navigating-cal/buildings/morrison-hall
  [25,'Morrison Hall',119.8,132.8,10,3,[],3.5,3.65,'portico',0xd5b486,0x895541],
  [26,'Hertz Hall',182.1,107.2,17,10,[7],4.8,5.8,'auditorium',0xd6b788,0x98593c],
  // North engineering and science. The Mining Building's three arched lights.
  // https://dac.berkeley.edu/navigating-cal/buildings/blum-hall
  // https://fpf.berkeley.edu/services-resources
  [47,'Blum Hall',-88,-328.6,6,4,[],3.3,3.65,'screen',0xd4cebc,0x887f6e],
  [60,'Donner Laboratory',125.5,-279.1,18,0,[15],3.55,3.85,'ribbon',0xd5cdb8,0x958e7c],
  [14,'Hearst Memorial Mining Building',49.9,-265.8,16,5,[],4.6,4.95,'mining',0xd6cbb6,0x756252],
  // Western and southern courts.
  // https://dac.berkeley.edu/wayfinding/campus-buildings/dwinelle-hall
  // https://pe.berkeley.edu/  https://ced.berkeley.edu/about-ced/our-spaces
  // https://polisci.berkeley.edu/political-science-cal
  // https://ofew.berkeley.edu/your-first-week-senate-faculty-member
  [0,'Dwinelle Hall',-246.2,149.3,37,27,[9,20],3.6,3.7,'triple',0xe8e0ce,0xb06346],
  [4,'Hearst Memorial Gymnasium',80.3,274.1,30,20,[6],5.45,6.1,'grille',0xeee6d6,0x998478],
  [6,'Bauer Wurster Hall',267.2,164.9,38,4,[0],4.3,3.9,'brise',0xb1ada3,0x838282],
  [7,'Social Sciences Building',-11,215.8,25,9,[13,23],3.65,3.85,'sash',0xe2d5bc,0xa6563d],
  [24,'California Hall',-223.1,19.6,5,1,[0],3.74,4.65,'lintel',0xd4ccba,0x587872],
  [43,'Anthropology and Art Practice Building',209.6,248.7,24,17,[],4.65,3.86,'terrace',0xbeb6a7,0x857f74],
  [45,'Hargrove Music Library',148.9,178.8,7,4,[],4.25,4.2,'louvers',0xccad88,0x847a71],
  [50,'Stephens Hall',22.2,80.6,35,28,[7],4.08,4.55,'oriel',0xe3d19e,0x845445],
  // Creek and north garden. Keep existing paths and tree locations intact.
  // https://en.wikipedia.org/wiki/Senior_Hall_(Berkeley,_California)
  [58,'Faculty Club',173.8,26.6,21,16,[],4.1,3.48,'craft',0x805e44,0x554840],
  [59,"Women's Faculty Club",256.8,-1.3,12,0,[9],3.55,3.8,'shingle',0x826448,0x56493e],
  [63,'Senior Hall',213.2,21.1,5,0,[],5.9,4.8,'logs',0x75543d,0x52443e],
  [40,'University House',-388.5,-270.9,6,5,[],4.35,4.52,'garden',0xc9bca3,0x745344],
  // East campus. https://dac.berkeley.edu/navigating-cal/buildings/chou-hall
  [94,'Chou Hall (North Academic Building)',305.3,-36.4,16,2,[6],4.75,4.16,'curtain',0xc3bda8,0x828782],
  [98,'Stern Hall',234.1,-305.4,36,16,[],3.5,3.25,'juliet',0xdbc591,0x827c72],
  [120,'Earl F. Cheit Hall',313.2,24.5,30,22,[6],3.95,4.35,'haas',0xdbc6a8,0x99664a]
];
const sites=new Map(plans.map(([slot,name,x,z,n,main,side,bay,floor,kind,coat,tile])=>
  [name,{slot,x,z,n,main,side,bay,floor,kind,coat,tile}]));
export function berkeleyStyle(b,style){
  const p=sites.get(b.name);
  if(!p||p.x!==b.x||p.z!==b.z||p.n!==b.rim?.[0]?.length||b.profile||b.residence||
    b.authored||b.model||b.campusArt||style?.spec||style?.west||style?.north)return style;
  return {...style,berkeley:p,mode:'scan',coat:p.coat,tile:p.tile};
}

const cream=0xeee5d1,bronze=0x443d35,iron=0x354143,oak=0x71472f,stone=0xb5a891;
export function berkeleyWall(b,{i,ring,sign,ground,box,tri,signs,wall}){
  const p=b.styleInfo?.berkeley;
  if(!p||ring!==b.rim[0]||b.outlets?.some(o=>o.front?.i===i))return false;
  const {kind:k,slot:id}=p;
  if(id===38&&(i===5||i===6))return true;
  const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],L=Math.hypot(u-x,v-z);
  if(L<2.45||!Number.isFinite(wall))return true;
  const nx=sign*(v-z)/L,nz=sign*(x-u)/L,yaw=Math.atan2(nx,nz);
  const at=(a,y,d)=>[(x+u)/2+nz*a+nx*d,y,(z+v)/2-nx*a+nz*d];
  const grade=(a,d=.15)=>{const [X,,Z]=at(a,0,d);return ground(X,Z)};
  const block=(a,y,d,w,h,t,c)=>box(...at(a,y,d),w,h,t,yaw,c);
  const band=(y,h,t,c)=>block(0,y,t*.5,L,h,t,c);
  const primary=i===p.main,door=primary||p.side.includes(i);
  const classic=['stone','mining','grille','lintel','garden','triple','sash'].includes(k);
  const timber=['logs','portico','craft','shingle'].includes(k);
  const frame=timber?oak:k==='haas'?0x355552:classic?bronze:iron;
  const trim=timber?0x64432d:classic?cream:stone;
  const glass=['screen','curtain','balcony'].includes(k)?0x4f7179:0x374e59;
  const bottom=grade(0),H=wall-bottom;
  if(H<1.1)return true;
  band(wall-.22,.23,k==='brise' ? .78:k==='grid' ? .57:.32,trim);
  if(classic||k==='oriel')band(wall-.52,.095,.21,stone);
  if(k==='logs')for(let y=wall-.63;y>Math.min(grade(-L/2),grade(L/2));y-=.34)
    band(y,.28,.12,Math.round((wall-y)/.34)%2?0x825c40:0x72462c);
  const triple=k==='triple'&&primary&&L>10;
  const width=triple?7.6:Math.min(L-.94,k==='auditorium'?5.8:classic?3.1:2.53);
  const portal=door&&width>=1.7&&H>3.04;
  if(portal){
    const [X,,Z]=at(0,0,0);
    b.doors.push({x:X,z:Z,normal:yaw,length:width,primary,y:bottom});
    const count=triple?3:k==='auditorium'&&width>4?2:1;
    const span=width/count,h=Math.min(2.6,H-.85);
    block(0,bottom+h*.5,.085,width+.28,h+.18,.18,frame);
    for(let j=0;j<count;j++){
      const a=(j-(count-1)/2)*span;
      for(const s of [-1,1]){
        const c=a+s*span/4;
        block(c,bottom+h*.49,.195,span*.46,h*.96,.09,classic||timber?oak:frame);
        block(c,bottom+h*.58,.25,span*.37,h*(classic ? .51:.73),.045,glass);
        block(a+s*.138,bottom+1.1,.308,.052,.5,.066,0xc3985d);
      }
    }
    const lintel=bottom+h+.36;
    block(0,lintel,.18,width+.59,.49,.4,classic?cream:frame);
    if(primary){
      const label=id===94?'CHOU HALL':id===120?'CHEIT HALL':b.name.toUpperCase();
      signs.push({name:label,engraved:true,light:classic,theme:{tint:classic?'#544836':'#f8ebc6'},
        plaque:lintel,projection:.405,letterHeight:Math.min(.26,(width+.35)/(.85*label.length)),
        front:{a:X,c:Z,nx,nz,l:width+.4}});
    }
    if(classic||k==='oriel'){
      for(const s of [-1,1]){
        const a=s*(width/2+.23);
        block(a,bottom+h/2,.2,.39,h,.42,cream);
        block(a,bottom+.2,.28,.55,.4,.53,stone);
        block(a,bottom+h-.08,.27,.55,.22,.52,cream);
      }
      block(0,lintel+.31,.34,width+1,.115,.69,cream);
    }else if(H>3.9){
      const depth=k==='portico'?2.08:k==='terrace'?1.78:1.02;
      block(0,lintel+.38,depth/2,width+.87,.18,depth,trim);
      if(k==='portico'||k==='craft'){
        for(const s of [-1,1])block(s*width*.43,lintel+.19,depth/2,.18,.22,depth,frame);
        block(0,lintel-.06,depth*.72,.28,.45,.28,0xe6c580);
      }
      if(k==='terrace')block(0,lintel+.81,depth-.06,width+.87,.77,.13,stone);
    }
    if(k==='screen'||k==='grid'||k==='garden'){
      // Short foliage edges only. Keep them inside the wall trim envelope.
      for(const s of [-1,1])for(let j=0;j<3;j++){
        const a=s*(width/2+1+j*.52);
        if(Math.abs(a)+.34<L/2)block(a,grade(a)+.22,.16,.61,.5+.08*(j%2),.33,j%2?0x55723f:0x48643a);
      }
    }
  }

  // Windows follow one datum per edge. Drop buried rows on uphill returns.
  const bays=Math.max(1,Math.round((L-.45)/p.bay)),step=(L-.45)/bays;
  const rows=Math.max(1,Math.round((H-.46)/p.floor)),pitch=(H-.46)/rows;
  if(pitch<2.35)return true;
  const arc=k==='mining'&&[3,5,8].includes(i);
  if(arc&&H>8&&L>8){
    const r=Math.min(4,L*.34,(H-4.3)*.5),spring=wall-r-1;
    const low=bottom+3.95;
    if(spring>low){
      block(0,(spring+low)/2,.12,r*2,spring-low,.22,glass);
      for(let j=0;j<14;j++){
        const tip=(m,d)=>at(Math.cos(m*Math.PI/14)*d,spring+Math.sin(m*Math.PI/14)*d,.234);
        tri(at(0,spring,.234),tip(j,r),tip(j+1,r),glass);
        tri(tip(j,r),tip(j,r+.35),tip(j+1,r+.35),cream);
        tri(tip(j,r),tip(j+1,r+.35),tip(j+1,r),cream);
      }
      for(let j=-3;j<=3;j++){
        const a=j*r/4,high=spring+Math.sqrt(r*r-a*a);
        block(a,(high+low)/2,.27,.092,high-low,.09,bronze);
      }
      block(0,spring,.27,2*r,.14,.1,bronze);
      return true;
    }
  }
  if(k==='auditorium'&&!door){
    for(let j=1;j<bays;j++)block(-L/2+.225+j*step,wall-H*.48,.15,.31,H*.88,.32,stone);
    return true;
  }
  for(let row=0;row<rows;row++){
    const sill=wall-.58-(rows-row)*pitch;
    if(k==='ribbon'||k==='balcony'||k==='curtain'||k==='brise'){
      if(row>0)band(sill+.14,.21,k==='balcony' ? .88:k==='brise' ? .64:.26,trim);
      if(row>0&&k==='balcony')band(sill+1.07,.08,.83,frame);
    }
    for(let j=0;j<bays;j++){
      const a=(j-(bays-1)/2)*step;
      const projecting=k==='oriel'&&row>0&&j%2===0;
      const broad=['screen','curtain','ribbon','brise','balcony'].includes(k);
      const w=step*(broad ? .91:k==='logs' ? .44:classic ? .55:.72);
      const h=pitch*(broad ? .73:k==='grille' ? .72:k==='logs' ? .32:.58);
      const y=sill+pitch*.54;
      if(y-h/2<grade(a)+.32||portal&&Math.abs(a)<(width+w)/2+.57&&y-h/2<bottom+3.96)continue;
      const d=projecting ? .55:k==='logs' ? .19:.105;
      block(a,y,d/2,w+.16,h+.18,d+.07,frame);
      block(a,y,d+.055,w,h,.055,glass);
      const panes=k==='grille'?5:projecting||k==='lab'||k==='craft'?3:2;
      for(let t=1;t<panes;t++)block(a+w*(t/panes-.5),y,d+.11,.065,h,.055,frame);
      if(classic||timber||k==='oriel'||k==='lab')block(a,y+h*.16,d+.11,w,.07,.065,frame);
      if(classic||projecting)block(a,y-h/2-.115,d+.081,w+.39,.15,.34,trim);
      if(k==='fins'||k==='brise'||k==='grid')block(a-step*.48,y,.24,.15,pitch-.14,k==='brise' ? .99:.54,trim);
      if(k==='louvers'||k==='screen')for(let t=0;t<3;t++)
        block(a,y+h*.49-t*.23,.29,w+.13,.095,.46,k==='screen'?oak:stone);
      if(k==='juliet'&&row>0&&j%2===1){
        block(a,y-h*.23,.41,w,.069,.082,frame);
        for(let t=-2;t<=2;t++)block(a+t*w*.22,y-h*.39,.41,.043,h*.35,.054,frame);
        block(a,y-h*.56,.22,w+.13,.11,.48,trim);
      }
    }
  }
  return true;
}
