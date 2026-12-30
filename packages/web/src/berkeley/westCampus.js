// B1, the walk from the south bay of Wellman to the Valley Life Sciences lobby.
// https://www.berkeley.edu/map/wellman-hall/
// https://dac.berkeley.edu/wayfinding/campus-buildings/wellman-hall
// https://odac.berkeley.edu/wayfinding/campus-buildings/valley-life-sciences-building
// The site and roof planes use the campus survey. Bay counts away from the
// entrances, stair heights and trim sizes are visual estimates.
import {box as solid} from '../mechanics/climb/solids.js';
import {atrium,courtBay,courtPoint} from '../worlds/earth/regions/us/berkeley/campusVisitFit.js';
import {southeast,northeast,portals} from './vlsbCourt.js';
import {surveyRoof} from '../buildings/architecture/roofs/surveyRoof.js';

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

export function westCampus(b,{i,ring,sign,ground,box,tri,quad,signs,store,offset,valleyEntry}){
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
    if(w>.005&&h>.005)box(...point(a,y,d),w,h,t,angle,col,col===glass?'pane':undefined);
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
    const door={x:mx,z:mz,normal:angle,length,primary,glazedEntry:!valley};
    if(valley)door.y=lower;
    if(valley&&primary)Object.assign(door,{id:'cal-vlsb-north',gallery:'wallace-atrium',doorType:'sliding',valleyEntry});
    b.doors.push(door);
    if(primary)b.entry={...door,side,approach,id:valley?'cal-vlsb-north':'cal-wellman-north',evidence:'modeled facade'};
  }
  function panes(a,lo,hi,width,cols,rows,d=.36){
    if(hi-lo<.6)return;
    const mid=(lo+hi)/2;
    // ODAC California-side photograph shows recessed three-light
    // steel sashes. The subdivisions on the angled returns are estimated.
    const auditoriumReturn=valley&&((i>=8&&i<=10)||(i>=15&&i<=17))&&width>1.45;
    if(auditoriumReturn){
      rows=Math.max(3,Math.min(10,Math.round((hi-lo)/1.32)));
      for(const side of [-1,1]){
        block(a+side*(width/2+.09),mid,.28,.18,hi-lo+.28,.56,limestone);
        block(a+side*(width/2-.035),mid,.46,.07,hi-lo,.08,iron);
      }
      block(a,hi+.09,.28,width+.36,.18,.56,ivory);
      for(let j=3;j<rows;j+=3)block(a,lo+(hi-lo)*j/rows,.48,width,.105,.08,iron);
    }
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
          if(!b.arrivalDoor){doorway(a,y,w,2.91);entry(w,true,'North',10)}
          inscription('WELLMAN HALL',3.35,y+3.58,.64);
        }else panes(a,bottom+1.26,bottom+h*.35-.47,w,2,2);
        panes(a,bottom+h*.35+.37,top-1.68,w,2,4);
      }
    }
    return true;
  }

  const hall=i===1||i===20,east=i===12;
  const gate=hall||east;
  // The perimeter reverses at the south elevation. Measure along the
  // actual facade tangent instead of mirroring the southeast opening.
  const sideVertex=hall?ring[i===1?5:21]:null;
  const sideBay=hall?(sideVertex[0]-mx)*nz-(sideVertex[1]-mz)*nx:0;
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
      if(s*sideBay>0){
        const reach=Math.abs(sideBay);
        for(const [l,r] of [[end,reach-1.25],[reach+1.25,length/2]])
          block(s*(l+r)/2,bottom-.24,.15,r-l,.24,.49,ivory);
      }else block((length/2+end)/2,bottom-.24,.15,length/2-end,.24,.49,ivory);
      block(s*pitch/2,bottom-.24,.15,pitch-2*halfBay,.24,.49,ivory);
    }
  }else if(east){
    const wing=(length-bayWidth)/2;
    for(const s of [-1,1])block(s*(bayWidth+wing)/2,bottom-.24,.15,wing,.24,.49,ivory);
  }else block(0,bottom-.24,.15,length,.24,.49,ivory);

  if(gate){
    const w=east?7.1:15.36,apron=east?1.54:2.24;
    // Chan Shun's stair way 38939547 runs 4.67 m out from the door.
    // The ODAC California-side photo shows two rails and high stone cheeks.
    const steps=11,tread=east?(4.67-apron)/steps:.37,run=steps*tread;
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
        noGrip:true,stair:true,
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
      const d=apron+tread*(k+.5),height=lower-rise*(k+1);
      block(0,height-1.65,d,w,3.3,tread,shadow);
      block(0,height-.058,d,w+.08,.116,tread+.03,limestone);
    }
    if(east)for(const side of [-1,1]){
      const d=apron+run*.6,a=side*2.93;
      block(a,lower-1.13,d/2,1.23,2.68,d,limestone);
      block(a,lower+.25,d/2,1.27,.08,d+.05,ivory);
      contact(a,d/2,1.27,d,-Infinity,lower+.29);
    }
    const rails=east?[-.77,.77]:[-w*.46,-w*.157,w*.157,w*.46];
    for(const a of rails){
      for(const k of [0,3,6,9,steps])
        block(a,lower-k*rise+.4,apron+tread*k,.08,1.1,.08,iron);
      if(store){
        const [px,,pz]=point(a,0,apron+run/2),ox=px+offset.x,oz=pz+offset.z;
        store.add(solid(ox,oz,.044,run/2,angle,low+offset.y-.13,lower+offset.y+.95,'smooth',{
          noGrip:true,sampleTop(x,z){
            const t=.5+((x-ox)*nx+(z-oz)*nz)/run;
            return offset.y+.95+lower+(low-lower)*t;
          }
        }));
      }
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
    if(i===1){
      // OSM way 1034706080 runs 12 m from the northeast F2 door to
      // footway 1034706081. Tread count and landing depths are estimates.
      const a=-northeast.x,y=lower+atrium.storey-atrium.drop;
      const lip=2.35,end=12,heel=grade(a,end)+.024;
      const count=Math.max(3,Math.ceil((y-heel)/.165));
      const flight=Math.min(count*.365,end-lip-1.1),toe=lip+flight;
      const base=Math.max(heel,grade(a,toe)+.045);
      const level=d=>d<=lip?y:d<toe?y+(base-y)*(d-lip)/flight:
        base+(heel-base)*(d-toe)/(end-toe);
      const body=(d,h,depth)=>{
        block(a,h-.9,d,3.5,1.8,depth,shadow);
        block(a,h-.06,d,3.52,.12,depth+.009,limestone);
      };
      // Overlap the F2 floor by 2 cm, just as on the southeast landing.
      body((lip-.02)/2,y,lip+.02);
      for(let j=0;j<count;j++){
        const d=lip+(j+.5)*flight/count;
        body(d,level(d),flight/count);
        block(a,level(d)+.002,d-flight/count/2+.045,3.4,.004,.028,bronze);
      }
      const path=(side,d,offset=0)=>point(a+side*1.75,level(d)+offset,d);
      for(let j=0;j<5;j++){
        const u=toe+(end-toe)*j/5,v=toe+(end-toe)*(j+1)/5;
        quad(path(-1,u),path(-1,v),path(1,v),path(1,u),j%2?0xcac4b9:0xc4bfb6);
        for(const sign of [-1,1]){
          const l=sign>0?u:v,r=sign>0?v:u;
          quad(path(sign,l),path(sign,r),path(sign,r,-.38),path(sign,l,-.38),shadow);
        }
      }
      function support(x,width,start,finish,height){
        if(!store)return;
        const d=(start+finish)/2,[px,,pz]=point(x,0,d),ox=px+offset.x,oz=pz+offset.z;
        store.add(solid(ox,oz,width/2,(finish-start)/2,angle,-Infinity,y+offset.y+height,'smooth',{
          noGrip:true,stair:height===0,sampleTop(X,Z){return offset.y+height+level(d+(X-ox)*nx+(Z-oz)*nz)}
        }));
      }
      support(a,3.5,0,end,0);
      for(const side of [-1,1]){
        block(a+side*1.31,y+1.38,1.26,.20,2.76,.34,iron);
        contact(a+side*1.31,1.26,.20,.34,y,y+2.76);
        const x=a+side*1.58;
        support(x,.066,lip-.38,toe+.38,.94);
        for(const d of [lip-.38,lip,lip+flight/2,toe,toe+.38])
          block(x,level(d)+.43,d,.061,1.02,.061,iron);
        for(const [u,v] of [[lip-.38,lip],[lip,toe],[toe,toe+.38]])for(const h of [.55,.92]){
          const rail=(d,w)=>point(x+w,level(d)+h,d);
          quad(rail(u,-.04),rail(v,-.04),rail(v,.04),rail(u,.04),iron);
        }
      }
      block(a,y+2.875,1.3,2.8,.2,.38,iron);
    }
    if(i===20&&b.entry?.id==='cal-vlsb-north')southLanding(b.entry,ground,box,quad,store,offset);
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
      if(i===1){
        // Three north pairs, at -pitch, 0 and +pitch. Leave the full
        // 2.4 x 2.76 m clear for the gallery. Only the jambs are solid.
        const jamb=(w-2.4)/2;
        for(const side of [-1,1]){
          const post=a+side*(1.2+jamb/2);
          block(post,lower+1.38,.38,jamb,2.76,.68,bronze);
          contact(post,.38,jamb,.68,lower,lower+2.76);
        }
        block(a,lower+2.916,.38,w,.30,.68,iron);
      }else doorway(a,lower,w,3.12);
      panes(a,lower+3.41,head-.16,w,3,6);
      block(a,lower+3.22,.9,w+.42,.33,1.53,iron);
      if(east){
        // Deep diamond grille above the double doors. Keep the narrow
        // bronze horizontals behind it, as in ODAC's California elevation.
        for(let j=-3;j<=3;j++){
          const center=j*w/7;
          for(let row=0;row<6;row++){
            const step=(head-lower-3.78)/6,y=lower+3.55+step*row;
            for(const sign of [-1,1]){
              const lo=center-sign*(w/14-.01),hi=center+sign*(w/14-.01);
              quad(point(lo-.019,y,.595),point(lo+.019,y,.595),
                point(hi+.019,y+step,.595),point(hi-.019,y+step,.595),iron);
            }
          }
        }
      }else for(let row=0;row<4;row++){
        const y=lower+3.65+row*(head-lower-4)/4,h=(head-lower-4)/4;
        for(const s of [-1,1]){
          const line=(t,dy)=>point(a+s*t*w*.475,y+dy*h,.566);
          quad(line(0,0),line(.051,0),line(1,.5),line(.95,.5),bronze);
          quad(line(1,.5),line(.95,.5),line(0,1),line(.051,1),bronze);
        }
      }
    }else{
      // Both secondary entrances occupy what was a complete window bay.
      const sideDoor=hall&&Math.abs(a-sideBay)<w/2+1.5;
      const sill=sideDoor?b.entry.y+atrium.storey-atrium.drop+3.24:bottom;
      panes(a,Math.max(sill,grade(a)+.84),head-.25,w,3,hall?9:5);
      if(hall&&!sideDoor){
        block(a,bottom-.97,.31,.97,.96,.21,shadow);
        block(a,bottom-.97,.47,.74,.74,.18,limestone);
      }
    }
    if(hall)panes(a,head+1.61,top-.96,pitch*.55,2,2);
  }
  if(gate){
    for(let k=0;k<=(east?1:n);k++){
      const a=east?(k-.5)*4.76:(k-n*.5)*pitch;
      // The southeast survey vertex falls off the regular bay grid.
      // Terminate the adjacent projecting pier above the ramp opening.
      const overRamp=hall&&Math.abs(a-sideBay)<2.04;
      const base=overRamp?b.entry.y+atrium.storey-atrium.drop+3.12:lower+(Math.abs(a)<8?.04:1),rise=head-base;
      if(east){
        for(let j=0;j<18;j++){
          const angle=j*Math.PI/9,next=angle+Math.PI/9;
          const shaft=(t,y)=>point(a+.54*Math.cos(t),y,.62+.54*Math.sin(t));
          quad(shaft(angle,base),shaft(angle,head),shaft(next,head),shaft(next,base),
            j%2?0xd6d2c9:limestone);
        }
        block(a,lower+.068,.62,1.29,.136,1.29,limestone);
        for(const y of [base+.11,base+.28,head-.42,head-.23,head-.09])
          block(a,y,.62,1.24,.14,1.24,ivory);
        contact(a,.62,1.24,1.24,lower,head);
        continue;
      }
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
    // Leave the surveyed east court openings clear even before the
    // resident window shader is active. The same d positions drive
    // the lobby jambs, deck and sliding contacts.
    if(i===4){
      const near=-(x-ex)*dx-(z-ez)*dz,far=-(u-ex)*dx-(v-ez)*dz;
      const along=d=>len*(near-d)/(near-far);
      const face=(a,b)=>{
        band((a+b)/2,cap/2,.026,b-a,cap,.065,paint);
        band((a+b)/2,.25,.1,b-a,.5,.22,0xa99b89);
      };
      let start=0;
      for(const center of portals.map(along).sort((a,b)=>a-b)){
        face(start,center-1.2);
        if(cap>2.5)band(center,(cap+2.5)/2,.026,2.4,cap-2.5,.065,paint);
        start=center+1.2;
      }
      face(start,len);
    }else{
      band(len/2,cap/2,.026,len,cap,.065,paint);
      band(len/2,.25,.1,len,.5,.22,0xa99b89);
    }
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
      // Keep the east lobby, its curved bay and upper grid clear of the
      // decorative shell windows, including their projecting sills.
      if(i===4&&Math.abs(s-len/2)<(h<3?8.35:4.7)&&h<16)continue;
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
    // One bed per patch. Reveal a thin aggregate joint between paving
    // stones without adding contact edges or coplanar overlay geometry.
    const bed=([x,,z])=>[x,y-.006,z],joint=.005;
    quad(bed(a),bed(b),bed(c),bed(d),0x918a80);
    const tones=[0xd7cbbb,0xddd3c4,0xd9cfc2,0xd2c7b9,0xd9d1c7,0xd7ccbf,0xdbd2c8];
    for(let j=0;j<m;j++)for(let k=0;k<n;k++){
      const l=k+joint,r=k+1-joint,t=j+joint,b=j+1-joint;
      quad(point(l,t),point(r,t),point(r,b),point(l,b),tones[(k*11+j*3+k*j*5)%tones.length]);
    }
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

// OSM 9531601738. The stairs face south. The ramp returns east along
// the facade. Both approaches use one F2 datum and the live survey at foot.
function southLanding(entry,ground,box,quad,store,offset){
  const {normal}=entry,s=Math.sin(normal),c=Math.cos(normal);
  const {x,z}=southeast,y=entry.y+atrium.storey-atrium.drop;
  const point=(a,h,d)=>[entry.x-c*a-s*d,h,entry.z+s*a-c*d];
  const grade=(a,d)=>{const [u,,v]=point(a,0,d);return ground(u,v)};
  const block=(a,h,d,w,t,l,color)=>box(...point(a,h,d),w,t,l,normal,color);
  function deck(a,d,w,l,top){
    if(!store)return;
    const [u,,v]=point(a,0,d),ox=u+offset.x,oz=v+offset.z;
    store.add(solid(ox,oz,w/2,l/2,normal,-Infinity,y+offset.y,'smooth',{
      noGrip:true,sampleTop(X,Z){
        return offset.y+top(a-(X-ox)*c+(Z-oz)*s,d-(X-ox)*s-(Z-oz)*c);
      }}));
  }
  // Keep the ramp outside the projecting pier bases. The mapped
  // footway centreline falls inside their trim at this survey resolution.
  const d=z+2.45,half=.8,start=d+half,end=78.82,foot=grade(x,end)+.018;
  block(x,y-.63,(start+z)/2,3.4,1.26,start-z+.04,limestone);
  deck(x,(start+z)/2,3.4,start-z+.04,()=>y);
  for(const side of [-1,1]){
    block(x+side*1.31,y+1.38,z+1.26,.20,2.76,.34,iron);
    if(store){
      const [u,,v]=point(x+side*1.31,0,z+1.26);
      store.add(solid(u+offset.x,v+offset.z,.10,.17,normal,offset.y+y,offset.y+y+2.76,'wall'));
    }
  }
  block(x,y+2.875,z+1.3,2.8,.2,.38,iron);
  const count=Math.max(3,Math.ceil((y-foot)/.17)),tread=(end-start)/count;
  for(let i=0;i<count;i++){
    const h=y+(foot-y)*(i+1)/count,d=start+tread*(i+.5);
    block(x,h-.46,d,3.4,.92,tread,shadow);
    block(x,h-.052,d,3.42,.104,tread+.012,limestone);
  }
  deck(x,(start+end)/2,3.4,end-start,(_,d)=>y+(foot-y)*(d-start)/(end-start));
  const a=x+1.7,b=53.94,low=grade(b,d)+.025;
  const ramp=u=>y+(low-y)*(u-a)/(b-a);
  const face=(u,v,t=0)=>point(u,ramp(u)+t,v);
  quad(face(a,d-half),face(a,d+half),face(b,d+half),face(b,d-half),0xc3bdaf);
  deck((a+b)/2,d,b-a,2*half,ramp);
  for(const side of [-1,1]){
    const q=d+side*half;
    if(store){
      const [u,,v]=point((a+b)/2,0,q),ox=u+offset.x,oz=v+offset.z;
      store.add(solid(ox,oz,(b-a)/2,.028,normal,offset.y+Math.min(low,y)-.1,
        offset.y+Math.max(low,y)+.93,'smooth',{noGrip:true,
          sampleTop(X,Z){return offset.y+.93+ramp((a+b)/2-(X-ox)*c+(Z-oz)*s)}
        }));
    }
    quad(face(a,q),face(b,q),face(b,q,-.42),face(a,q,-.42),shadow);
    quad(face(a,q,-.42),face(b,q,-.42),face(b,q),face(a,q),shadow);
    for(let i=0;i<=8;i++){
      const u=a+(b-a)*i/8;
      block(u,ramp(u)+.44,q,.054,.95,.054,iron);
    }
    for(const h of [.52,.9])quad(face(a,q-.04,h),face(a,q+.04,h),face(b,q+.04,h),face(b,q-.04,h),iron);
    for(let i=0;i<=3;i++){
      const h=y+(foot-y)*i/3;
      block(x+side*1.58,h+.42,start+(end-start)*i/3,.064,1,.064,iron);
    }
    const u=x+side*1.58;
    quad(point(u-.045,y+.9,start),point(u-.045,foot+.9,end),
         point(u+.045,foot+.9,end),point(u+.045,y+.9,start),iron);
  }
}
