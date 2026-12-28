// B1, the walk from the south bay of Wellman to the Valley Life Sciences lobby.
// https://www.berkeley.edu/map/wellman-hall/
// https://dac.berkeley.edu/wayfinding/campus-buildings/wellman-hall
// https://odac.berkeley.edu/wayfinding/campus-buildings/valley-life-sciences-building
// The site and roof planes use the campus survey. Bay counts away from the
// entrances, stair heights and trim sizes are visual estimates.
import {box as solid} from '../climb/solids.js';
import {atrium,courtBay,courtPoint} from './campusVisitFit.js';
import {surveyRoof} from './surveyRoof.js';

const limestone=0xe0dcd1,ivory=0xf1ecdf,shadow=0xa89f91,bronze=0x423931;
const copper=0x4f897a,green=0x335c53,glass=0x344150,iron=0x2a2d33;

export function westStyle(b,style){
  if(!style||b.model||b.campusArt||b.authored||style.spec)return style;
  if(b.name==='Valley Life Sciences Building'&&b.rim[0].length===32)
    return {...style,west:'valley',type:'terrace',coat:'#dad7cf',tile:'#a7a49d'};
  if(b.name==='Wellman Hall'&&b.rim[0].length===11)
    return {...style,west:'wellman',type:'classical',coat:'#dfd9cc',tile:'#548573'};
  return style;
}

export function westCampus(b,{i,ring,sign,ground,box,tri,quad,signs,store,offset}){
  const valley=b.styleInfo.west==='valley';
  if(ring!==b.rim[0])return valley&&valleyCourt(b,{ring,i,ground,box,quad,store,offset});
  // A survey split is not a new elevation. Bridge collinear edges so the
  // central gate and the rows of piers have one shared axis.
  const runs=valley?[[1,6],[12,14],[20,26],[28,31]]:[[7,9]];
  const run=runs.find(([a,c])=>a<=i&&i<c);
  if(run&&i!==run[0])return true;
  const j=run?run[1]:i+1;
  const [x,z]=ring[i],[u,v]=ring[j%ring.length],length=Math.hypot(u-x,v-z);
  if(length<2.2)return true;
  const nx=sign*(v-z)/length,nz=sign*(x-u)/length,angle=Math.atan2(nx,nz);
  const mx=(x+u)/2,mz=(z+v)/2;
  const point=(a,y,d)=>[mx+a*nz+d*nx,y,mz-a*nx+d*nz];
  const grade=(a,d=0)=>ground(mx+a*nz+d*nx,mz-a*nx+d*nz);
  const top=surveyRoof(b).edge(0,i);
  const block=(a,y,d,w,h,t,col)=>{
    if(w>.005&&h>.005)box(...point(a,y,d),w,h,t,angle,col);
  };
  function contact(a,d,w,t,lo,hi){
    if(!store)return;
    const [px,,pz]=point(a,0,d);
    store.add(solid(px+offset.x,pz+offset.z,w/2,t/2,angle,lo+offset.y,hi+offset.y,'wall'));
  }
  function inscription(name,width,y,d){
    signs.push({name,engraved:true,theme:{tint:'#ded9ce'},front:{a:mx,c:mz,nx,nz,l:width},
      plaque:y,letterHeight:Math.min(1.3,width*.105),projection:d});
  }
  function entry(length,primary,side,approach){
    const door={x:mx,z:mz,normal:angle,length,primary};
    if(valley)door.y=lower;
    if(valley&&primary)Object.assign(door,{id:'cal-vlsb-north',gallery:'wallace-atrium',doorType:'unknown'});
    b.doors.push(door);
    if(primary)b.entry={...door,side,approach,id:valley?'cal-vlsb-north':'cal-wellman-north',evidence:'modeled facade'};
  }
  function panes(a,lo,hi,width,cols,rows,d=.36){
    if(hi-lo<.6)return;
    const mid=(lo+hi)/2;
    // The long fluted piers stand proud of the dark sash. Keep the
    // distant shell behind the recess until a fitted room supplies glass.
    if(valley&&i===1){
      d=.155;
      for(const side of [-1,1]){
        block(a+side*(width/2+.09),mid,.29,.18,hi-lo+.17,.58,side<0?0xd1cabb:0xe5dfd3);
        block(a+side*(width/2-.036),mid,d+.07,.074,hi-lo,.09,bronze);
      }
      block(a,hi+.07,.31,width+.35,.135,.59,ivory);
      block(a,lo-.17,.29,width+.4,.10,.66,shadow);
    }
    if(!valley||i!==1)block(a,mid,d-.125,width+.22,hi-lo+.25,.22,shadow);
    block(a,mid,d,width,hi-lo,.14,glass);
    for(let k=1;k<cols;k++)block(a+width*(k/cols-.5),mid,d+.107,.08,hi-lo,.09,iron);
    for(let k=1;k<rows;k++)block(a,lo+(hi-lo)*k/rows,d+.09,width,.07,.06,iron);
    block(a,lo-.12,d,width+.36,.16,.57,ivory);
  }
  function doorway(a,h,w,high){
    block(a,h+high*.5,.424,w,high,.37,iron);
    for(const s of [-1,1]){
      block(a+s*w*.247,h+high*.48,.64,w*.443,high*.92,.12,bronze);
      block(a+s*w*.247,h+high*.63,.717,w*.341,high*.48,.065,glass);
      block(a+s*.14,h+1.1,.78,.054,.65,.075,0xbf9965);
    }
    block(a,h+high+.19,.54,w+.32,.34,.64,ivory);
  }
  if(!valley){
    const bay=i<5,center=i===2,north=i===7;
    const bottom=grade(0),h=top-bottom;
    block(0,top-.33,.24,length+.14,.35,.94,green);
    block(0,top-.055,.28,length+.18,.21,1.05,copper);
    block(0,top-.68,.12,length,.31,.49,shadow);
    if(bay){
      // Arc of five surveyed chords, fifteen lights and a central voussoir arch.
      const belt=top-4.86;
      block(0,belt,.15,length+.14,.25,.59,ivory);
      block(0,bottom+1.24,.09,length+.02,.14,.31,shadow);
      for(let k=-1;k<=1;k++)panes(k*length/3,belt+.32,top-1.15,1.19,2,2);
      if(center){
        const spring=bottom+3.06,r=1.64;
        const arc=(n,rad,d)=>point(Math.cos(n*Math.PI/14)*rad,spring+Math.sin(n*Math.PI/14)*rad,d);
        for(let k=0;k<14;k++){
          tri(point(0,spring,.4),arc(k,r,.4),arc(k+1,r,.4),glass);
          quad(arc(k,r,.61),arc(k,r+.72,.61),arc(k+1,r+.72,.61),arc(k+1,r,.61),k%2?ivory:limestone);
        }
        for(const s of [-1,1])for(let k=0;k<5;k++)block(s*(r+.36),bottom+(k+.5)*.61,.39,.73,.575,.5,ivory);
        doorway(0,bottom,r*2,2.84);
        entry(3.25,false,'South',12);
      }else panes(0,bottom+2.07,bottom+3.85,1.22,1,1);
    }else{
      const count=Math.max(3,2*Math.round((length/3.72-1)/2)+1),pitch=length/count;
      block(0,bottom+h*.35,.13,length,.24,.58,ivory);
      for(let k=0;k<count;k++){
        const a=pitch*(k-(count-1)/2),w=pitch*.59;
        if(north&&Math.abs(a)<.1){
          const y=grade(a,.83);
          doorway(a,y,w,2.91);entry(w,true,'North',10);
          inscription('WELLMAN HALL',3.35,y+3.58,.64);
        }else panes(a,bottom+1.26,bottom+h*.35-.47,w,2,2);
        panes(a,bottom+h*.35+.37,top-1.68,w,2,4);
      }
    }
    return true;
  }

  const hall=i===1||i===20,east=i===12;
  const gate=hall||east;
  const grade0=grade(0,.9);
  const n=hall?23:east?1:Math.max(1,Math.round(length/4.77)),pitch=length/n;
  // Physics registration is optional during a façade redraw. The visible
  // floor and threshold still share the same datum as the live approach.
  const lower=grade0+(gate?1.82:.03),head=top-(hall?5.28:1.6);
  const bottom=gate?lower+1.66:Math.max(grade0+1.78,head-13.65);
  block(0,top-.25,.18,length+.24,.35,.75,ivory);
  block(0,head+.44,.21,length,.87,.55,limestone);
  block(0,head+1.11,.28,length+.25,.23,.97,ivory);
  const bayWidth=east?3.26:Math.min(3.18,pitch*.64);
  if(hall){
    // The plinth course ends at the three portals, never at waist
    // height across the door glass. Retain the two short pier runs.
    const halfBay=bayWidth/2;
    for(const s of [-1,1]){
      const end=pitch+halfBay;
      block(s*(length/2+end)/2,bottom-.24,.15,length/2-end,.24,.49,ivory);
      block(s*pitch/2,bottom-.24,.15,pitch-2*halfBay,.24,.49,ivory);
    }
  }else if(east){
    const wing=(length-bayWidth)/2;
    for(const s of [-1,1])block(s*(bayWidth+wing)/2,bottom-.24,.15,wing,.24,.49,ivory);
  }else block(0,bottom-.24,.15,length,.24,.49,ivory);

  if(gate){
    const w=east?7.1:15.36,apron=east?1.54:2.24;
    const steps=11,run=steps*.37;
    const low=Math.max(grade(-w/2,apron+run),grade(0,apron+run),grade(w/2,apron+run));
    const rise=(lower-low)/steps,toe=apron+run;
    // ODAC, VLSB-Building-CNR-Side. Fan paving at the foot of the north
    // flight. Fit the outer edge back to the survey before the arrival pin.
    const radius=9.5,depth=4.3;
    function landing(a,d){
      const rho=Math.hypot(a/radius,(d-toe)/depth);
      const t=Math.min(1,Math.max(0,(rho-.81)/.19));
      const path=grade(a,d)+.026;
      return Math.max(path,low+(path-low)*t);
    }
    if(i===1){
      const rim=(k,t,dy=0)=>{
        const theta=k*Math.PI/28,a=radius*t*Math.cos(theta),d=toe+depth*t*Math.sin(theta);
        return point(a,landing(a,d)+dy,d);
      };
      const rings=[.25,.5,.75,.81,.94,1],tones=[0xc3b9ac,0xbfb7ac,0xc8beb2,0xc5bcae];
      const center=rim(0,0),ray=k=>rings.map(t=>rim(k,t));
      let prev=ray(0);
      for(let k=0;k<28;k++){
        const next=ray(k+1);
        tri(center,next[0],prev[0],tones[k%4]);
        for(let j=1;j<rings.length;j++)
          quad(prev[j-1],next[j-1],next[j],prev[j],j===5?ivory:tones[(k+3*j)%4]);
        quad(prev[5],next[5],rim(k+1,1,-.22),rim(k,1,-.22),shadow);
        prev=next;
      }
      for(const s of [-1,1]){
        const a=s*6.58,d=toe+.81,h=landing(a,d);
        block(a,h+.135,d,.42,.47,1.62,limestone);
        block(a,h+.395,d,.46,.05,1.66,ivory);
        contact(a,d,.46,1.66,h-.1,h+.42);
      }
      if(store){
        const [px,,pz]=point(0,0,toe),ox=px+offset.x,oz=pz+offset.z;
        const along=(x,z)=>(x-ox)*nz-(z-oz)*nx,out=(x,z)=>(x-ox)*nx+(z-oz)*nz;
        store.add(solid(ox,oz,radius,radius,0,-Infinity,lower+offset.y,'smooth',{
          noGrip:true,
          footprint(x,z){
            const d=out(x,z);
            return d>=0&&(along(x,z)/radius)**2+(d/depth)**2<=1;
          },
          sampleTop(x,z){return offset.y+landing(along(x,z),toe+out(x,z))}
        }));
      }
    }
    block(0,lower-1.69,apron/2,w,3.38,apron,limestone);
    if(store){
      // One continuous support includes the landing so the
      // player's radius cannot catch a higher contact at the top tread.
      // Follow the last nosing while the foot still overlaps the stone.
      const release=.24,span=toe+release,[px,,pz]=point(0,0,span/2);
      const ox=mx+offset.x,oz=mz+offset.z,top=lower+offset.y;
      store.add(solid(px+offset.x,pz+offset.z,w/2,span/2,angle,-Infinity,top,'wall',{
        noGrip:true,
        sampleTop(x,z){
          const d=(x-ox)*nx+(z-oz)*nz;
          if(d>toe){
            const a=(x-ox)*nz-(z-oz)*nx;
            const path=i===1?landing(a,d):grade(a,d);
            return offset.y+low+(path-low)*Math.min(1,(d-toe)/release);
          }
          return top-(lower-low)*Math.min(1,Math.max(0,(d-apron)/run));
        }
      }));
    }
    for(let k=0;k<steps;k++){
      const d=apron+.37*(k+.5),height=lower-rise*(k+1);
      block(0,height-1.65,d,w,3.3,.37,shadow);
      block(0,height-.058,d,w+.08,.116,.4,limestone);
    }
    for(const a of [-w*.46,-w*.157,w*.157,w*.46]){
      for(const k of [0,3,6,9,steps])
        block(a,lower-k*rise+.4,apron+.37*k,.08,1.1,.08,iron);
      for(const delta of [0,.09])
        quad(point(a-.043,lower+.95-delta,apron),point(a-.043,low+.95-delta,apron+run),
          point(a+.043,low+.95-delta,apron+run),point(a+.043,lower+.95-delta,apron),iron);
    }
    if(i===1){
      // Flush joints over the broad landing. Keep the central opening
      // aligned with the two hinged leaves and 2.4 m gallery passage.
      for(let k=-5;k<=5;k++)block(k*1.33,lower+.001,apron/2,.014,.003,apron,shadow);
      for(const d of [.72,1.48])block(0,lower+.001,d,w,.003,.014,shadow);
    }
    entry(i===1?2.4:bayWidth,i===1,east?'East':i===1?'North':'South',15);
    inscription(east?'CHAN SHUN AUDITORIUM':'T H E   L I F E   S C I E N C E S',east?4.35:17.2,head+.48,.53);
  }
  // Reference elevation: the three dark hoods, divided upper lights,
  // fluting and pale stone courses are distinct at street distance.
  // https://commons.wikimedia.org/wiki/File:Exterior_of_the_Valley_Life_Sciences_Building_dllu.jpg
  if(i===1){
    for(const j of [-1,0,1]){
      const a=j*pitch;
      block(a,lower+3.26,1.55,Math.min(3.5,pitch-.34),.46,.15,bronze);
      for(const s of [-1,1])block(a+s*1.41,lower+3.03,1.08,.069,.48,1.02,iron);
    }
    for(let k=0;k<n;k++){
      const a=(k+.5-n*.5)*pitch;
      block(a,top-.64,.32,pitch-.022,.24,.69,k%3===0?0xddd5c8:limestone);
      for(const s of [-1,1])block(a+s*pitch*.24,head+1.39,.43,.23,.33,.34,ivory);
    }
  }
  // Long steel windows with a second row of attic lights. Keep the portals
  // aligned through every story and leave a clear passage between the piers.
  for(let j=0;j<n;j++){
    const a=(j-(n-1)/2)*pitch,door=gate&&Math.abs(j-(n-1)/2)<=1;
    const w=bayWidth;
    if(door){
      if(i===1&&j===(n-1)/2){
        // openThreshold clips exactly ±1.2 m to a 2.76 m head. Keep
        // every static leaf and handle inside that cut. The bronze jambs
        // fill the remainder without a second pane behind either hinge.
        doorway(0,lower,2.4,2.76);
        const jamb=(w-2.4)/2;
        for(const side of [-1,1])block(side*(1.2+jamb/2),lower+1.38,.38,jamb,2.76,.68,bronze);
      }else doorway(a,lower,w,3.12);
      panes(a,lower+3.41,head-.16,w,3,6);
      block(a,lower+3.22,.9,w+.42,.33,1.53,iron);
      for(let row=0;row<4;row++){
        const y=lower+3.65+row*(head-lower-4)/4,h=(head-lower-4)/4;
        for(const s of [-1,1]){
          const line=(t,dy)=>point(a+s*t*w*.475,y+dy*h,.566);
          quad(line(0,0),line(.051,0),line(1,.5),line(.95,.5),bronze);
          quad(line(1,.5),line(.95,.5),line(0,1),line(.051,1),bronze);
        }
      }
    }else{
      panes(a,Math.max(bottom,grade(a)+.84),head-.25,w,3,hall?9:5);
      if(hall){
        block(a,bottom-.97,.31,.97,.96,.21,shadow);
        block(a,bottom-.97,.47,.74,.74,.18,limestone);
      }
    }
    if(hall)panes(a,head+1.61,top-.96,pitch*.55,2,2);
  }
  if(gate){
    for(let k=0;k<=(east?1:n);k++){
      const a=east?(k-.5)*4.76:(k-n*.5)*pitch;
      const base=lower+(Math.abs(a)<8?.04:1),rise=head-base;
      block(a,base+rise/2,.47,1.28,rise,1.04,limestone);
      block(a,base+.29,.66,1.52,.58,1.25,ivory);
      block(a,head-.22,.59,1.53,.39,1.33,ivory);
      for(let j=-2;j<=2;j++)
        block(a+j*.234,base+rise/2,.99,.115,rise-.95,.142,j%2?0xcac6bc:ivory);
      if(Math.abs(a)<8)contact(a,.6,1.21,.82,base,head);
    }
  }
  return true;
}

// VLSB second floor, courtyard between the curved atrium and the lecture
// halls. Use the surveyed inner ring, not a rectangle across both wings.
// https://bds.berkeley.edu/sites/bds.berkeley.edu/files/pdf/VLSB_BEP-2019.pdf#page=33
// https://bds.berkeley.edu/node/64 (ground and overhead courtyard photos)
function valleyCourt(b,{ring,i,ground,box,quad,store,offset}){
  if(ring!==b.rim[1]||ring.length!==8||b.entry?.id!=='cal-vlsb-north')return false;
  const {x:ex,z:ez,normal}=b.entry,dx=Math.sin(normal),dz=Math.cos(normal);
  const level=b.entry.y+atrium.storey-atrium.drop;
  const [x,z]=ring[i],[u,v]=ring[(i+1)%8],len=Math.hypot(u-x,v-z);
  // The court winds clockwise in plan. Face the detailing into the void.
  const nx=(v-z)/len,nz=(x-u)/len,yaw=Math.atan2(nx,nz);
  const band=(s,h,d,w,t,r,color)=>box(x-s*nz+nx*d,level+h,z+s*nx+nz*d,w,t,r,yaw,color);
  const cap=Math.max(0,surveyRoof(b).edge(1,i)-level-.22);
  const tower=i===0||i===4,paint=tower?0xe6cabc:0xd7ae68;
  if(cap>1){
    band(len/2,cap/2,.026,len,cap,.065,paint);
    band(len/2,.25,.1,len,.5,.22,0xa99b89);
    band(len/2,cap,.12,len+.08,.18,.32,ivory);
  }
  // Keep trims away from the inclined glass and both balcony reveals.
  if(i===0){
    for(const side of [-1,1]){
      const a=len/2+side*5.36;
      band(a,4.2,.11,.23,8.4,.24,ivory);
      for(const h of [1.65,6.2,10.75]){
        band(len/2+side*6.55,h,.09,1.1,1.46,.08,0x655951);
        band(len/2+side*6.55,h-.78,.16,1.32,.105,.3,ivory);
      }
    }
    band(len/2,8.42,.19,11.05,.21,.42,ivory);
    courtPaving(ring,level,quad,store,offset);
    const {wall,foot,top,half,sill,head,skew}=courtBay;
    const point=([a,h,c])=>[ex+dz*(a-atrium.opening)+dx*(c-atrium.lead-atrium.r),
      level+h-atrium.storey,ez-dx*(a-atrium.opening)+dz*(c-atrium.lead-atrium.r)];
    const [bx,,bz]=point(courtPoint(0,0));
    box(bx,level+sill/2,bz,.28,sill,2*half+.18,normal,0x686b6a);
    // The fixed outer steel ribs remain visible while the room streams.
    for(const side of [-1,1]){
      const z=side*half,edge=(t,k)=>point(courtPoint(t,z+k));
      const a=edge(0,-.085),c=edge(1,-.085),f=edge(1,.085),g=edge(0,.085);
      quad(a,c,f,g,iron);quad(g,f,c,a,iron);
    }
    if(store){
      const [cx,,cz]=point([wall-foot/2,0,0]);
      store.add(solid(cx+offset.x,cz+offset.z,foot/2+.13,half,normal,
        level+offset.y,level+offset.y+head,'smooth',{noGrip:true,
          sampleTop(px,pz){
            const a=px-offset.x-bx,c=pz-offset.z-bz;
            const inward=a*dz-c*dx-skew*(a*dx+c*dz);
            const t=Math.max(0,Math.min(1,inward/(foot-top)));
            return level+offset.y+sill+t*(head-sill);
          }}));
    }
  }else{
    // Ochre projecting wings, narrow bays and pale lintels. These are
    // shell details only. Do not register unmodeled rooms or new portals.
    const n=Math.max(2,Math.round(len/3.45)),spacing=len/n;
    for(let j=0;j<n;j++)for(let h=1.86;h+1.25<cap;h+=tower?4.55:3.56){
      const s=(j+.5)*spacing,w=Math.min(spacing*.56,1.58);
      band(s,h,.1,w,2.08,.07,0x51463d);
      band(s,h+.28,.149,w-.13,1.32,.04,0x657174);
      band(s,h-.39,.18,w,.077,.09,bronze);
      band(s,h+1.06,.16,w+.16,.14,.32,ivory);
      band(s,h-1.08,.15,w+.15,.12,.31,0xab9278);
    }
  }
  return true;
}

function courtPaving(ring,y,quad,store,offset){
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,y,a[2]+(b[2]-a[2])*t];
  const p=ring.map(([x,z])=>[x,y,z]);
  // Split the T into a stem and a crossbar. Both use the exact two
  // re-entrant corners, so no tile extends through a classroom wall.
  function tile(a,b,c,d,n,m){
    const point=(u,v)=>mix(mix(a,b,u/n),mix(d,c,u/n),v/m);
    for(let j=0;j<m;j++)for(let k=0;k<n;k++)
      quad(point(k,j),point(k+1,j),point(k+1,j+1),point(k,j+1),
        [0xd7cbbb,0xddd3c4,0xd9cfc2,0xd2c7b9][(k*7+j*3+k*j)%4]);
  }
  tile(p[0],p[1],p[2],p[7],10,9);
  const far=t=>mix(p[4],p[5],t);
  tile(p[2],p[3],p[4],far(.28),7,9);
  tile(p[7],p[2],far(.28),far(.67),10,9);
  tile(p[6],p[7],far(.67),p[5],8,9);
  if(!store)return;
  const footprint=(x,z)=>{
    x-=offset.x;z-=offset.z;
    let inside=false;
    for(let i=0,j=7;i<8;j=i++){
      const [a,b]=ring[i],[c,d]=ring[j];
      if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside;
    }
    return inside;
  };
  const center=far(.5);
  store.add(solid(center[0]+offset.x,center[2]+offset.z,40,40,0,
    offset.y+y-.24,offset.y+y,'smooth',{footprint,noGrip:true}));
}
