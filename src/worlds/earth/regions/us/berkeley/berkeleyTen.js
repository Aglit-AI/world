import * as T from 'three';
import {box as leafBox} from '../../../../../climb/solids.js';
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
  [14,'Hearst Memorial Mining Building',49.9,-265.8,16,5,[],4.6,4.95,'mining',0xe2dfd5,0xa44933],
  // Western and southern courts.
  // https://dac.berkeley.edu/wayfinding/campus-buildings/dwinelle-hall
  // https://pe.berkeley.edu/  https://ced.berkeley.edu/about-ced/our-spaces
  // https://polisci.berkeley.edu/political-science-cal
  // https://ofew.berkeley.edu/your-first-week-senate-faculty-member
  [0,'Dwinelle Hall',-246.2,149.3,37,27,[9,20],3.6,3.7,'triple',0xe8e0ce,0xb06346],
  // West entrance, estimated on the survey return south of the joint.
  // https://odac.berkeley.edu/wayfinding/campus-buildings/hearst-memorial-gymnasium
  [4,'Hearst Memorial Gymnasium',80.3,274.1,30,29,[],5.45,6.1,'grille',0xeee6d6,0x998478],
  [6,'Bauer Wurster Hall',267.2,164.9,38,4,[0],4.3,3.9,'brise',0xb1ada3,0x838282],
  [7,'Social Sciences Building',-11,215.8,25,9,[13,23],3.65,3.85,'sash',0xe2d5bc,0xa6563d],
  [24,'California Hall',-223.1,19.6,5,1,[0],3.74,4.65,'lintel',0xd4ccba,0xb95239],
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
export function berkeleyWall(b,{i,ring,sign,ground,box,tri,signs,wall,southCuts,parent,offset,glassTriangle}){
  const p=b.styleInfo?.berkeley;
  if(!p||ring!==b.rim[0]||b.outlets?.some(o=>o.front?.i===i))return false;
  const {kind:k,slot:id}=p;
  // Hearst's projecting south pavilion spans *both* survey segments.
  // References for architectural detail only, dimensions are visual estimates.
  // https://noehill.com/alameda/nat1982004646.asp
  // https://fpf.berkeley.edu/services-resources
  if(k==='mining'&&(i===5||i===6)&&ring.length===16){
    const [x,z]=ring[5],[u,v]=ring[7],len=Math.hypot(u-x,v-z);
    if(len>26&&len<30&&Math.hypot(ring[6][0]-58.8,ring[6][1]+232.3)<.2){
      const nx=sign*(v-z)/len,nz=sign*(x-u)/len,yaw=Math.atan2(nx,nz);
      const pt=(s,y,d)=>[(x+u)/2+nz*s+nx*d,y,(z+v)/2-nx*s+nz*d];
      const [cx,,cz]=pt(0,0,.36),base=ground(cx,cz);
      const top=Math.min(b.eave??wall,...ring.slice(5,8).map(p=>p[2]??wall))-.18;
      const h=top-base;
      if(Number.isFinite(h)&&h>8&&!b.outlets?.some(o=>[5,6].includes(o.front?.i))){
        if(i===6)return true;
        const block=(s,y,d,w,a,t,c)=>box(...pt(s,y,d),w,a,t,yaw,c,c===glass?'pane':undefined);
        const step=len/3,r=Math.min(step*.348,h*.223),spring=top-1.75-r;
        const sill=base+3.33,glass=0x42555c,light=0xe7decb,shadow=0x928773;
        const mid=(spring+sill)/2,span=spring-sill;
        // 2014 NoeHill front elevation. Retain the surveyed trim, remove
        // opaque blue fill. The mounted room clips this single distant skin.
        function opening(s,lo,hi,w,d){
          const p=pt(s-w/2,lo,d),q=pt(s+w/2,lo,d),a=pt(s+w/2,hi,d),b=pt(s-w/2,hi,d);
          glassTriangle(p,q,a);glassTriangle(p,a,b);
          southCuts.push({center:pt(s,lo,0),tx:nz,tz:-nx,w,lo,hi});
        }
        // Continuous entablature. Keep the lettering clear of the capitals.
        block(0,top-.83,.22,len,1.53,.51,light);
        block(0,top-.16,.45,len+.38,.27,.95,cream);
        block(0,top-.39,.53,len+.18,.12,.57,stone);
        block(0,top-1.48,.38,len,.13,.68,stone);
        signs.push({name:b.name.toUpperCase(),engraved:true,light:true,theme:{tint:'#554434'},
          plaque:top-.94,projection:.52,letterHeight:.43,
          front:{a:(x+u)/2,c:(z+v)/2,nx,nz,l:len*.72}});
        for(const j of [-1,0,1]){
          const s=j*step;
          opening(s,sill,spring,2*r,.29);
          const edge=(q,d)=>pt(s+Math.cos(q*Math.PI/20)*d,spring+Math.sin(q*Math.PI/20)*d,.33);
          for(let q=0;q<20;q++){
            const a=edge(q,r),b=edge(q+1,r);
            glassTriangle(pt(s,spring,.29),pt(s+Math.cos(q*Math.PI/20)*r,a[1],.29),
              pt(s+Math.cos((q+1)*Math.PI/20)*r,b[1],.29));
            // Fill the spandrel above the arch, behind its pale stone trim.
            const high=spring+r,at=(i,y)=>pt(s+Math.cos(i*Math.PI/20)*r,y,.22);
            tri(at(q+1,b[1]),at(q,a[1]),at(q,high),p.coat);
            tri(at(q+1,b[1]),at(q,high),at(q+1,high),p.coat);
            const tone=q===9||q===10?cream:q%2?light:0xded2bd;
            tri(edge(q,r),edge(q,r+.39),edge(q+1,r+.39),tone);
            tri(edge(q,r),edge(q+1,r+.39),edge(q+1,r),tone);
          }
          southCuts.push({center:pt(s,0,0),tx:nz,tz:-nx,w:2*r,lo:spring,hi:spring+r});
          // The front elevation shows radial bars above the transom.
          // Keep this grille on the exterior even after the room mounts.
          for(let n=-4;n<=4;n++)block(s+n*r/4,mid,.43,n%2?.072:.125,span,.08,bronze);
          const fan=(a,d)=>pt(s+Math.cos(a)*d,spring+Math.sin(a)*d,.43);
          function bar(a,b,c,d){tri(a,b,c,bronze);tri(a,c,d,bronze)}
          for(let n=0;n<32;n++){
            const a=n*Math.PI/32,b=(n+1)*Math.PI/32;
            bar(fan(a,r*.62),fan(a,r*.72),fan(b,r*.72),fan(b,r*.62));
          }
          for(let n=1;n<10;n++){
            const a=n*Math.PI/10;
            bar(fan(a-.024,r*.72),fan(a-.017,r),fan(a+.017,r),fan(a+.024,r*.72));
          }
          for(let n=0;n<=3;n++)block(s,spring-n*span/3,.39,2*r,n===0?.16:.078,.12,bronze);
          block(s,sill-.13,.38,2*r+.8,.26,.77,cream);
          if(j){
            const [gx,,gz]=pt(s,0,.23),floor=ground(gx,gz);
            // The shell already supplies stone between the three lower lights.
            if(sill-2.32>floor)block(s,(sill-2.32+floor)/2,.15,2*r+.54,sill-2.32-floor,.36,stone);
            for(const a of [-1,0,1]){
              const x=s+a*r*.57;
              opening(x,sill-2.235,sill-.725,r*.40,.43);
              for(const t of [-1,1]){
                block(x+t*r*.218,sill-1.48,.36,r*.036,1.68,.11,bronze);
                block(x,sill-1.48+t*.797,.36,r*.4,.084,.11,bronze);
              }
            }
          }
        }
        for(const j of [-1.5,-.5,.5,1.5]){
          const s=j*(step-.36),[gx,,gz]=pt(s,0,.38),floor=ground(gx,gz);
          const high=top-1.58;
          block(s,(high+floor)/2,.18,1.12,high-floor,.49,light);
          for(const d of [-.35,.35]){
            block(s+d,(high+floor)/2,.46,.42,high-floor,.48,cream);
            block(s+d,high-.3,.54,.64,.34,.67,light);
            block(s+d,floor+.42,.54,.63,.84,.73,stone);
          }
        }
        // Moore's passage and south lining share this 2.40 x 2.76 opening.
        // Cut both surveyed wall segments even before the room is resident.
        southCuts.push({center:pt(0,base,0),tx:nz,tz:-nx,w:2.4,lo:base-.04,hi:base+2.76});
        block(0,base+2.93,.25,4.55,.34,.56,bronze);
        for(const side of [-1,1]){
          block(side*1.7375,base+1.38,.25,1.075,2.76,.56,bronze);
          block(side*1.55,base+1.38,.56,.69,2.76,.12,oak);
          block(side*1.55,base+.64,.64,.47,.82,.06,0x523826);
          block(side*1.55,base+1.97,.64,.47,1.31,.06,bronze);
        }
        const entry={id:'cal-hmmb-south',gallery:'moore',doorType:'hinged',
          x:cx,z:cz,normal:yaw,length:2.4,primary:true,y:base,
          glazing:{step,spring:spring-base,r}};
        b.doors.push(entry);
        const pair=new T.Group();
        pair.name=entry.id;pair.position.set(cx,base,cz);pair.rotation.y=yaw;
        parent.add(pair);
        const X=cx+(offset?.x??0),Y=base+(offset?.y??0),Z=cz+(offset?.z??0);
        // Like fitted campus leaves, keep these meshes out of the temporary
        // aperture shader. A single sill plane clips only below the stone.
        const geometry=new T.BoxGeometry(),clippingPlanes=[new T.Plane(new T.Vector3(0,1,0),-Y)];
        const wood=new T.MeshStandardMaterial({color:oak,clippingPlanes});
        const brass=new T.MeshStandardMaterial({color:0xd6ac64,metalness:.48,roughness:.32,clippingPlanes});
        const pane=new T.MeshStandardMaterial({color:0x9db5ba,transparent:true,opacity:.34,
          depthWrite:false,roughness:.18,clippingPlanes});
        const leaves=[];
        for(const side of [-1,1]){
          const pivot=new T.Group();
          pivot.position.x=side*1.14;
          pair.add(pivot);
          function piece(material,d,y,z,w,h,t){
            const mesh=new T.Mesh(geometry,material);
            mesh.position.set(-side*d,y,z);mesh.scale.set(w,h,t);
            pivot.add(mesh);
          }
          piece(wood,.57,.57,0,1.14,1.1,.092);
          piece(wood,.57,2.665,0,1.14,.15,.092);
          for(const d of [.06,1.08])piece(wood,d,1.855,0,.12,1.47,.092);
          piece(pane,.57,1.855,0,.9,1.47,.022);
          for(const face of [-1,1])piece(brass,1.065,1.12,face*.064,.048,.44,.044);
          const q=leafBox(X,Z,.57,.06,yaw,Y,Y+2.74,'smooth',{noGrip:true,sweepRadius:2});
          leaves.push({pivot,q,side});
        }
        entry.miningContacts=leaves.map(l=>l.q);
        entry.setEntranceProgress=t=>{
          for(const {pivot,q,side} of leaves){
            const a=pivot.rotation.y=-side*t*Math.PI/2;
            q.c=Math.cos(yaw+a);q.s=Math.sin(yaw+a);
            q.x=X+side*(1.14*nz-.57*q.c);
            q.z=Z-side*(1.14*nx-.57*q.s);
          }
        };
        entry.setEntranceProgress(0);
        return true;
      }
    }
  }
  if(id===38&&(i===5||i===6))return true;
  const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],L=Math.hypot(u-x,v-z);
  if(L<2.45||!Number.isFinite(wall))return true;
  const nx=sign*(v-z)/L,nz=sign*(x-u)/L,yaw=Math.atan2(nx,nz);
  const at=(a,y,d)=>[(x+u)/2+nz*a+nx*d,y,(z+v)/2-nx*a+nz*d];
  const grade=(a,d=.15)=>{const [X,,Z]=at(a,0,d);return ground(X,Z)};
  const block=(a,y,d,w,h,t,c,role)=>box(...at(a,y,d),w,h,t,yaw,c,role);
  const band=(y,h,t,c)=>block(0,y,t*.5,L,h,t,c);
  // The west path reaches the joint between segments 1 and 2, not the
  // midpoint of segment 1. The visitor module owns that portal and south.
  const cal=id===24&&b.californiaVisitor;
  const east=id===4&&i===13&&b.gymEast;
  const primary=i===p.main,door=!cal&&(primary||east||p.side.includes(i));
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
    const h=Math.min(2.6,H-.85);
    if(triple){
      b.doors.push({x:X,z:Z,normal:yaw,length:width,primary,y:bottom,glazedEntry:true});
      // ODAC dwinelle_building.jpg. Estimate the landing and gallery from door heights.
      // Plaza slabs follow the existing slope. Keep the joints below a shoe width.
      const slab=(a,d)=>at(a,grade(a,d)+.048,d);
      for(let j=0;j<10;j++)for(let k=0;k<9;k++){
        const a=(j-5)*1.16,d=2.76+k*1.12;
        const A=slab(a,d),B=slab(a+1.15,d),C=slab(a+1.15,d+1.11),D=slab(a,d+1.11);
        const tint=[0xb4a899,0xb8ad9e,0xafa495][(j+2*k)%3];
        tri(A,D,C,tint);tri(A,C,B,tint);
      }
      const deck=bottom+3.84, metal=0x89918e;
      for(let j=0;j<5;j++){
        const top=bottom+.65-.13*j;
        block(0,top-.6,1.24+j*.34,11.65,1.2,.35,stone);
        block(0,top-.022,1.4+j*.34,11.66,.044,.085,cream);
      }
      block(0,bottom+.15,.53,11.65,1,1.1,stone);
      for(const side of [-1,1]){
        for(const d of [1,2.7])block(side*1.75,bottom+1.06-(d-1)*.38,d,.065,.94,.065,metal);
        for(let j=0;j<10;j++)block(side*1.75,bottom+1.54-j*.065,1+j*.17,.078,.115,.19,metal);
      }
      for(const a of [-3.5,0,3.5]){
        block(a,bottom+1.97,.065,2.08,2.66,.18,frame);
        block(a,bottom+2.93,.17,1.9,.59,.06,glass,'pane');
        for(const side of [-1,1]){
          block(a+side*.48,bottom+1.65,.176,.92,1.99,.09,metal);
          for(const [y,height] of [[1.12,.49],[2,.99]])
            block(a+side*.48,bottom+y,.235,.77,height,.048,glass,'pane');
          block(a+side*.14,bottom+1.48,.275,.24,.065,.06,bronze);
        }
      }
      block(0,deck-.09,.81,L-.12,.18,1.68,cream);
      for(const y of [.15,.68,.91])block(0,deck+y,1.56,L-.16,.045,.052,metal);
      for(let j=0;j<=16;j++)block((j/16-.5)*(L-.21),deck+.46,1.56,.045,.93,.045,metal);
      for(const side of [-1,1])block(side*(L/2-.105),deck+.91,.78,.05,.05,1.56,metal);
      signs.push({name:'DWINELLE HALL',engraved:true,light:true,theme:{tint:'#544836'},
        plaque:bottom+1.99,projection:.035,letterHeight:.115,front:{a:X+5.31*nz,c:Z-5.31*nx,nx,nz,l:1.32}});
    }else if(!east&&(!primary||!b.arrivalDoor)){
      b.doors.push({x:X,z:Z,normal:yaw,length:width,primary,y:bottom,glazedEntry:true});
      const count=triple?3:k==='auditorium'&&width>4?2:1;
      const span=width/count;
      block(0,bottom+h*.5,.085,width+.28,h+.18,.18,frame);
      for(let j=0;j<count;j++){
        const a=(j-(count-1)/2)*span;
        for(const s of [-1,1]){
          const c=a+s*span/4;
          block(c,bottom+h*.49,.195,span*.46,h*.96,.09,classic||timber?oak:frame);
          block(c,bottom+h*.58,.25,span*.37,h*(classic ? .51:.73),.045,glass,'pane');
          block(a+s*.138,bottom+1.1,.308,.052,.5,.066,0xc3985d);
        }
      }
    }
    if(!triple){
    const lintel=id===47&&primary&&b.arrivalDoor?.id==="campus-slot-47/arrival"&&Number.isFinite(b.arrivalDoor.cut?.hi)
      ? Math.max(bottom+h+.36,b.arrivalDoor.cut.hi+.255) : bottom+h+.36;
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
        for(const s of [-1,1])block(s*width*.43,lintel+(id===25 ? .18:.19),depth/2,.18,.22,depth,frame);
        block(0,lintel+(id===25 ? .065:-.06),depth*.72,.28,.45,.28,0xe6c580);
      }
      if(k==='terrace')block(0,lintel+.81,depth-.06,width+.87,.77,.13,stone);
    }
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
      if(cal&&y-h/2< -9.72){
        const [X,,Z]=at(a,y,0);
        if(Math.hypot(X+213.95,Z-49.75)<2.1+w/2||Math.hypot(X+234.2,Z-22)<2.1+w/2)continue;
      }

      if((triple&&row===0)||y-h/2<grade(a)+.32||portal&&Math.abs(a)<(width+w)/2+.57&&y-h/2<bottom+3.96)continue;
      const d=projecting ? .55:k==='logs' ? .19:.105;
      // Seat the pane in the rebate and carry the sill back into the wall.
      const hearst=id===4||id===14;
      block(a,y,d/2,w+.16,h+.18,d+(hearst ? .09:.07),frame);
      if(hearst){
        block(a,y+h/2+.13,.103,w+.36,.14,.27,trim);
        for(const side of [-1,1])
          block(a+side*(w/2+.052),y,.088,.098,h+.12,.21,trim);
      }
      block(a,y,d+(id===0 ? .044:.055),w,h,.055,glass,'pane');
      const panes=k==='grille'?5:projecting||k==='lab'||k==='craft'?3:2;
      for(let t=1;t<panes;t++)block(a+w*(t/panes-.5),y,d+(id===0 ? .09:.11),.065,h,.055,frame);
      if(classic||timber||k==='oriel'||k==='lab')block(a,y+h*.16,d+(id===0 ? .09:.11),w,.07,.065,frame);
      if(classic||projecting)block(a,y-h/2-.115,d+(hearst ? .055:.081),w+.39,.15,hearst ? .392:.34,trim);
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
