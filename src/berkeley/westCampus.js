// B1, the walk from the south bay of Wellman to the Valley Life Sciences lobby.
// https://www.berkeley.edu/map/wellman-hall/
// https://dac.berkeley.edu/wayfinding/campus-buildings/wellman-hall
// https://odac.berkeley.edu/wayfinding/campus-buildings/valley-life-sciences-building
// The site and roof planes use the campus survey. Bay counts away from the
// entrances, stair heights and trim sizes are visual estimates.
import {box as solid} from '../climb/solids.js';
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
  if(ring!==b.rim[0])return false;
  const valley=b.styleInfo.west==='valley';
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
    if(valley&&primary)Object.assign(door,{id:'cal-vlsb-north',gallery:'wallace-atrium',y:lower,doorType:'unknown'});
    b.doors.push(door);
    if(primary)b.entry={...door,side,approach,id:valley?'cal-vlsb-north':'cal-wellman-north',evidence:'modeled facade'};
  }
  function panes(a,lo,hi,width,cols,rows,d=.36){
    if(hi-lo<.6)return;
    const mid=(lo+hi)/2;
    block(a,mid,d-.125,width+.22,hi-lo+.25,.22,shadow);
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
  const lower=grade0+(gate&&store?1.82:.03),head=top-(hall?5.28:1.6);
  const bottom=gate?lower+1.66:Math.max(grade0+1.78,head-13.65);
  block(0,top-.25,.18,length+.24,.35,.75,ivory);
  block(0,head+.44,.21,length,.87,.55,limestone);
  block(0,head+1.11,.28,length+.25,.23,.97,ivory);
  block(0,bottom-.24,.15,length,.24,.49,ivory);

  if(gate){
    const w=east?7.1:15.36,apron=east?1.54:2.24;
    if(store){
      const steps=11,run=steps*.37;
      const low=Math.max(grade(-w/2,apron+run),grade(0,apron+run),grade(w/2,apron+run));
      const rise=(lower-low)/steps;
      block(0,lower-1.69,apron/2,w,3.38,apron,limestone);
      if(i===1){
        // VLSB north. One continuous support includes the landing so the
        // player's radius cannot catch a higher contact at the top tread.
        // Follow the last nosing while the foot still overlaps the stone.
        const toe=apron+run,release=.24,span=toe+release,[px,,pz]=point(0,0,span/2);
        const ox=mx+offset.x,oz=mz+offset.z,top=lower+offset.y;
        store.add(solid(px+offset.x,pz+offset.z,w/2,span/2,angle,-Infinity,top,'wall',{
          noGrip:true,
          sampleTop(x,z){
            const d=(x-ox)*nx+(z-oz)*nz;
            if(d>toe){
              const a=(x-ox)*nz-(z-oz)*nx;
              const path=grade(a,d);
              return offset.y+low+(path-low)*Math.min(1,(d-toe)/release);
            }
            return top-(lower-low)*Math.min(1,Math.max(0,(d-apron)/run));
          }
        }));
      }else contact(0,apron/2,w,apron,-Infinity,lower);
      for(let k=0;k<steps;k++){
        const d=apron+.37*(k+.5),height=lower-rise*(k+1);
        block(0,height-1.65,d,w,3.3,.37,shadow);
        block(0,height-.058,d,w+.08,.116,.4,limestone);
        if(i!==1)contact(0,d,w,.37,-Infinity,height);
      }
      for(const a of [-w*.46,-w*.157,w*.157,w*.46]){
        for(const k of [0,3,6,9,steps])
          block(a,lower-k*rise+.4,apron+.37*k,.08,1.1,.08,iron);
        for(const delta of [0,.09])
          quad(point(a-.043,lower+.95-delta,apron),point(a-.043,low+.95-delta,apron+run),
            point(a+.043,low+.95-delta,apron+run),point(a+.043,lower+.95-delta,apron),iron);
      }
    }
    entry(w,i===1,east?'East':i===1?'North':'South',15);
    inscription(east?'CHAN SHUN AUDITORIUM':'T H E   L I F E   S C I E N C E S',east?4.35:17.2,head+.48,.53);
  }
  // Long steel windows with a second row of attic lights. Keep the portals
  // aligned through every story and leave a clear passage between the piers.
  for(let j=0;j<n;j++){
    const a=(j-(n-1)/2)*pitch,door=gate&&Math.abs(j-(n-1)/2)<=1;
    const w=east?3.26:Math.min(3.18,pitch*.64);
    if(door){
      doorway(a,lower,w,3.12);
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
