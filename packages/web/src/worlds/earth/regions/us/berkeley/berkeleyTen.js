import {mining} from './campusVisitFit.js';
import * as T from 'three';
import {box as leafBox} from '../../../../../mechanics/climb/solids.js';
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
export function berkeleyWall(b,{i,ring,sign,ground,box,tri,signs,wall,southCuts,parent,offset,glassTriangle,glazedBay,roof}){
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
      const [cx,,cz]=pt(0,0,.36),gradeAtDoor=ground(cx,cz),base=gradeAtDoor+1.17;
      const top=Math.min(roof?.edge(0,5)??b.eave??wall,...ring.slice(5,8).map(p=>p[2]??wall));
      const h=top-base;
      if(Number.isFinite(h)&&h>10&&!b.outlets?.some(o=>[5,6].includes(o.front?.i))){
        if(i===6)return true;
        const block=(s,y,d,w,a,t,c)=>box(...pt(s,y,d),w,a,t,yaw,c);
        const step=len/3,r=Math.min(step*.348,h*.223),spring=top-3.13-r;
        const sill=base+2.76,light=0xe7decb;
        function opening(s,lo,hi,w,d){
          const p=pt(s-w/2,lo,d),q=pt(s+w/2,lo,d),a=pt(s+w/2,hi,d),b=pt(s-w/2,hi,d);
          glassTriangle(p,q,a);glassTriangle(p,a,b);
          southCuts.push({center:pt(s,lo,0),tx:nz,tz:-nx,w,lo,hi});
        }
        // Recess the clerestory between the stone belt and the tiled eave.
        const belt=top-1.38;
        block(0,top-.09,.31,len+.56,.18,.93,0x844032);
        block(0,top-.26,.28,len+.48,.16,.76,oak);
        for(let n=0;n<42;n++)block((n-20.5)*len/42,top-.42,.27,.15,.22,.45,bronze);
        for(let n=-3;n<=3;n++){
          const a=n*len/7,y=top-.856;
          opening(a,y-.385,y+.385,1.64,-.125);
          for(const t of [-1,1]){
            block(a+t*.79,y,-.06,.072,.77,.09,bronze);
            block(a,y+t*.36,-.06,1.64,.062,.09,bronze);
            block(a+t*.27,y,-.06,.052,.72,.08,bronze);
          }
          block(a,y-.431,.035,1.91,.105,.35,cream);
        }
        block(0,belt-.71,.1,len,1.39,.27,light);
        block(0,belt-.09,.28,len+.38,.19,.68,cream);
        block(0,belt-.26,.21,len+.18,.095,.48,stone);
        block(0,belt-1.39,.135,len,.13,.41,stone);
        // NoeHill front elevation (2014). Three continuous arched openings.
        // The common chord is 18 cm ahead of the middle survey vertex.
        // One glazing plane behind the stone, shared by street and lobby.
        const glassD=-.145,barD=-.094;
        const quad=(a,b,c,d,color)=>{tri(a,b,c,color);tri(a,c,d,color)};
        const portico=spring-.36;
        for(const j of [-1,0,1]){
          const s=j*step,foot=j?base+.51:sill;
          opening(s,foot,spring,2*r,glassD);
          southCuts.push({center:pt(s,0,0),tx:nz,tz:-nx,w:2*r,lo:spring,hi:spring+r});
          const arc=(a,q,d)=>pt(s+Math.cos(a)*q,spring+Math.sin(a)*q,d);
          const strip=(a,b,q,u,d,color)=>quad(arc(a,q,d),arc(a,u,d),arc(b,u,d),arc(b,q,d),color);
          for(let n=0;n<40;n++){
            const a=n*Math.PI/40,b=(n+1)*Math.PI/40;
            glassTriangle(pt(s,spring,glassD),arc(a,r,glassD),arc(b,r,glassD));
            const A=arc(a,r,0),B=arc(b,r,0);
            quad(B,A,[A[0],spring+r,A[2]],[B[0],spring+r,B[2]],light);
            quad(arc(a,r,glassD),arc(a,r,.12),arc(b,r,.12),arc(b,r,glassD),stone);
            strip(a,b,r,r+.32,.12,n%2?light:cream);
            strip(a,b,r-.11,r,barD,bronze);
            strip(a,b,r*.53,r*.67,barD,oak);
            strip(a,b,r*.53,r*.55,barD+.01,0xb38a51);
            strip(a,b,r*.65,r*.67,barD+.01,0xb38a51);
          }
          for(let n=1;n<10;n++){
            const a=n*Math.PI/10;
            strip(a-.021,a+.021,r*.67,r,barD,bronze);
            strip(a-.043,a+.043,r*.57,r*.63,barD+.012,0xc59858);
          }
          block(s,spring+r*.265,barD,.082,r*.53,.08,bronze);
          for(const side of [-1,1]){
            block(s+side*(r+.11),(foot+spring)/2,-.055,.22,spring-foot,.29,light);
            block(s+side*(r-.055),(foot+spring)/2,barD,.11,spring-foot,.075,bronze);
          }
          for(const t of (j?[-2,-1,0,1,2]:[-2,2]))
            block(s+t*r/3,(foot+spring)/2,barD,.085,spring-foot,.074,bronze);
          for(const y of (j?[spring,portico-1.32,foot+.47]:[spring,portico-1.32]))
            block(s,y,barD,2*r,.105,.08,bronze);
          if(j)block(s,base+.23,.01,2*r+.2,.56,.39,stone);
          // Turned shafts, square plinths and layered capitals in front of the glazing.
          for(const side of [-1,1]){
            const axis=s+side*(j?r*.64:1.68),front=j ? .34:.94;
            const shaft=(a,y,q)=>pt(axis+q*Math.cos(a),y,front+q*Math.sin(a));
            for(let n=0;n<16;n++){
              const a=n*Math.PI/8,b=(n+1)*Math.PI/8;
              quad(shaft(a,base+.52,.36),shaft(a,portico-.79,.295),
                shaft(b,portico-.79,.295),shaft(b,base+.52,.36),light);
            }
            for(const [y,w,h] of [[base+.16,.96,.36],[base+.4,.84,.13],[base+.52,.76,.12],
              [portico-.83,.71,.15],[portico-.69,.86,.14],[portico-.55,.99,.15]])
              block(axis,y,front,w,h,w,cream);
          }
          for(const [dy,w,h,d] of [[-.41,1.64,.18,.99],[-.18,1.74,.29,1.06],[.035,1.84,.15,1.18]])
            block(s,portico+dy,j ? .33:.69,w*r,h,j?d:d+.47,cream);
        }
        for(const j of [-1.5,-.5,.5,1.5]){
          const s=j*(step-.42);
          block(s,belt-.52,.25,.62,.95,.49,cream);
          block(s,belt-1.09,.19,.39,.24,.43,stone);
          block(s,belt-.27,.32,.82,.23,.54,light);
          const disk=(a,q,d)=>pt(s+Math.cos(a)*q,belt-2.54+Math.sin(a)*q,d);
          for(let n=0;n<24;n++){
            const a=n*Math.PI/12,b=(n+1)*Math.PI/12;
            tri(disk(a,0,.05),disk(a,.55,.05),disk(b,.55,.05),stone);
            quad(disk(a,.53,.06),disk(a,.7,.14),disk(b,.7,.14),disk(b,.53,.06),cream);
            quad(disk(a,.7,.14),disk(a,.76,0),disk(b,.76,0),disk(b,.7,.14),light);
          }
        }
        // Berkeley MSE HMMB1: a continuous timber portal behind two free
        // standing stone columns. The sidelights share the arch glass plane.
        const jamb=1.2,post=1.39,doorHead=base+2.76,crown=doorHead+.56;
        const walnut=0x704226,edgeWood=0x905834;
        southCuts.push({center:pt(0,base,0),tx:nz,tz:-nx,w:2*r,lo:base-.04,hi:doorHead});
        for(const side of [-1,1]){
          const width=r-post,center=side*(post+width/2);
          const lo=base+.18;
          const A=pt(side<0?-r:post,lo,glassD),B=pt(side<0?-post:r,lo,glassD);
          const C=[B[0],doorHead,B[2]],D=[A[0],doorHead,A[2]];
          glassTriangle(A,B,C);glassTriangle(A,C,D);
          block(center,base+.09,.025,width,.18,.42,stone);
          block(side*(r-.045),(lo+doorHead)/2,barD,.09,doorHead-lo,.075,bronze);
          block(center,lo+.04,barD,width,.08,.075,bronze);
          for(const y of [base+1.04,base+1.9,doorHead])
            block(center,y,barD,width,.065,.075,bronze);
          // Each jamb stops at the clear opening. Set the outer casing
          // behind the shaft, leaving a shadow gap at the plinth.
          block(side*(jamb+post)/2,base+1.38,.14,post-jamb,2.76,.56,walnut);
          block(side*1.27,base+1.38,.44,.085,2.76,.046,edgeWood);
          block(side*1.365,base+1.38,.432,.037,2.76,.03,bronze);
          block(side*(post-.042),(spring+doorHead)/2,barD,.084,spring-doorHead,.08,bronze);
        }
        block(0,(doorHead+crown)/2,.12,2*post,crown-doorHead,.46,walnut);
        block(0,(spring+crown)/2,barD,.077,spring-crown,.08,bronze);
        for(const y of [doorHead+.065,crown-.085]){
          block(0,y,.37,2*post,.13,.14,edgeWood);
          block(0,y+.069,.395,2*post,.034,.12,oak);
        }
        for(const x of [-.88,0,.88]){
          block(x,(doorHead+crown)/2,.36,.68,(crown-doorHead)*.55,.035,oak);
          block(x,(doorHead+crown)/2,.385,.57,(crown-doorHead)*.55-.08,.026,walnut);
        }
        // Mining Circle staircase. Estimate the run from the front elevation.
        // Use the same tread records for the visible granite and foot height.
        const landing=1.62,run=.36,count=9,half=5.8;
        const foot=landing+run*count;
        const [fx,,fz]=pt(0,0,.36+foot);
        const rise=(base-ground(fx,fz))/(count+1);
        const steps=[];
        function course(start,end,y,width){
          const depth=end-start,center=.36+(start+end)/2;
          steps.push({y,width});
          const bottom=gradeAtDoor-.65;
          // One exposed top. An overlapping cap here causes depth fighting.
          block(0,(bottom+y)/2,center,width*2,y-bottom,depth,0xd8d0bd);
          block(0,y-.052,center+depth/2+.012,width*2,.042,.024,0xb5aa98);
        }
        // Stop at the moving doors. The room owns the interior sill.
        course(0,landing,base,half);
        // Return the landing to the stone on either side of the room sill.
        for(const hand of [-1,1])
          block(hand*(half+jamb)/2,base-.12,.05,half-jamb,.24,.62,0xd8d0bd);
        for(let n=0;n<count;n++){
          const a=landing+n*run;
          course(a,a+run,base-(n+1)*rise,half+.08*(n+1));
        }
        for(const hand of [-1,1]){
          block(hand*9.94,gradeAtDoor+.39,.35,8.26,1.2,1.13,stone);
          block(hand*9.94,base-.07,.42,8.28,.14,1.32,cream);
        }
        const entry={id:'cal-hmmb-south',gallery:'moore',doorType:'hinged',
          x:cx,z:cz,normal:yaw,length:2.4,primary:true,y:base,
          glazing:{step,spring:spring-base,r,sharedArches:true,
            roofAt:roof&&((east,south)=>{
              const [X,,Z]=pt(east,0,south-6.18);
              return roof.height(X,Z)-base;
            })},
          stairSurface(x,z){
            const dx=x-cx,dz=z-cz,out=dx*nx+dz*nz;
            if(out<0||out>foot)return;
            const across=Math.abs(dx*nz-dz*nx);
            const tread=steps[Math.min(count,Math.max(0,Math.ceil((out-landing)/run)))];
            if(tread&&across<=tread.width)return tread.y;
          }};
        b.doors.push(entry);
        const pair=new T.Group();
        pair.name=entry.id;pair.position.set(cx,base,cz);pair.rotation.y=yaw;
        parent.add(pair);
        const X=cx+(offset?.x??0),Y=base+(offset?.y??0),Z=cz+(offset?.z??0);
        // Like fitted campus leaves, keep these meshes out of the temporary
        // aperture shader. A single sill plane clips only below the stone.
        const geometry=new T.BoxGeometry(),clippingPlanes=[new T.Plane(new T.Vector3(0,1,0),-Y)];
        const wood=new T.MeshStandardMaterial({color:0x965832,roughness:.58,clippingPlanes});
        const brass=new T.MeshStandardMaterial({color:0xd6ac64,metalness:.48,roughness:.32,clippingPlanes});
        const panel=new T.MeshStandardMaterial({color:0x754123,roughness:.69,clippingPlanes});
        const leaves=[];
        for(const side of [-1,1]){
          // Keep the hinge rebate outside the sweep and exempt from the
          // temporary shell cut, just like the adjacent moving leaf.
          const stop=new T.Mesh(geometry,panel);
          stop.scale.set(.084,2.76,.106);
          stop.position.set(side*1.176,1.38,.104);
          pair.add(stop);
          const pivot=new T.Group();
          pivot.position.x=side*1.14;
          pair.add(pivot);
          function piece(material,d,y,z,w,h,t){
            const mesh=new T.Mesh(geometry,material);
            mesh.position.set(-side*d,y,z);mesh.scale.set(w,h,t);
            pivot.add(mesh);
          }
          // Beaded stiles, four recessed panels and paired brass pulls.
          piece(wood,.57,1.38,0,1.136,2.728,.092);
          for(const face of [-1,1]){
            for(const y of [.42,1.05,1.68,2.31]){
              piece(panel,.57,y,face*.049,.862,.515,.014);
              piece(wood,.57,y,face*.061,.765,.424,.023);
            }
            for(const d of [.086,1.054])piece(panel,d,1.38,face*.053,.018,2.66,.016);
            for(const y of [1.01,1.34])piece(brass,1.036,y,face*.08,.06,.06,.08);
            piece(brass,1.036,1.175,face*.12,.032,.37,.037);
            piece(brass,.57,.065,face*.05,1.048,.064,.013);
          }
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
    if(id===17&&primary&&b.arrivalDoor){
      // Raised lettering on the right-hand stone pier in the north entry photo.
      const [a,,c]=at(2.32,0,0);
      block(2.32,bottom+1.57,.16,1.67,3.14,.32,0xc7c4bb);
      signs.push({name:'BIRGE HALL',engraved:true,light:true,theme:{tint:'#c7c4bb'},
        plaque:bottom+2.28,projection:.328,letterHeight:.145,
        front:{a,c,nx,nz,l:1.55}});
    }else block(0,lintel,.18,width+.59,.49,.4,classic?cream:frame);
    if(primary&&!(id===17&&b.arrivalDoor)){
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

  // Interior partitions and furniture belong to the walkable floor plan.
  function study(a,y,w,h,arched=false){
    const lightStone=0xe7decb;
    const [X,,Z]=at(a,y,0);
    const rad=w/2,lo=y-h/2,hi=y+h/2,head=arched?hi-rad:hi;
    glazedBay(X,y,Z,nx,nz,w,h,-.17);
    for(const hand of [-1,1]){
      block(a+hand*(rad-.037),(lo+head)/2,-.121,.074,head-lo,.074,frame);
      block(a+hand*(rad+.044),(lo+head)/2,-.078,.09,head-lo,.2,lightStone);
    }
    block(a,lo+.033,-.12,w,.066,.08,frame);
    block(a,lo-.078,-.016,w+.29,.15,.39,trim);
    if(arched){
      const arc=(n,q,d)=>at(a+Math.cos(n*Math.PI/24)*q,head+Math.sin(n*Math.PI/24)*q,d);
      for(let n=0;n<24;n++){
        const A=arc(n,rad,0),B=arc(n+1,rad,0);
        const C=[A[0],hi,A[2]],D=[B[0],hi,B[2]];
        tri(B,A,C,p.coat);tri(B,C,D,p.coat);
        const edge=(q,d,r,e,c)=>{
          const l=arc(n,q,d),u=arc(n,r,e),v=arc(n+1,r,e),t=arc(n+1,q,d);
          tri(l,u,v,c);tri(l,v,t,c);
        };
        edge(rad,-.17,rad,.01,stone);
        edge(rad-.09,-.115,rad,-.115,frame);
        edge(rad,.014,rad+.15,.014,lightStone);
      }
      for(const t of [-.64,-.32,0,.32,.64]){
        const barTop=head+rad*Math.sqrt(1-t*t);
        block(a+t*rad,(lo+barTop)/2,-.115,.075,barTop-lo,.072,frame);
      }
      for(const t of [head,(head+lo)/2])
        block(a,t,-.109,w,.1,.085,frame);
    }else{
      block(a,hi-.035,-.12,w,.07,.08,frame);
      block(a,hi+.057,-.05,w+.26,.12,.26,trim);
      block(a,y,-.11,.062,h,.07,frame);
      block(a,y+h*.16,-.11,w,.072,.07,frame);
    }
    return true;
  }
  // Express each room in the entrance frame and intersect its window
  // centres with the actual (slightly skewed) wall. Grade varies across
  // the wings, but the occupied floors are level throughout the building.
  if(k==='mining'&&glazedBay&&[0,2,3,8,9,10].includes(i)){
    const [ax,az]=ring[5],[bx,bz]=ring[7],span=Math.hypot(bx-ax,bz-az);
    const tx=(bx-ax)/span,tz=(bz-az)/span;
    const cx=(ax+bx)/2-.36*tz,cz=(az+bz)/2+.36*tx;
    const base=ground(cx,cz)+1.17,front=i===3||i===8,west=i<=3;
    const coord=([X,,Z])=>front?-(X-cx)*tx-(Z-cz)*tz:(X-cx)*tz-(Z-cz)*tx;
    const mid=coord(at(0,0,0)),rate=coord(at(1,0,0))-mid;
    const back=mining.lead+2*mining.r;
    const ends=[back,...mining.classEnds];
    const bays=front?[[mining.h,mining.wingWidth[+west]]]:
      ends.map((end,j)=>[ends[j-1]??mining.studyFront,end]);
    for(const [start,end] of bays){
      const center=(start+end)/2,axis=front&&!west?-center:center;
      const a=(axis-mid)/rate;
      if(Math.abs(a)>=L/2)continue;
      // A room may straddle a seam in the survey. Centre the whole
      // group on the usable part of its main wall, including both sashes.
      const half=(end-start)/(2*Math.abs(rate));
      const left=Math.max(-L/2,a-half),right=Math.min(L/2,a+half);
      const width=right-left;
      for(const [level,height] of mining.headroom.entries()){
        const floor=base+level*mining.interval;
        const lo=floor+.79,hi=floor+height-(level===2?.55:.38);
        const arch=!front&&level===0;
        const count=front?3:arch?1:2;
        const pitch=width/count;
        for(let j=0;j<count;j++){
          const pos=left+(j+.5)*pitch;
          const w=Math.min(arch?3.58:2.15,pitch*.67,2*(L/2-Math.abs(pos)-.36));
          if(w<.65)continue;
          study(pos,(lo+hi)/2,w,hi-lo,arch);
          // Return the sill and jambs to the square room inside the
          // skewed survey edge. Keep the glass in the existing aperture.
          const [X,,Z]=at(pos,0,0);
          const gap=front?mining.studyFront-((X-cx)*tz-(Z-cz)*tx):
            Math.abs((X-cx)*tx+(Z-cz)*tz)-mining.wingWidth[+west];
          const depth=Math.max(.08,gap-.07);
          const inset=-.18-depth/2;
          block(pos,lo-.07,inset,w+.16,.12,depth,cream);
          for(const side of [-1,1])
            block(pos+side*(w/2+.05),(lo+hi)/2,inset,.09,hi-lo,depth,0xd3bea0);
          block(pos,hi+.06,inset,w+.19,.12,depth,0xd3bea0);
        }
      }
    }
    return true;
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
      if(k==='mining'&&glazedBay&&study(a,y,w,h))continue;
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
