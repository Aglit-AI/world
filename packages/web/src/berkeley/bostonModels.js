import * as T from 'three';
import {carvedStone as sculpture,reliefFinish} from './carvedStone.js';

// Boston gives the 1965 Freedom Plaza area as 6,000 ft². Use the same
// 48-sided boundary for the pavement mask and the outer granite edging.
// The joints, grades and bench extents are estimates from the aerial view.
const plazaRadius=Math.sqrt(6000*.3048**2/Math.PI);
function rim(i,r=plazaRadius){
  const t=Math.PI*i/24;
  return [r*Math.sin(t),r*Math.cos(t)];
}
// The west side of the hexagon is an open threshold. The court
// replaces the generated lawn here, leaving the adjoining path intact.
const navyYardCourt=Array.from({length:6},(_,i)=>{
  const angle=-1.6088+(i+.5)*Math.PI/3,reach=3.704/Math.cos(Math.PI/6);
  return [reach*Math.sin(angle),reach*Math.cos(angle)];
});
const erikssonRim=[[-6.77,.7],[-6.44,-.43],[-4.33,-1.49],[-.62,-2.62],[1.58,-2.64],[3.93,-2.34],[6.1,-1.68],[6.77,-.6],[6.79,.37],[6.24,1.37],[4.32,2.24],[2.44,2.8],[.63,3.19],[-1.75,3.17],[-3.66,2.86],[-5.44,2.52],[-6.44,1.87]];
const erikssonBed=erikssonRim.map(([x,z])=>[x*1.035,.25+(z-.25)*1.076]);
// Patrick Collins Memorial on Commonwealth Avenue. The three concrete
// seats (OSM nodes 7721690662–64) belong to the same open court. The
// middle map pin falls inside the surveyed plinth. In the 2021 points
// the rear seat runs 3.45 m behind the bust, with returns at about ±6.1 m.
const collinsBearing=1.92;
function collinsSeats(){
  const rows=[];
  for(let j=-10;j<=14;j++){
    const end=j<0?-1:j>4?1:0;
    const angle=(j<0?j:j>4?j-4:0)*.248;
    const x=end?end*2.82+3.29*Math.sin(angle):(j-2)*1.41;
    const z=-3.45*Math.cos(angle);
    rows.push([x,z,-Math.sin(angle),Math.cos(angle)]);
  }
  return rows;
}
function collinsOutline(){
  const c=Math.cos(collinsBearing),s=Math.sin(collinsBearing);
  return collinsSeats().map(([x,z,n,m])=>{
    x-=.34*n;z-=.34*m;
    return [x*c+z*s,z*c-x*s];
  });
}
function collinsCourt(g,x,z,parent,offset,addBench){
  const {frame,grade,face,contact,point}=g;
  frame(0,0,collinsBearing);
  const seats=collinsSeats(),rim=[];
  const profile=[[-.32,-.12],[-.32,.106],[-.254,.169],[-.254,.384],
    [-.313,.407],[-.334,.48],[-.286,.518],[.286,.518],[.33,.481],
    [.309,.408],[.25,.385],[.25,.16],[.32,.106],[.32,-.12]];
  const finish=[0x9f9487,0xb1a798,0xada597,0x918678,0xb2a89a,0xc3baad,0xcac1b5,
    0xc1b5a6,0xb1a797,0x968a7b,0xa99e8e,0xbbb1a3,0x9e9588];
  const rows=seats.map(([a,b,n,m])=>{
    const y=grade(a,b);
    rim.push([a,b]);
    return profile.map(([d,h])=>[a+d*n,y+h,b+d*m]);
  });
  const matrix=new T.Matrix4(),scale=new T.Vector3();
  for(let j=1;j<seats.length;j++){
    const p=rows[j-1],q=rows[j];
    for(let i=1;i<profile.length;i++)
      face([p[i-1],p[i],q[i],q[i-1]],i===7&&j%3===0?0xc5bcaf:finish[i-1]);
    // Each short chord has its own solid and seat. They point into the
    // court, with no chord closing the open side across the approach.
    const [a,b]=seats[j-1],[u,v]=seats[j],cx=(a+u)/2,cz=(b+v)/2;
    const span=Math.hypot(u-a,v-b),t=Math.atan2(b-v,u-a);
    const top=(p[6][1]+q[6][1])*.5;
    contact(cx,cz,span,.595,top,t);
    if(addBench){
      const [east,,south]=point(cx,0,cz);
      matrix.makeRotationY(t+collinsBearing).scale(scale.set(span/2.78,.9,1));
      matrix.setPosition(x+east,g.base+top-.468,z+south);
      addBench(parent,matrix,offset);
    }
  }
  // Fill both cut ends in horizontal courses.
  for(const j of [0,rows.length-1]){
    const p=rows[j];
    for(let i=0;i<6;i++){
      const cap=[p[i],p[i+1],p[12-i],p[13-i]];
      face(j?cap:cap.reverse(),0xb2a99a);
    }
  }
  // Match the grass mask and follow the loaded path at the open edge.
  const [u,v]=rim.at(-1),[a,b]=rim[0];
  for(let j=1;j<10;j++)rim.push([u+(a-u)*j/10,v+(b-v)*j/10]);
  const course=(r,h)=>[r[0]*h,grade(r[0]*h,r[1]*h)+.116,r[1]*h];
  for(let j=0;j<rim.length;j++){
    const p=rim[j],q=rim[(j+1)%rim.length];
    face([course(p,0),course(q,.25),course(p,.25)],0xbab1a5);
    for(let i=1;i<4;i++)
      face([course(p,i/4),course(q,i/4),course(q,(i+1)/4),course(p,(i+1)/4)],
        [0xbab1a5,0xbcb3a7,0xb7afa2,0xb9afa4][(i+j)%4]);
    if(j>=24){
      const c=course(p,1),d=course(q,1);
      face([c,d,[d[0],d[1]-.166,d[2]],[c[0],c[1]-.166,c[2]]],0xa69a8d);
    }
  }
}

boston.pavingOutline=id=>id==='boston-collins'?collinsOutline():id==='boston-garden-remembrance'?Array.from({length:48},(_,i)=>{
  const t=i*Math.PI/24;
  return [3.35*Math.sin(t),3.5*Math.cos(t)-.094];
}):id==='boston-eriksson'?erikssonBed:id==='boston-korean-war'?navyYardCourt:
  id==='boston-embrace'?Array.from({length:48},(_,i)=>rim(i)):undefined;

// Fit the slab once when the street mounts. Sample both ends and the
// middle of every edge. Use the same datum for contact and visible stone.
function courtGround(x,z,ground){
  const center=ground(x,z);
  let top=center;
  for(let i=0;i<6;i++){
    const [a,b]=navyYardCourt[i],[c,d]=navyYardCourt[(i+1)%6];
    top=Math.max(top,ground(x+a,z+b),ground(x+(a+c)*.5,z+(b+d)*.5));
  }
  // Keep the western lip low enough to walk over from the sidewalk.
  const west=ground(x-3.701,z-.141);
  const level=Math.max(center,Math.min(top+.024,west+.20));
  return (u,v)=>u===x&&v===z?level:ground(u,v);
}

function freedomPlaza(g){
  const {frame,grade,face,block,contact}=g;
  frame();
  // Diamond joints turn with the walk. Clip only stones touching the
  // perimeter, sampling terrain at the corners instead of one large slab.
  const colors=[0x716d70,0x8b8787,0x746f71,0x807b7c,0x686569,0x958f8d];
  const R=plazaRadius-.38;
  const stone=(x,z)=>[x,grade(x,z)+.073,z];
  const diamond=(i,j)=>[(i-j)*.495,(i+j)*.496];
  const boundary=Array.from({length:48},(_,i)=>rim(i+.5,1));
  const limit=R*Math.cos(Math.PI/48);
  for(let i=-19;i<19;i++)for(let j=-19;j<19;j++){
    const d=Math.hypot(...diamond(i+.5,j+.5));
    if(d>R+.5)continue;
    let path=[diamond(i,j),diamond(i,j+1),diamond(i+1,j+1),diamond(i+1,j)];
    if(d>limit-.5){
      for(const [nx,nz] of boundary){
        if(!path.length)break;
        const out=[];
        let a=path[path.length-1],da=a[0]*nx+a[1]*nz-limit;
        for(const b of path){
          const db=b[0]*nx+b[1]*nz-limit;
          if((da<=0)!==(db<=0)){
            const t=da/(da-db);
            out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
          }
          if(db<=0)out.push(b);
          a=b;da=db;
        }
        path=out;
      }
    }
    const n=((i+20)*37+(j+20)*13+(i*j)%7);
    if(path.length>=3)face(path.map(([x,z])=>stone(x,z)),colors[n%6]);
  }
  for(let i=0;i<48;i++){
    const a=stone(...rim(i,R)),b=stone(...rim(i+1,R)),c=stone(...rim(i+1)),d=stone(...rim(i));
    face([a,d,c,b],i%2?0xa6a0a0:0x9d9796);
    face([d,[d[0],d[1]-.16,d[2]],[c[0],c[1]-.16,c[2]],c],0x676367);
  }
  // Low broken arcs. Each physical seat has its own narrow contact.
  // The two open gaps and the diagonal through route have no collider.
  const step=Math.PI/24,rad=plazaRadius-.76,span=2*rad*Math.tan(step/2);
  for(let i=-7;i<=18;i++){
    if(i>=5&&i<=10)continue;
    const t=i*step,[x,z]=rim(i,rad),y=grade(x,z);
    const height=i>=-5&&i<2?.89:.49;
    block(x,y+height/2,z,span-.018,height,.57,0x777478,t);
    block(x,y+height,z,span-.008,.081,.61,0xb9b4af,t);
    contact(x,z,span-.018,.59,y+height+.04,t);
  }
}

export function boston({id,x,z,work},ground,{box,quad,tri,parent,addBench},store,offset){
  if(store&&id==='boston-korean-war')ground=courtGround(x,z,ground);
  const g=sculpture(x,z,ground,store,offset);
  const {frame,grade,contact,block,beam,oval}=g;
  const bronze=0x584a39, light=0x776148, dark=0x352f28, seam=0x282620;
  const egg=(x,y,z,a,b,c,col=bronze,lean=0,pitch=0)=>oval(x,y,z,a,b,c,col,lean,pitch,7);
  const rod=(p,q,r,c=bronze,end=r)=>beam(p,q,r,c,end,7);
  function course(y,h,w,d,color){
    block(0,y+h/2,0,w,h,d,color);
  }
  function steps(h,w,d,c){
    const low=Math.min(-.13,grade(-w/2,-d/2)-.04,grade(w/2,d/2)-.04,grade(-w/2,d/2)-.04,grade(w/2,-d/2)-.04);
    course(low,.1*h-low,w*1.32,d*1.32,0x968d83);
    course(.1*h,.081*h,w*1.14,d*1.14,c);
    course(.181*h,.077*h,w,d,0x978f87);
    course(.258*h,.635*h,.86*w,.86*d,c);
    course(.893*h,.037*h,.93*w,.93*d,0x93897d);
    course(.93*h,.07*h,w,d,c);
    contact(0,0,w*1.32,d*1.32,.1*h);contact(0,0,w*1.14,d*1.14,h);
  }
  function palm(p,q){
    rod(p,q,.056,light,.047);
    const [a,y,b]=q;
    for(let j=0;j<4;j++){
      const u=a+(j-1.5)*.021;
      rod([u,y,b],[u+.3*(a-p[0]),y-.054,b+.016],.011,light,.008);
    }
    rod([a,y+.033,b+.033],[a-.047,y-.015,b+.05],.017,bronze,.012);
  }
  function bust(a,y,b,k,beard,hair){
    const part=(x,v,z,w,h,d,c,lean=0)=>egg(a+x*k,y+v*k,b+z*k,w*k,h*k,d*k,c,lean);
    part(0,-.185,-.01,.116,.145,.105,dark);
    part(0,0,0,.153,.204,.152,bronze);
    part(.007,-.114,.056,.111,.097,.111,bronze);
    part(.01,-.029,.152,.031,.055,.042,light);
    part(0,-.105,.163,.052,.01,.011,dark);
    if(hair)part(0,.149,-.038,.169,.058+hair*.37,.151,dark,-.17);
    for(const s of [-1,1]){
      part(s*.144,-.033,.009,.028,.047,.033,light);
      part(s*.064,.016,.133,.037,.013,.02,seam);
      part(s*.061,.047,.136,.058,.016,.02,light,.17*s);
      part(s*.129,.021,-.06,.047,.092+hair*.28,.084,dark);
      for(let i=0;i<3;i++)part(s*.104,.098-i*.059,-.108,.057,.049,.071,bronze);
    }
    if(beard)for(let i=-2;i<=2;i++){
      const d=beard*(1-.116*Math.abs(i));
      part(i*.039,-.092-d/2,.125,.043,.056+d/2,.049,beard>.2?light:dark,i*.062);
    }
  }
  function stepsMall(h,w,d,c){
    const low=Math.min(-.12,...[-1,1].flatMap(i=>[-1,1].map(j=>grade(i*w/2,j*d/2)-.05)));
    course(low,h*.096-low,w,d,c);
    course(h*.096,h*.085,w*.94,d*.94,0x93877b);
    course(h*.181,h*.079,w*.91,d*.91,c);
    course(h*.26,h*.63,w*.87,d*.87,c);
    course(h*.89,h*.038,w*.92,d*.92,0x897f72);
    course(h*.928,h*.072,w,d,c);
    contact(0,0,w,d,h);
  }
  // Four separate Esplanade castings. All dimensions in metres.
  function esplanadeKit(){
    const {sin,cos,PI}=Math;
    const glint=0x88735b,shadow=0x352f29;
    function seam(rows,c,n=13,fold=0){
      const p=(i,t)=>{
        const [y,a,b,w,d]=rows[i],k=1+fold*(sin(6*t+i*.43)+.48*cos(9*t+.3*i));
        return [a+w*k*sin(t),y+fold*.047*cos(3*t+i),b+d*k*cos(t)];
      };
      g.grid(n,rows.length-1,(u,v)=>p(Math.round(v*(rows.length-1)),u*2*PI),c);
      for(const i of [0,rows.length-1]){
        const rim=Array.from({length:n},(_,j)=>p(i,j*PI*2/n));
        g.face(i?rim:rim.reverse(),c);
      }
    }
    function boot(x,y,z,s){
      seam([[y,x,z+.054,.078,.169],[y+.024,x,z+.055,.085,.182],
        [y+.042,x,z+.055,.082,.176],[y+.076,x,z+.023,.073,.142],
        [y+.123,x,z-.014,.068,.089],[y+.157,x,z-.019,.064,.069]],dark,11);
      for(let i=0;i<3;i++)rod([x-.044,y+.07+i*.011,z+.124-i*.019],
        [x+.043,y+.071+i*.011,z+.126-i*.019],.006,light);
      block(x+s*.005,y+.012,z-.061,.127,.03,.081,shadow);
    }
    function leg(x,y,z,a,top,pleats){
      const knee=y+(top-y)*.49;
      seam([[y+.10,x,z-.01,.078,.083],[y+.151,x,z,.098,.101],
        [y+.209,x-.009,z-.021,.086,.094],[knee-.108,x,z-.02,.117,.121],
        [knee-.042,x+.011,z,.101,.104],[knee,x,z+.019,.119,.115],
        [knee+.061,x,z,.106,.126],[top-.24,a,z*.62,.138,.151],
        [top,a,z*.38,.146,.157]],bronze,14,pleats);
    }
    function face(a,y,b,hair){
      const p=(dx,dy,dz)=>[a+dx,y+dy,b+dz];
      seam([[y-.31,a,b-.033,.101,.10],[y-.161,a,b-.012,.089,.096],
        [y-.131,a,b+.021,.083,.101],[y-.065,a,b+.006,.115,.117],
        [y+.05,a,b,.129,.128],[y+.13,a,b-.015,.115,.114],
        [y+.18,a,b-.019,.069,.082],[y+.188,a,b-.019,.034,.037]],bronze,14);
      for(const s of [-1,1]){
        egg(...p(s*.121,-.015,-.012),.023,.044,.03);
        egg(...p(s*.05,.016,.115),.028,.009,.008,seamColor);
        rod(p(s*.017,.041,.134),p(s*.101,.051,.079),.014,light,.009);
        g.face([p(.024*s,-.036,.144),p(.09*s,-.007,.104),p(.096*s,-.056,.067),p(.039*s,-.088,.113)],light);
      }
      rod(p(0,.046,.12),p(0,-.04,.153),.013,light,.022);
      rod(p(-.04,-.084,.116),p(.04,-.082,.118),.009,dark);
      egg(...p(0,-.123,.097),.052,.033,.035);
      if(hair)for(let i=0;i<7;i++){
        const u=(i-3)*.031;
        egg(...p(u,.142-.032*(u/.11)**2,-.023),.041,.053,.108,dark,.36);
      }
    }
    const seamColor=0x251f19;
    function arm(p,q,r,w=.091){
      beam(p,q,w,bronze,w*.83,10);
      egg(...q,w*.91,w*.92,w*.91);
      beam(q,r,w*.884,bronze,w*.724,10);
      for(const t of [.14,.265,.9]){
        const at=u=>q.map((x,j)=>x+(r[j]-x)*u);
        beam(at(t),at(t+.082),w*(.98-.202*t),light,w*(.881-.192*t),9);
      }
    }
    function lapels(a,y,z){
      for(const s of [-1,1]){
        const p=(x,v,b)=>[a+s*x,y+v,z+b];
        g.face([p(.092,.022,-.051),p(.224,-.073,-.073),p(.138,-.107,-.017),p(.029,-.175,.012)],light);
        g.face([p(.145,-.087,-.017),p(.224,-.114,-.047),p(.039,-.416,.022),p(.034,-.16,.026)],bronze);
        g.face([p(0,0,0),p(.092,.036,-.028),p(.056,-.116,.012)],glint);
      }
      g.face([[a,y-.011,z+.008],[a+.034,y-.055,z+.015],[a,y-.224,z+.021],[a-.034,y-.057,z+.019]],dark);
    }
    function relief(a,y,z,w,h,c){
      g.face([[a-w*.5,y,z],[a+w*.5,y,z],[a+w*.5,y+h,z],[a-w*.5,y+h,z]],c);
    }
    return {seam,boot,leg,face,arm,lapels,relief,glint};
  }
  if(id==='boston-charles-sumner'){
    frame(0,0,.285);
    const {sweep,head}=gardenCast(g),{stone,letters,footing}=portraitStone(g);
    const rock=0xbdbab1,edge=0xcac6bd,lip=0x9c988e,incised=0x6c675d;
    const coat=0x564839,fold=0x645442,shade=0x392f28,rub=0x836d51,cuff=0x71604a;
    // The broad roll at the foot contracts into a tall, gently tapering
    // die. Its upper edge steps straight in beneath the bronze plate.
    const lo=footing(1.04,.94,.036);
    stone([[lo,1.04,.94,.036],[.146,1.04,.94,.036,rock],[.184,1.011,.916,.028,edge],
      [.222,.936,.841,.026,rock],[.241,.914,.826,.022,lip],[.257,.904,.818,.027,lip],
      [.282,.944,.848,.032,rock],[.315,.955,.854,.032,edge],[.349,.946,.839,.027,rock],
      [.384,.919,.817,.019,edge],[.401,.881,.777,.014,lip],[.443,.852,.752,.015,rock],
      [.51,.813,.713,.012,rock],[.622,.789,.701,.011,edge],[.739,.779,.694,.011,rock],
      [1.976,.741,.653,.011,rock],[1.991,.737,.651,.011,edge],[1.991,.694,.611,.011,lip],
      [2.302,.694,.611,.011,rock],[2.317,.686,.605,.011,edge]]);
    letters('SUMNER',0,1.244,.967,.159,(a,y)=>[a,y,.697-(y-.739)*.033],incised);
    contact(0,0,2.08,1.88,.184);
    contact(0,0,1.813,1.627,.418,0,.184);
    contact(0,0,1.57,1.382,2.32,0,.418);
    contact(0,0,1.12,1.07,5.16,0,2.32);
    stone([[2.316,.49,.496,.025],[2.354,.49,.496,.025,shade],[2.38,.501,.506,.026,fold],
      [2.495,.501,.506,.024,coat],[2.519,.513,.514,.032,fold],[2.545,.511,.511,.026,shade]]);
    // A mantle spills over a low support just beneath the open hand.
    block(-.321,2.958,-.272,.288,.82,.286,shade);
    sweep([[-.281,2.597,-.293,.199,.167],[-.344,3.102,-.241,.178,.196],[-.317,3.402,-.258,.183,.203],[-.315,3.497,-.223,.112,.15]],coat);
    for(let i=0;i<8;i++){
      const u=i/7,v=Math.sin(i*2.381),x=-.488+.371*u;
      sweep([[x,2.557,-.156+.125*v,.041],[x-.016,2.653+.047*v,-.164+.103*v,.051],
        [x-.058,2.973,-.152+.054*v,.039],[x-.022,3.224,-.117+.036*v,.049],
        [x,3.433,-.095,.04],[x+.038,3.491,-.203,.043],[x+.056,3.422,-.407,.053],
        [x-.003,3.274,-.437,.039],[x-.054,2.804+.185*v,-.425,.026]],i%3?coat:fold,6);
    }
    // A forward right shoe and bent knee, under the raised coat hem.
    for(const t of [-1,1]){
      const lead=t<0,x=lead?-.223:.203,z=lead?.173:-.16;
      const forward=lead?.318:.278;
      const toe=[x+t*.105,2.606,z+forward];
      sweep([[x,2.612,z-.105,.095,.057],[x,2.626,z,.128,.084],[x+t*.032,2.623,z+.121,.127,.068],[x+t*.084,2.61,z+forward-.057,.111,.051],[...toe,.062,.036]],shade,10);
      sweep([[x,2.575,z-.117,.086,.028],[x,2.574,z,.129,.032],[x+t*.057,2.573,z+.168,.124,.028],[x+t*.098,2.571,z+forward-.027,.104,.027],[x+t*.114,2.572,z+forward,.058,.021]],seam,8);
      const knee=lead?.202:-.103;
      sweep([[x,2.59,z,.141,.135],[x,2.692,z+.023,.144,.166],[x+.014,2.758,z,.112,.12],[x,2.819,z-.004,.136,.143],
        [x*.97,2.933,z,.128,.135],[x*.96,3.129,knee-.03,.139,.148],[x*.93,3.316,knee,.148,.151],
        [x*.896,3.425,knee+.014,.154,.169],[x*.84,3.505,knee-.019,.156,.163],[t*.161,3.82,-.029,.181,.175]],coat,12);
      for(const j of [-1,1]){
        const h=2.767+j*.093;
        sweep([[x-.113,h-j*.048,z+.046,.009],[x-.066,h-j*.02,z+.126,.021],[x+.067,h+j*.033,z+.12,.017],[x+.114,h+j*.068,z+.049,.006]],fold,5);
      }
      sweep([[x-.105,2.629,z+.124,.009],[x-.039,2.685,z+.176,.021],[x+.093,2.671,z+.125,.013]],cuff,6);
    }
    // Reproduce the lifted hem over the knee, curved side panels and
    // split down the front without a rigid board between the legs.
    const rings=[[3.388,.392,.281,0],[3.425,.392,.282,0],[3.705,.368,.275,-.029],[4.072,.319,.226,-.02],
      [4.19,.316,.221,-.016],[4.408,.371,.219,-.026],[4.588,.356,.18,-.028],[4.706,.143,.118,-.009]];
    function panel(j,t,extra=0){
      const [y,w,d,b]=rings[j],c=Math.cos(t),a=Math.sin(t);
      const r=.008*Math.sin(t*7)+extra;
      return [a*(w+r),y+(j<2?.103*Math.max(0,-a)*Math.max(0,c):0),b+(d+r)*c+(j<3?.098*Math.max(0,-a)*Math.max(0,c):0)];
    }
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16-.217,b=a+Math.PI/16;
      for(let j=1;j<rings.length;j++)g.face([panel(j-1,a),panel(j-1,b),panel(j,b),panel(j,a)],j===1?shade:i%8===0?fold:coat);
      g.face([panel(0,b),panel(0,a),[0,3.63,-.038]],shade);
    }
    for(const t of [-.217,-.16,3.043,3.111])sweep(rings.slice(0,5).map((_,i)=>[...panel(i,t,.007),.009]),t===-.217?shade:fold,5);
    for(const t of [-1,1]){
      sweep([[t*.212,4.599,.116,.024],[t*.18,4.554,.168,.061,.031],[t*.146,4.453,.202,.051,.031],[t*.052,4.271,.238,.027],[t*.004,4.166,.207,.011]],fold);
      g.face([[t*.078,4.613,.176],[t*.218,4.548,.173],[t*.158,4.521,.205],[t*.033,4.286,.238]],cuff);
      sweep([[t*.276,4.491,-.142,.011],[t*.179,4.374,-.213,.014],[t*.033,4.16,-.233,.026],[t*.186,3.925,-.251,.012]],fold,5);
    }
    for(let j=0;j<3;j++)egg(.015,4.11+j*.137,.209,.025,.025,.015,cuff);
    // His right arm hangs almost straight. The fingertips curve
    // back above the folds instead of lying in a flat, splayed fan.
    sweep([[-.234,4.601,-.013,.059],[-.318,4.488,-.041,.105],[-.345,4.299,-.031,.095],
      [-.362,4.185,-.028,.104],[-.392,4.116,-.013,.088],[-.391,4.048,.028,.1],
      [-.433,3.952,.069,.093],[-.498,3.809,.109,.077]],coat,11);
    sweep([[-.481,3.848,.099,.079],[-.501,3.806,.112,.084],[-.506,3.791,.118,.068]],fold,10);
    for(let i=0;i<3;i++){
      const h=4.055+i*.066;
      sweep([[-.469+.018*i,h-.037,.036,.007],[-.404+.012*i,h+.007,.098-.013*i,.021],[-.327,h+.043,.052,.009]],fold,5);
    }
    sweep([[-.499,3.82,.099,.056],[-.527,3.759,.146,.059],[-.587,3.717,.16,.07,.038],[-.613,3.668,.161,.053,.03]],cuff,8);
    for(let i=0;i<4;i++){
      const x=-.636+.029*i,z=.121+.028*i,h=3.586+.013*Math.abs(i-1);
      sweep([[x+.031,3.712,z,.019],[x-.009,3.645,z+.009,.018],[x-.018,h,z+.017,.015],[x+.009,h-.019,z+.029,.01]],rub,6);
    }
    sweep([[-.541,3.767,.174,.019],[-.56,3.727,.211,.024],[-.589,3.672,.247,.013]],cuff,6);
    // Lift the elbow forward from the breast so the descending roll
    // and the hand gripping it both read from below on Boylston Path.
    sweep([[.227,4.571,-.023,.067],[.318,4.491,.004,.119],[.383,4.341,.036,.11],[.425,4.219,.108,.109],
      [.419,4.183,.179,.111],[.353,4.191,.24,.12],[.26,4.227,.287,.112],[.155,4.268,.331,.083]],coat,11);
    sweep([[.213,4.242,.316,.094],[.183,4.255,.332,.112],[.156,4.277,.339,.106],[.141,4.286,.347,.081]],fold,10);
    sweep([[.147,4.28,.341,.081],[.122,4.284,.352,.076]],cuff);
    for(let j=0;j<3;j++){
      const x=.287+j*.048;
      sweep([[x-.036,4.302,.278,.005],[x+.023,4.218,.336-j*.03,.013],[x+.027,4.133,.283-j*.022,.009]],fold,5);
    }
    const start=[-.199,4.476,.321],end=[.158,4.043,.365];
    beam(start,end,.066,rub,.069,13);
    beam([.147,4.054,.364],[.16,4.04,.366],.055,shade,.053,12);
    beam([.152,4.048,.364],[.163,4.037,.366],.031,fold,.028,10);
    const page=(i,j)=>[-.188+.337*i-.076*j,4.457-.432*i-.085*j+.02*Math.sin(i*6)*j,.332+.056*i+.06*j*j];
    g.grid(10,3,page,cuff);
    sweep(Array.from({length:10},(_,i)=>[...page(i/9,1),.009]),rub,5);
    sweep([[.15,4.272,.337,.061],[.077,4.287,.354,.078,.063],[.02,4.297,.383,.069,.046],[-.027,4.287,.411,.046,.041]],fold,9);
    for(let i=0;i<4;i++){
      const x=-.096+.03*i,y=4.344-.036*i;
      sweep([[x+.114,y+.041,.386,.019],[x+.056,y+.037,.439,.023],[x+.002,y+.011,.46,.02],[x-.032,y-.036,.441,.016],[x-.037,y-.061,.408,.009]],i%2?rub:cuff,7);
    }
    sweep([[.098,4.32,.349,.028],[.031,4.38,.349,.025],[-.061,4.386,.321,.018]],cuff,6);
    // Starched collar, small bow, side whiskers and turned head.
    sweep([[0,4.55,0,.143],[0,4.713,.014,.135],[.012,4.863,.036,.11]],coat);
    sweep([[0,4.645,.011,.162],[.002,4.689,.007,.141],[.002,4.75,.014,.136]],cuff,12);
    for(const t of [-1,1]){
      egg(t*.065,4.652,.164,.054,.038,.021,shade,t*.236);
      rod([t*.021,4.643,.171],[t*.098,4.662,.175],.014,cuff,.02);
    }
    egg(0,4.652,.187,.031,.033,.021,fold);
    const curls=head(.013,4.966,.032,.19,.383,-.065,fold,shade,rub,shade,1);
    for(const s of [-1,1]){
      curls([[s*.693,.303,.375,.091],[s*.718,.037,.402,.137],[s*.694,-.216,.421,.12],[s*.647,-.39,.45,.064]],coat,7);
      for(let j=0;j<3;j++)curls([[s*.486,.593-j*.068,.403,.09],[s*.713,.561-j*.084,.421,.141],[s*.808,.414-j*.113,.263,.143],[s*.682,.388-j*.108,.224,.064]],fold);
    }
  }else if(id==='boston-triton-babies'){
    // OSM way 824375435, rounded local offsets from the central monument.
    const rim=[[-3.2,3.1],[-4,1.9],[-4.4,.5],[-4.3,-.9],[-2.2,-1],[-1.9,-1.5],[-2.9,-3.3],[-1.7,-4.1],[-.2,-4.5],[1.3,-4.4],[1.2,-2.2],[1.8,-1.8],[3.6,-3],[4.2,-2.3],[4.6,-.8],[4.6,.3],[2.7,.7],[2.4,1.5],[3.4,3.1],[2.1,4],[.7,4.5],[-.7,4.3],[-.9,2.3],[-1.6,1.9]];
    rim.forEach(([a,b],i)=>{
      const [u,v]=rim[(i+1)%rim.length],h=Math.min(-.06,grade(a,b)-.06,grade(u,v)-.06);
      const w=Math.hypot(u-a,v-b),t=Math.atan2(b-v,u-a);
      g.face([[0,.11,0],[u,.11,v],[a,.11,b]],0x556d64);
      block((u+a)/2,(.24+h)/2,(v+b)/2,w+.06,.24-h,.24,0x938a7c,t);
      block((u+a)/2,.26,(v+b)/2,w+.06,.07,.29,0xbcb5a7,t);
      contact((u+a)/2,(v+b)/2,w+.05,.29,.3,t);
    });
    // Granite 31 by 18 by 30 inches, bronze 39 by 19 by 27.
    frame(0,0,-1.22173); // OSM 250 degrees

    const {sweep,head}=gardenCast(g);
    const cast=0x604a38,worn=0x79624b,shadow=0x423830,locks=0x514234;
    course(-.04,.751,.787,.457,0x88684f);
    course(.711,.006,.783,.452,0x644939);
    course(.717,.045,.787,.457,0x937256);
    course(.762,.015,.798,.459,shadow);
    course(.777,.019,.79,.455,locks);
    contact(0,0,.798,.459,.796);
    contact(-.024,0,.935,.438,1.137,0,.775);
    contact(.01,0,.287,.228,1.447,0,1.124);
    // The boy lies lengthwise, with chin lifted and knees bent.
    sweep([[-.33,.947,-.004,.036,.048],[-.28,.92,0,.059,.073],[-.215,.89,0,.087,.119],[-.153,.882,.002,.088,.129],[-.098,.863,.001,.073,.108],[-.022,.858,0,.072,.091],[.052,.866,0,.081,.099],[.124,.878,0,.085,.116],[.168,.874,0,.066,.108],[.19,.871,0,.037,.073]],cast,12);
    head(-.332,.977,0,.095,-1.779,-.29,cast,shadow,worn,locks,0);
    // The crossed ankles belong to the swimmer, not the rider.
    for(const s of [-1,1]){
      const a=s>0?.338:.302,h=s>0?1.065:1.109;
      sweep([[.103,.887,.058*s,.063],[.18,.881,.068*s,.072],[.257,.857,.087*s,.063],[a-.035,.854,.091*s,.053],[a,.878,.085*s,.047],[a+.007,.919,.072*s,.041],[a-.019,.969,.049*s,.048],[a-.068,1.013,.013*s,.037],[a-.123,h,-.053*s,.027]],cast,10);
      const x=a-.123,z=-.053*s;
      sweep([[x+.006,h-.016,z,.027],[x-.009,h+.002,z,.033],[x-.003,h+.023,z,.03],[x+.038,h+.051,z-.025*s,.025,.034],[x+.076,h+.061,z-.048*s,.018,.028]],cast);
      for(let j=0;j<4;j++){
        const v=z-.048*s+.012*j-.02;
        sweep([[x+.061,h+.056,v,.009],[x+.081,h+.062,v,.008],[x+.088,h+.065,v,.004]],worn,5);
      }
    }
    // Right forearm folds up towards the nose. Left forearm returns
    // under the cheek. Both elbows bear against the bronze plate.
    sweep([[-.202,.91,-.071,.05],[-.229,.899,-.099,.051],[-.281,.856,-.137,.041],[-.329,.827,-.157,.034],[-.375,.845,-.154,.033],[-.412,.869,-.133,.032],[-.448,.919,-.09,.024]],cast,10);
    sweep([[-.439,.904,-.095,.019],[-.453,.928,-.08,.031],[-.456,.949,-.059,.027],[-.452,.959,-.049,.015]],worn);
    sweep([[-.208,.918,.071,.052],[-.239,.909,.106,.051],[-.204,.86,.156,.039],[-.146,.828,.169,.035],[-.194,.82,.185,.031],[-.295,.812,.177,.025],[-.361,.811,.16,.021]],cast,10);
    sweep([[-.35,.809,.161,.022],[-.38,.814,.156,.027],[-.404,.806,.147,.023]],cast);
    for(let j=0;j<4;j++){
      sweep([[-.45,.93+j*.009,-.069,.007],[-.477,.932+j*.009,-.054,.007],[-.467,.932+j*.009,-.026,.006],[-.452,.932+j*.009,-.021,.004]],worn,5);
      sweep([[-.392,.809,.131+j*.012,.008],[-.413,.792,.136+j*.012,.007],[-.42,.768,.136+j*.012,.005]],worn,5);
    }
    // Seated rider arches back. The palm rests against the hair, with
    // daylight under the forearm. The opposite wrist is above the crown.
    sweep([[.03,.917,.002,.053,.069],[.025,.957,.003,.086,.103],[.019,.999,.002,.078,.088],[.025,1.046,.008,.068,.073],[.041,1.104,.015,.075,.08],[.057,1.157,.015,.084,.085],[.062,1.19,.011,.066,.084],[.074,1.218,.014,.042,.048],[.09,1.258,.021,.041,.042]],cast,12);
    for(const s of [-1,1]){
      sweep([[.047,.966,s*.061,.056],[.024,.969,s*.106,.061],[-.009,.936,s*.146,.06],[-.049,.879,s*.183,.055],[-.057,.831,s*.194,.047],[-.022,.819,s*.198,.04],[.038,.829,s*.186,.044],[.103,.846,s*.172,.032],[.153,.851,s*.151,.024]],cast,10);
      sweep([[.13,.846,s*.156,.022],[.169,.852,s*.15,.027],[.184,.839,s*.132,.026],[.211,.804,s*.116,.018]],cast);
    }
    head(.098,1.289,.03,.091,-.671,-.675,cast,shadow,worn,locks,1);
    sweep([[.061,1.176,.061,.044],[.048,1.175,.088,.043],[.014,1.13,.109,.036],[-.049,1.064,.128,.033],[-.081,1.044,.123,.031],[-.134,1.02,.101,.033],[-.203,1.013,.077,.022],[-.244,1.021,.056,.02]],cast,10);
    sweep([[-.238,1.019,.06,.02],[-.262,1.023,.047,.026],[-.275,1.03,.035,.016]],worn);
    sweep([[.063,1.171,-.055,.04],[.053,1.188,-.078,.04],[.027,1.223,-.094,.035],[-.002,1.278,-.101,.032],[-.014,1.323,-.093,.029],[-.005,1.351,-.087,.028],[.036,1.382,-.076,.031],[.092,1.411,-.054,.019],[.111,1.419,-.044,.02]],cast,10);
    sweep([[.1,1.416,-.05,.016],[.12,1.42,-.037,.022,.027],[.143,1.418,-.028,.017,.025]],worn);
    for(let j=0;j<4;j++){
      const z=-.054+j*.013;
      sweep([[.133,1.422,z,.008],[.153,1.427,z+.004,.008],[.161,1.441,z+.006,.006],[.155,1.443,z+.008,.004]],worn,5);
      sweep([[-.257,1.029,.019+j*.013,.008],[-.276,1.04,.019+j*.013,.007],[-.291,1.039,.019+j*.012,.005]],worn,5);
    }
    sweep([[.104,1.417,-.025,.011],[.123,1.43,-.008,.009],[.132,1.441,-.006,.005]],worn,6);
  }else if(id==='boston-thomas-cass'){
    frame(0,0,.27);
    const {sweep,head}=gardenCast(g);
    const {stone,footing,octContact,letters}=portraitStone(g);
    const cast=0x4b4339,crease=0x35312c,raised=0x685b4b,glint=0x83735a,boot=0x3c362f;
    const granite=0xb8a092,pale=0xcbb6a7,shadow=0x968579,ink=0x80695f;
    const low=footing(.981,.981,.265);
    stone([[low,.981,.981,.265],[.178,.981,.981,.265,0xa79689],[.195,.966,.966,.261,0xc6b7a6]]);
    octContact(.981,.981,.265,.195);
    // The Red Beach granite pier has chamfered corners and a swept cap.
    stone([[.193,.559,.559,.108],[.458,.559,.559,.108,granite],[.474,.55,.55,.102,pale],[.605,.545,.545,.1,granite],[.619,.535,.535,.1,shadow],[.706,.471,.471,.074,pale],[.736,.472,.472,.074,granite],[.758,.446,.446,.061,shadow],[.776,.447,.447,.061,pale],[.798,.425,.425,.051,granite],[1.379,.425,.425,.051,granite],[1.391,.448,.448,.055,shadow],[1.421,.448,.448,.055,granite],[1.445,.477,.477,.059,shadow],[1.473,.5,.5,.064,granite],[1.498,.508,.508,.066,shadow],[1.508,.542,.542,.068,shadow],[1.576,.542,.542,.068,pale],[1.594,.529,.529,.063,granite],[1.617,.485,.485,.057,pale],[1.652,.459,.459,.054,granite],[1.701,.435,.435,.046,granite],[1.761,.415,.415,.039,granite],[1.886,.398,.398,.03,granite],[1.901,.412,.412,.031,shadow],[1.929,.412,.412,.031,pale],[1.955,.383,.383,.028,granite],[1.981,.377,.377,.027,pale]]);
    contact(0,0,1.118,1.118,.706,0,.195);
    contact(0,0,.893,.893,1.448,0,.706);
    contact(0,0,1.084,1.084,1.604,0,1.448);
    contact(0,0,.848,.848,1.981,0,1.604);
    const front=['THOMAS CASS','COL NINTH MASS','INFANTRY USV','FELL AT MALVERN','HILL VIRGINIA','JULY FIRST 1862'];
    const back=['ERECTED BY THE CITY OF BOSTON','IN MEMORY OF THE OFFICERS','AND MEN OF THE NINTH REG','MASS VOLUNTEERS','ORGANIZED MAY 3 1861','MUSTERED OUT JUNE 21 1864'];
    front.forEach((str,i)=>letters(str,0,1.248-.071*i,[.49,.565,.494,.599,.524,.576][i],.051,(x,y)=>[x,y,.427],ink));
    back.forEach((str,i)=>letters(str,0,1.223-.057*i,Math.min(.65,str.length*.0238),.034,(x,y)=>[-x,y,-.427],ink));
    // Bronze wreath and palm in high relief. Raise the midrib of
    // every leaf and vary its direction with the climbing branch.
    const cap=y=>y<1.607?.541:Math.max(.418,.528-.75*(y-1.607));
    function leaf(x,y,u,v,r,col,z=.01){
      const b=Math.hypot(u,v),a=-r*v/b,t=r*u/b;
      const p=(f,d,h)=>[x+f*u+a*d,y+f*v+t*d,cap(y+f*v+t*d)+z+h];
      const root=p(0,0,0),tip=p(1,0,.005),peak=p(.47,0,.019);
      for(const s of [-1,1]){
        const side=p(.42,s,.003);
        g.face([root,side,peak],s>0?col:cast);
        g.face([peak,side,tip],s>0?col:cast);
      }
    }
    const wreath=t=>[-.273+.174*Math.cos(t),1.806+.182*Math.sin(t)];
    sweep(Array.from({length:25},(_,j)=>{
      const [x,y]=wreath(Math.PI*j/12);
      return [x,y,cap(y)+.017,.019];
    }),crease,6);
    // Seat the raised stems against the concave portion of the cap.
    for(const t of [.03,1.16,2.88,4.81]){
      const [a,h]=wreath(t);
      rod([a,h,.347],[a,h,cap(h)+.017],.016,crease);
    }
    for(const a of [-.352,-.075,.178,.386])
      rod([a,1.638,.402],[a,1.637,.497],.016,crease);
    for(let j=0;j<22;j++){
      const t=Math.PI*j/11,[x,y]=wreath(t);
      for(const s of [-1,1]){
        const a=t+Math.PI*.5+s*.64;
        leaf(x,y,.078*Math.cos(a),.079*Math.sin(a),.023,j%2?raised:cast,.025);
      }
    }
    sweep([[-.516,1.583,.528,.012],[-.37,1.632,.519,.019],[-.195,1.656,.5,.025],[.056,1.657,.49,.018],[.278,1.634,.507,.013],[.519,1.597,.537,.006]],cast,6);
    for(let i=0;i<16;i++){
      const a=i/15,x=-.344+.802*a,y=1.631+.032*Math.sin(a*Math.PI)-.025*a;
      leaf(x,y,.077+.029*a,.143-.095*a,.012,raised,.019);
      leaf(x,y,.103-.015*a,-.057+.021*a,.013,cast,.025);
    }
    for(let i=0;i<3;i++)sweep([[-.343,1.63,.539,.015],[-.27+.028*i,1.677,.528,.021],[-.204+.025*i,1.736,.481,.017],[-.136+.021*i,1.827,.446,.01]],i===1?raised:cast,6);
    // Plate and high boots. The forward foot projects slightly over the
    // front on the viewer's right, the other rests further back.
    course(1.981,.119,.711,.711,crease);
    course(2.1,.012,.706,.706,cast);
    contact(0,0,.711,.711,2.12,0,1.981);
    contact(.003,.003,.625,.618,3.523,0,2.105);
    contact(0,.058,.726,.506,3.998,0,3.505);
    contact(-.004,-.013,.413,.415,4.42,0,3.97);
    for(const s of [-1,1]){
      const forward=s>0,x=forward?.138:-.117,z=forward?.083:-.147;
      const p=(u,y,b,w,r)=>[x+s*u,y,z+b,w,r];
      sweep([p(-.006,2.128,-.119,.074,.018),p(0,2.126,.022,.084,.017),p(.029,2.127,.162,.109,.019),p(.047,2.127,.26,.083,.013),p(.05,2.136,.283,.055,.011)],crease,8);
      sweep([p(-.009,2.174,-.12,.069,.055),p(-.004,2.193,-.048,.092,.089),p(.008,2.217,.047,.101,.103),p(.02,2.187,.138,.099,.064),p(.044,2.169,.223,.094,.047),p(.054,2.162,.277,.049,.027)],boot,9);
      // Slouching boot tops and deep creases at the ankle.
      sweep([p(0,2.203,.002,.091,.107),p(.005,2.27,.006,.087,.09),p(.005,2.349,.009,.081,.092),p(.011,2.406,.013,.1,.1),p(.011,2.494,.027,.09,.095),p(.008,2.603,.032,.112,.108),p(.004,2.721,.038,.108,.117),p(.006,2.779,.043,.12,.118),p(.004,2.803,.048,.112,.114)],boot,10);
      for(let j=0;j<5;j++){
        const h=2.281+.096*j+.015*s*Math.cos(j*2),b=.073+.011*j,k=j%2?-.028:.026;
        sweep([p(-.084,h-k,b-.037,.012),p(-.052,h-.011,b+.011,.021),p(.014,h+.012,b+.023,.026),p(.065,h+k,b+.006,.018),p(.092,h+.013,b-.068,.009)],j%2?cast:boot,5);
      }
      sweep([p(-.006,2.774,.032,.108,.111),p(-.007,2.821,.039,.118,.126),p(-.006,2.932,.037,.117,.138),[s*.107,3.12,.008,.129,.121],[s*.111,3.342,-.005,.133,.14]],cast,9);
    }
    // The frock coat flares from a bound waist. Shape the front seam,
    // split at the back, and raised hem where the empty straps emerge.
    const hem=(u,v)=>{
      const a=2*Math.PI*u,s=Math.sin(a),c=Math.cos(a);
      const lip=.088*Math.max(0,s)**3-.037*Math.max(0,-s)-.038*c;
      const pleat=.023*Math.sin(7*a+.51*v)+.013*Math.sin(11*a-1.4*v);
      const width=.354-.148*v+.028*v*v+pleat*(1-v);
      const front=.258-.102*v+.039*v*v+.022*Math.sin(5*a)*(1-v);
      const y=(2.899+lip)*(1-v)+3.598*v;
      return [s*width-.033*(1-v),y,-.042*(1-v)+c*front];
    };
    g.grid(36,12,hem,cast);
    sweep(Array.from({length:37},(_,i)=>[...hem(i/36,0),.012]),raised,5);
    for(const u of [.537,.919,.952]){
      sweep(Array.from({length:9},(_,i)=>[...hem(u,i/8),.017-.006*i/8]),u===.919?raised:crease,5);
    }
    sweep([[-.157,2.854,.153,.024],[-.166,3.01,.174,.035],[-.147,3.247,.182,.022],[-.114,3.423,.151,.021],[-.008,3.578,.188,.008]],raised,6);
    // The original sword is missing. Preserve the sash and its two
    // hanging tassels on the proper left without inventing a blade.
    sweep([[0,3.502,-.008,.245,.201],[0,3.529,0,.255,.204],[0,3.589,-.009,.235,.185],[0,3.631,-.013,.234,.18]],crease,12);
    for(let j=0;j<3;j++){
      const y=3.536+.031*j;
      sweep([[-.225,y+.046,.036,.014],[-.156,y+.014,.147,.019],[-.031,y-.014,.188,.023],[.111,y-.004,.158,.021],[.235,y+.018,.056,.014]],cast,6);
    }
    sweep([[.209,3.585,.013,.052],[.254,3.525,.047,.059],[.269,3.478,.041,.05]],raised,7);
    for(let i=0;i<2;i++){
      const x=.303-.031*i,h=3.391-.259*i;
      sweep([[.24,3.545,.021,.021],[.279,3.475,.079,.029],[x,h+.041,.087,.019],[x,h,.098,.027],[x+.012,h-.074,.097,.041]],cast,6);
      for(const s of [-1,1])rod([x+s*.012,h,.123],[x+.011+s*.026,h-.076,.125],.007,raised,.011);
    }
    sweep([[0,3.548,0,.198,.171],[0,3.634,-.013,.248,.185],[.001,3.747,-.022,.286,.201],[-.004,3.874,-.025,.317,.188],[-.006,3.957,-.016,.269,.155],[-.011,3.999,-.002,.157,.112]],cast,11);
    sweep([[-.006,3.946,-.01,.137,.127],[-.005,3.998,-.008,.119,.107],[-.01,4.081,-.008,.102,.102]],raised,9);
    for(const s of [-1,1]){
      sweep([[s*.096,3.992,.042,.026],[s*.184,3.968,.053,.048],[s*.267,3.947,.028,.055],[s*.302,3.902,.043,.03]],raised,7);
      sweep([[s*.175,3.973,.075,.012],[s*.245,3.965,.084,.019],[s*.295,3.921,.089,.013]],glint,5);
    }
    // The left forearm disappears behind the right. His right gloved
    // hand folds over his left upper arm, on top of a flared gauntlet.
    sweep([[.231,3.9,-.039,.093],[.27,3.872,.006,.116],[.277,3.766,.049,.126],[.267,3.682,.087,.117],[.209,3.66,.142,.109],[.079,3.661,.194,.099],[-.081,3.703,.212,.081],[-.158,3.757,.165,.061]],cast,10);
    sweep([[-.126,3.736,.186,.051],[-.163,3.751,.146,.056],[-.209,3.753,.087,.044]],boot,7);
    sweep([[-.209,3.908,-.035,.104],[-.276,3.842,.01,.119],[-.292,3.751,.089,.121],[-.279,3.704,.16,.124],[-.206,3.714,.216,.123],[-.117,3.755,.249,.12],[-.016,3.795,.26,.1],[.092,3.844,.225,.068]],cast,10);
    sweep([[-.136,3.754,.232,.138,.14],[-.114,3.768,.246,.14,.145],[-.048,3.791,.255,.117,.121],[.044,3.835,.235,.098,.086],[.085,3.847,.222,.078,.079]],raised,10);
    sweep([[-.13,3.861,.242,.01],[-.117,3.839,.348,.018],[-.076,3.763,.381,.016],[-.024,3.667,.334,.017],[-.026,3.637,.286,.009]],glint,6);
    sweep([[.059,3.84,.214,.065],[.117,3.865,.187,.064,.058],[.171,3.878,.155,.062,.045],[.205,3.883,.133,.048,.04]],raised,8);
    for(let j=0;j<4;j++){
      const h=3.915-j*.027;
      sweep([[.145,h,.183,.014],[.182,h+.004,.158,.016],[.219,h-.007,.142,.017],[.253,h-.014,.123,.013],[.258,h-.028,.101,.01]],j===0?glint:raised,5);
    }
    sweep([[.104,3.897,.207,.019],[.128,3.928,.176,.022],[.169,3.94,.132,.014]],glint,6);
    for(const j of [0,1]){
      const y=3.69+j*.063;
      sweep([[.149,y-.014,.247,.009],[.235,y-.036,.202,.018],[.323,y-.007,.149,.021],[.388,y+.042,.075,.008]],raised,5);
      sweep([[-.353,y+.068,.16,.012],[-.306,y+.05,.249,.019],[-.235,y+.045,.323,.011]],raised,5);
    }
    const face=head(-.014,4.133,.019,.157,-.198,-.038,raised,crease,glint,boot,3);
    for(const s of [-1,1]){
      face([[s*.046,-.336,.825,.071],[s*.178,-.386,.826,.094],[s*.321,-.449,.773,.098],[s*.402,-.528,.708,.07],[s*.494,-.527,.649,.034]],boot,7);
      face([[s*.563,.445,.243,.083],[s*.736,.251,.157,.108],[s*.774,-.002,.214,.118],[s*.737,-.214,.208,.092],[s*.652,-.384,.282,.041]],boot,6);
      face([[s*.753,.06,-.138,.091],[s*.795,-.199,-.1,.104],[s*.69,-.414,-.181,.109],[s*.568,-.587,-.184,.038]],cast,6);
      face([[s*.221,-.669,.671,.024],[s*.079,-.729,.711,.049],[0,-.773,.705,.038]],raised,5);
    }
    // Slouched campaign hat, low over the brow, broad round brim curving
    // up on one side. The crown and band meet the forehead.
    const brim=(u,v)=>{
      const a=2*Math.PI*u,s=Math.sin(a),c=Math.cos(a);
      const x=s*(.105+.139*v),z=c*(.123+.137*v);
      return [-.021+x,4.244-.027*s+.025*c+v*v*(.054*Math.max(0,-s)-.028*Math.max(0,s))+.009*Math.cos(3*a),.006+z];
    };
    g.grid(24,4,brim,cast);
    sweep(Array.from({length:25},(_,i)=>[...brim(i/24,1),.011]),raised,5);
    sweep([[-.013,4.202,.01,.148,.157],[-.024,4.269,.003,.158,.17],[-.021,4.313,.002,.144,.156],[-.015,4.381,-.011,.126,.139],[-.02,4.399,-.016,.107,.115],[-.02,4.42,-.016,.084,.086]],cast,13);
    sweep([[-.019,4.245,.004,.158,.171],[-.021,4.261,.002,.165,.175],[-.02,4.289,.001,.161,.171]],boot,12);
    for(const s of [-1,1])sweep([[-.053,4.327,.153,.006],[-.047+s*.039,4.313,.154,.008],[-.046+s*.04,4.283,.167,.008],[-.048,4.28,.177,.006]],glint,5);
  }else if(id==='boston-edward-hale'){
    frame(0,0,-.698132); // OSM 220 degrees
    const h=1.52;
    g.disk(0,0,-.15,.34,1.02,0x938979,.97,24);
    g.disk(0,0,.19,.15,.9,0xb5a996,.815,24);
    g.disk(0,0,.34,1.02,.748,0xa59d8d,.695,24);
    g.disk(0,0,1.36,.16,.78,0xcabca7,.78,24);
    g.disk(0,0,h,.074,.668,dark,.651,18);
    g.post(0,0,1.02,.34);g.post(0,0,.78,3.93);
    // Long open overcoat, cylindrical hat carried at the left thigh.
    for(const s of [-1,1]){
      const a=s*.187,b=-s*.087;
      egg(a,h+.145,b+.082,.108,.073,.195,dark);
      rod([a,h+.189,b],[s*.157,h+1.264,0],.099,dark,.161);
      rod([s*.276,h+.472,-.119],[s*.176,h+1.656,-.067],.185,bronze,.158);
      rod([s*.198,h+.5,.05],[s*.114,h+1.698,.094],.045,light,.023);
      block(s*.135,h+1.705,.167,.123,.55,.061,light,0,-.324*s);
      block(s*.189,h+1.843,.163,.145,.127,.05,bronze,0,s*.24);
    }
    egg(0,h+1.58,-.013,.334,.466,.214);
    block(0,h+1.5,.194,.179,.437,.049,dark);
    for(let i=0;i<4;i++)egg(0,h+1.355+i*.097,.224,.014,.014,.011,light);
    rod([-.278,h+1.87,0],[-.433,h+1.562,.032],.135,bronze,.113);
    rod([-.433,h+1.562,.032],[-.401,h+1.298,.282],.111,bronze,.086);
    palm([-.401,h+1.298,.282],[-.426,h+1.248,.359]);
    rod([-.441,h+.074,.346],[-.426,h+1.247,.341],.019,dark,.025);
    rod([-.504,h+1.238,.349],[-.354,h+1.248,.349],.026,light);
    rod([.277,h+1.869,0],[.368,h+1.551,-.042],.125,bronze,.102);
    rod([.368,h+1.551,-.042],[.425,h+1.18,.036],.102,bronze,.082);
    palm([.425,h+1.18,.036],[.435,h+1.064,.068]);
    egg(.449,h+.946,.077,.047,.21,.189,bronze,-.2);
    rod([.459,h+.951,.064],[.614,h+.911,.063],.136,dark,.126);
    bust(.006,h+2.161,.025,1.02,.315,.035);
  }else if(id==='boston-kosciuszko'){
    frame(0,0,.27);
    const h=1.829;
    steps(h,1.829,1.702,0xbab0a1);
    contact(0,0,1.03,.94,4.88);
    course(h,.102,1.014,.879,dark);
    // Splayed stance, high boots, trailing wind-blown coat panels.
    for(const s of [-1,1]){
      const a=s*.297,b=s*.151;
      egg(a,h+.181,b+.085,.121,.079,.24,dark);
      rod([a,h+.184,b],[s*.229,h+.964,b*.72],.093,dark,.146);
      rod([s*.229,h+.908,b*.72],[s*.225,h+1.006,b*.7],.166,bronze,.164);
      rod([s*.227,h+.99,b*.7],[s*.159,h+1.616,-.034],.149,bronze,.189);
      rod([s*.34,h+.929,-.308],[s*.17,h+1.689,-.112],.142,dark,.178);
      rod([s*.396,h+.942,-.213],[s*.213,h+1.656,-.062],.038,light,.024);
      egg(s*.352,h+2.358,-.01,.181,.07,.18,light);
      for(let i=0;i<5;i++)rod([s*(.316+i*.042),h+2.356,.112],[s*(.332+i*.042),h+2.231,.113],.014,bronze);
    }
    egg(0,h+1.623,-.023,.344,.264,.227);
    egg(0,h+2.042,-.016,.397,.44,.246);
    rod([0,h+1.692,0],[0,h+1.791,0],.314,dark,.312);
    for(let j=0;j<5;j++){
      const y=h+1.895+.099*j;
      rod([-.201,y,.188],[.19,y,.199],.019,light);
      for(const s of [-1,1])egg(s*.194,y,.199,.024,.026,.023,light);
    }
    rod([-.323,h+2.317,0],[-.438,h+1.977,.028],.143,bronze,.119);
    rod([-.438,h+1.977,.028],[-.332,h+1.686,.178],.119,bronze,.094);
    palm([-.332,h+1.686,.178],[-.29,h+1.566,.21]);
    rod([.333,h+2.32,0],[.417,h+1.904,-.083],.133,bronze,.115);
    rod([.417,h+1.904,-.083],[.201,h+1.693,.24],.116,bronze,.082);
    palm([.201,h+1.693,.24],[.071,h+1.68,.268]);
    rod([.116,h+1.674,.27],[.284,h+.153,.355],.029,dark,.021);
    rod([-.024,h+1.616,.264],[.257,h+1.648,.267],.022,light);
    bust(-.016,h+2.696,.028,1.29,0,.162);
    for(let i=0;i<8;i++)egg(.181+.041*i,h+2.724-.069*i,-.156-i*.036,.068,.102,.087,dark,-.42);
  }else if(id==='boston-wendell-phillips'){
    frame(0,0,.269);
    const h=1.39,pink=0xb49786;
    course(-.14,.29,5.28,3.42,0x938379);
    course(.15,.16,4.84,3.02,pink);
    course(.31,.18,4.29,2.55,0xa28d80);
    block(0,2.624,-.684,3.67,4.29,.746,pink);
    block(0,2.47,-.291,3.19,3.51,.062,0x9e8071);
    block(0,4.807,-.673,3.803,.172,.842,0xc0a18e);
    // Shallow arched crown of the pink granite screen.
    for(let j=0;j<18;j++){
      const a=(j-9)*.21,b=a+.21;
      const y=x=>4.887+.271*(1-x*x/3.58);
      const f=[[a,4.88,-.25],[a,y(a),-.25],[b,y(b),-.25],[b,4.88,-.25]];
      g.face(f,pink);g.face(f.map(([x,y])=>[x,y,-1.09]).reverse(),pink);
      g.face([[a,y(a),-.25],[a,y(a),-1.09],[b,y(b),-1.09],[b,y(b),-.25]],0xc0a18e);
    }
    block(0,.935,.246,1.925,.89,1.442,pink);
    block(0,h-.041,.246,2.062,.119,1.541,0xc5a191);
    block(0,h+.053,.247,1.51,.083,1.021,dark);
    contact(0,0,5.28,3.42,.49);contact(0,-.67,3.8,.86,5.16);
    contact(0,.25,2.04,1.54,4.17);
    for(const s of [-1,1]){
      const a=.228*s,b=.298-.13*s;
      egg(a,h+.158,b+.079,.109,.081,.215,dark);
      rod([a,h+.21,b],[s*.139,h+1.463,.218],.105,dark,.174);
      rod([s*.282,h+.742,.089],[s*.145,h+1.89,.191],.199,bronze,.188);
      rod([s*.273,h+.748,.281],[s*.13,h+1.832,.392],.035,light,.024);
      block(s*.138,h+2.02,.435,.118,.563,.047,bronze,0,-s*.385);
    }
    egg(0,h+1.9,.218,.358,.465,.222,dark);
    egg(0,h+2.231,.43,.118,.067,.044,light);
    // Right elbow propped on the vertical drape, other hand extended.
    block(-.688,h+.946,.063,.327,1.756,.407,dark);
    for(let i=0;i<6;i++)rod([-.909+.082*i,h+.204,.289],[-.841+.063*i,h+1.929,.279],.069,bronze,.056);
    rod([-.313,h+2.161,.221],[-.691,h+1.915,.249],.148,bronze,.12);
    rod([-.691,h+1.915,.249],[-.818,h+1.795,.524],.121,bronze,.09);
    palm([-.818,h+1.795,.524],[-.893,h+1.728,.579]);
    rod([.312,h+2.161,.221],[.473,h+1.782,.183],.137,bronze,.107);
    rod([.473,h+1.782,.183],[.761,h+1.508,.337],.109,bronze,.08);
    palm([.761,h+1.508,.337],[.889,h+1.457,.391]);
    bust(.019,h+2.498,.248,1.09,.041,.091);
  }else if(id==='boston-hamilton'){
    frame(0,0,1.92);
    const h=2.565,ash=0xb7b2a7,chalk=0xcac5b7,shade=0x928d83;
    stepsMall(h,1.625,1.625,ash);contact(0,0,1.04,1.04,5.613);
    for(const t of [0,Math.PI/2,-Math.PI/2]){
      frame(0,0,1.92+t);
      block(0,1.488,.709,1.09,1.087,.054,shade);
      block(0,1.488,.74,.999,.997,.031,ash);
      egg(0,1.281,.763,.352,.155,.062,chalk);
      egg(.021,1.601,.785,.192,.241,.073,chalk);
      egg(-.164,1.656,.778,.087,.18,.068,ash);
      egg(.198,1.61,.801,.052,.052,.024,chalk);
      egg(.123,1.657,.841,.025,.019,.011,shade);
    }
    frame(0,0,1.92);
    course(h,.126,1.02,1.01,ash);
    for(const s of [-1,1]){
      egg(.197*s,h+.203,.146-s*.131,.125,.09,.205,ash);
      rod([s*.192,h+.252,-s*.127],[s*.121,h+1.633,0],.159,ash,.229);
    }
    // Diagonal bands of the heavy stone mantle converge below one shoulder.
    egg(0,h+1.922,-.041,.458,.746,.353,ash);
    egg(-.126,h+1.359,-.163,.391,1.201,.24,ash,.035);
    for(let i=0;i<6;i++){
      const y=h+2.536-i*.119;
      rod([-.319,y-.62,.16],[.299,y,.183],.073,i%2?ash:chalk,.089);
      rod([-.319,y-.62,.16],[-.398+i*.067,h+.248,-.068],.095,ash,.042);
    }
    rod([.324,h+2.324,.02],[.394,h+1.818,.035],.159,chalk,.115);
    rod([.394,h+1.818,.035],[.203,h+1.644,.317],.115,ash,.077);
    egg(.173,h+1.622,.304,.13,.074,.081,chalk);
    egg(.031,h+2.722,.021,.186,.267,.205,chalk);
    egg(-.011,h+2.91,-.011,.194,.137,.205,ash);
    egg(.069,h+2.605,.104,.139,.121,.119,chalk);
    for(const s of [-1,1]){
      egg(.039+s*.077,h+2.761,.201,.042,.019,.019,shade);
      egg(.033+s*.081,h+2.798,.195,.067,.022,.022,chalk);
      for(let i=0;i<4;i++)egg(s*.158,h+2.895-i*.069,-.08,.075,.071,.114,ash);
    }
    egg(.056,h+2.709,.228,.036,.066,.051,chalk);
    rod([.009,h+2.647,.219],[.105,h+2.648,.202],.009,shade);
  }else if(id==='boston-garrison'){
    frame(0,0,1.92);
    const {sweep,head}=gardenCast(g);
    const {stone,footing,octContact,letters}=portraitStone(g);
    const suit=0x4d4438,lit=0x645643,worn=0x857158,shade=0x342e29,seat=0x453a31,stoneInk=0x4c4942;
    // Three clipped granite courses frame the bowed front of the shaft.
    const low=footing(2.01,2.375,.556);
    for(const [w,d,c,a,b] of [[2.01,2.375,.556,low,.117],[1.728,2.092,.495,.117,.234],[1.441,1.817,.417,.234,.351]]){
      stone([[a,w,d,c],[b-.029,w,d,c,0x8f8d84],[b-.011,w+.006,d+.006,c,0x797972],[b,w-.009,d-.009,c,0xa5a49d]]);
      octContact(w,d,c,b,a===low?-Infinity:a);
    }
    // Published dimensions start on top of the three-step apron. Shift
    // only the monument above, never the apron or the walk beside it.
    const rise=.351,firstY=g.vertices.length+1;
    stone([[-.002,.611,.965,.08,0,.053],[.697,.611,.965,.08,0x848481,.053],[.712,.604,.959,.079,0xa09d96,.052],[.726,.594,.951,.079,0x6f706b,.05],[.738,.579,.932,.074,0x9c9a8f,.05],[1.314,.579,.932,.074,0x898982,.05],[1.324,.592,.945,.075,0x737266,.05],[1.345,.611,.965,.08,0xa8a597,.05],[1.374,.611,.965,.08,0x908e86,.05],[1.396,.59,.95,.08,0xa9a69b,.05],[1.448,.59,.95,.08,0x96938b,.05]]);
    const front=(x,y)=>[x,y,.935-.05*(x/.505)**2];
    letters('WILLIAM LLOYD GARRISON',0,1.101,.98,.067,front,stoneInk);
    letters('1805 - 1879',0,1.107,.656,.067,(x,y)=>[-x,y,-.935],stoneInk);
    const aSide=(a,b)=>[-.582,b,a],bSide=(a,b)=>[.582,b,-a];
    letters('MY COUNTRY IS THE WORLD - MY COUNTRYMEN',0,1.201,1.54,.044,aSide,stoneInk);
    letters('ARE ALL MANKIND',0,1.134,.682,.044,aSide,stoneInk);
    for(const [i,line] of ['I AM IN EARNEST - I WILL NOT EQUIVOCATE','I WILL NOT EXCUSE - I WILL NOT RETREAT','A SINGLE INCH AND I WILL BE HEARD'].entries())
      letters(line,0,1.207-i*.065,Math.min(1.586,line.length*.041),.044,bSide,stoneInk);
    stone([[1.446,.573,.928,.042,0,.038],[1.529,.573,.928,.042,seat,.038],[1.539,.567,.921,.041,lit,.037]]);
    contact(0,0,1.222,1.93,rise+1.538,0,rise);
    contact(0,-.288,1.15,1.232,rise+3.205,0,rise+1.53);
    contact(0,.503,.784,.826,rise+2.627,0,rise+1.53);
    contact(0,-.331,.473,.512,rise+3.582,0,rise+3.18);
    // Leather-upholstered back and nailhead trim. Front feet swell at
    // the floor. The two back legs sweep away from the seat.
    block(0,2.213,-.357,1.044,.213,.848,seat);
    block(0,2.35,-.33,1.073,.104,.83,suit);
    block(0,2.746,-.762,1.045,.835,.124,seat,0,0,-.144);
    block(0,2.779,-.816,.924,.711,.068,shade,0,0,-.144);
    sweep([[-.509,3.136,-.819,.059],[-.341,3.145,-.824,.063],[.356,3.145,-.824,.063],[.509,3.136,-.819,.059]],suit,8);
    for(const s of [-1,1]){
      const x=s*.475;
      sweep([[x,1.53,.037,.082],[x,1.586,.04,.092],[x,1.635,.041,.065],[x,1.734,.044,.046],[x,1.924,.035,.058],[x,2.066,.039,.099],[x,2.187,.031,.111]],seat,8);
      sweep([[x,1.53,-.847,.059,.073],[x,1.736,-.773,.059,.063],[x,1.953,-.723,.063,.067],[x,2.173,-.71,.072],[x,2.503,-.735,.069],[x,3.116,-.821,.071]],seat,8);
      const side=x+s*.057;
      for(const h of [2.143,2.218]){
        block(side,h,-.344,.011,.009,.797,lit);
        for(let i=0;i<11;i++)beam([side,h,-.697+i*.071],[side+.011*s,h,-.697+i*.071],.012,lit,.008,4);
      }
      sweep([[x,2.335,.037,.088],[x,2.43,.075,.086],[x,2.497,.077,.063],[x,2.523,.052,.049],[x,2.584,.03,.058],[x,2.647,.064,.088],[x,2.689,.062,.089],[x,2.713,.007,.078],[x,2.68,-.239,.063],[x,2.667,-.465,.069],[x,2.701,-.656,.069],[x,2.786,-.734,.064]],seat,9);
      sweep([[x+s*.072,2.652,.054,.016],[x+s*.079,2.657,.094,.014],[x+s*.084,2.709,.071,.019],[x+s*.076,2.728,.018,.02],[x+s*.065,2.695,-.223,.015],[x+s*.065,2.687,-.463,.014],[x+s*.064,2.723,-.687,.02]],lit,6);
    }
    // A bound volume lies open like a tent, spine up. The quills and ink
    // sit beneath the chair, visible in the side elevations.
    for(const s of [-1,1]){
      const z=-.288+s*.171;
      block(-.014,1.759,z,.708,.555,.122,lit,0,0,-s*.648);
      for(const t of [-1,1])block(-.014,1.759+t*.041,z+t*s*.054,.741,.589,.018,seat,0,0,-s*.648);
    }
    rod([-.378,1.978,-.288],[.354,1.978,-.288],.066,seat);
    block(-.261,1.56,-.637,.255,.037,.201,shade);
    sweep([[-.275,1.569,-.643,.071],[-.275,1.63,-.643,.078],[-.275,1.652,-.643,.051],[-.275,1.694,-.643,.059]],suit,8);
    for(const s of [-1,1]){
      rod([-.275,1.676,-.643],[-.339,1.931,-.672+s*.084],.006,worn);
      sweep([[-.307,1.8,-.65+s*.045,.009],[-.336,1.912,-.67+s*.075,.026,.009],[-.365,1.99,-.685+s*.104,.003]],lit,6);
    }
    // Left leg stretches out and the shoe lifts at its toe. The other
    // foot sits close to the chair, the knee bent over it.
    for(const s of [-1,1]){
      const out=s>0,x=out?.194:-.242,z=out?.597:.226;
      const p=(dx,h,d,w,r)=>[x+s*dx,h,z+d,w,r];
      sweep([p(0,1.565,-.111,.071,.026),p(.006,1.56,.006,.092,.025),p(.039,1.579,.145,.112,.026),p(.061,out?1.629:1.569,.254,.094,.018),p(.062,out?1.66:1.577,.291,.049,.011)],shade,8);
      sweep([p(.002,1.62,-.11,.062,.073),p(0,1.65,-.046,.099,.114),p(.013,1.667,.032,.098,.102),p(.034,1.645,.144,.111,.071),p(.063,out?1.676:1.621,.242,.093,.05),p(.066,out?1.679:1.592,.289,.043,.017)],suit,10);
      const knee=out?.305:.249;
      sweep([p(.005,1.634,-.018,.131,.132),p(.003,1.688,-.034,.149,.146),p(0,1.773,out?-.061:-.031,.141,.121),[x,1.977,out?.436:.224,.127,.148],[x,2.161,out?.354:.23,.146,.154],[x,2.323,knee,.149,.161],[x,2.436,knee,.152,.172],[x,2.493,knee-.064,.166,.174],[s*.181,2.471,.046,.17,.181],[s*.159,2.477,-.173,.182,.186],[s*.141,2.476,-.455,.196,.169]],suit,11);
      sweep([[x+s*.114,2.479,knee+.039,.012],[x+s*.077,2.414,knee+.111,.027],[x,2.345,knee+.151,.022],[x-s*.07,2.293,knee+.126,.012]],lit,6);
      sweep([[x,2.326,knee+.151,.012],[x,2.151,out?.498:.369,.012],[x,1.952,out?.592:.367,.014],p(.006,1.715,.105,.006)],lit,5);
      sweep([p(-.107,1.683,.067,.007),p(-.046,1.691,.113,.012),p(.068,1.67,.096,.013),p(.127,1.684,.036,.008)],lit,5);
      // Long frock coat tails drape over both sides of the seat.
      const hanging=(u,v)=>{
        const pleat=.039*Math.cos(13*u-2*v)+.022*Math.sin(21*u+3*v);
        return [s*(.278+.152*v+.113*Math.sin(Math.PI*v)+pleat),2.769-.382*u-v*(.655-.161*u)+.102*Math.sin(4*u-2*v),-.687+.864*u-.063*v+.025*Math.cos(7*u)];
      };
      g.grid(16,7,hanging,seat);
      sweep(Array.from({length:12},(_,i)=>[...hanging(i/11,1),.022]),suit,5);
    }
    // Vest and crumpled double lapels. The collar sits behind the bow.
    sweep([[0,2.352,-.402,.269,.209],[0,2.475,-.378,.361,.324],[0,2.596,-.368,.324,.298],[-.004,2.758,-.364,.284,.276],[-.006,2.899,-.39,.312,.231],[-.017,3.054,-.42,.364,.209],[-.011,3.142,-.423,.321,.178],[-.009,3.203,-.397,.188,.146]],suit,12);
    sweep([[0,2.497,-.11,.196,.108],[0,2.623,-.107,.183,.082],[0,2.787,-.114,.182,.068],[-.012,2.954,-.16,.138,.071],[-.026,3.078,-.191,.122,.074],[-.018,3.156,-.235,.112,.048]],lit,9);
    for(let i=0;i<5;i++){
      const h=2.569+i*.08,d=-.029-.017*i*i/4;
      beam([-.011,h,d-.028],[-.011,h,d+.013],.014,worn,.013,6);
      sweep([[-.163,h+.009,d-.065,.007],[-.056,h-.013,d-.002,.022],[.051,h-.016,d-.009,.017],[.134,h+.005,d-.05,.008]],suit,5);
    }
    for(const s of [-1,1]){
      sweep([[s*.161,3.174,-.317,.074,.042],[s*.232,3.096,-.233,.089,.048],[s*.192,3.016,-.16,.069,.041],[s*.241,2.995,-.178,.058,.035],[s*.182,2.92,-.118,.069,.04],[s*.15,2.776,-.071,.052,.033],[s*.181,2.571,-.042,.031,.024]],suit,7);
      sweep([[s*.136,3.166,-.262,.016],[s*.227,3.067,-.19,.014],[s*.132,3.01,-.132,.015],[s*.158,2.784,-.031,.009]],lit,6);
      sweep([[s*.136,3.174,-.273,.046],[s*.105,3.107,-.189,.042],[s*.111,3.001,-.152,.027],[.009,2.972,-.102,.015]],worn,6);
      sweep([[0,3.117,-.167,.022],[s*.083,3.139,-.18,.054,.027],[s*.106,3.132,-.208,.037,.026]],seat,7);
    }
    egg(0,3.117,-.158,.037,.037,.034,lit);
    sweep([[0,3.094,-.374,.148,.123],[-.005,3.223,-.36,.122,.121],[-.008,3.329,-.348,.109,.114]],lit,10);
    const line=head(-.011,3.393,-.329,.191,-.385,-.018,lit,shade,worn,lit,3);
    for(const s of [-1,1]){
      line([[s*.692,.385,.224,.091],[s*.785,.164,.149,.098],[s*.792,-.04,.169,.06],[s*.734,-.32,.112,.049]],suit,6);
      line([[s*.165,-.244,.8,.013],[s*.318,-.324,.749,.033],[s*.399,-.526,.632,.023],[s*.317,-.718,.583,.016]],suit,5);
      for(let j=0;j<3;j++)line([[s*.675,.438,-.02-j*.156,.061],[s*.8,.146,-.091-j*.17,.094],[s*.795,-.044,-.239-j*.15,.099],[s*.693,-.32,-.415-j*.123,.052],[s*.49,-.512,-.567-j*.083,.016]],j===1?lit:suit,5);
    }
    line([[-.463,.245,.604,.011],[-.221,.236,.777,.018],[.088,.256,.809,.014],[.33,.251,.711,.009]],suit,5);
    // One wrist bends toward the knee. The other curls over a scroll.
    sweep([[-.252,3.097,-.428,.117],[-.345,3.046,-.376,.139],[-.399,2.899,-.271,.123],[-.424,2.816,-.178,.123],[-.391,2.779,-.051,.122],[-.33,2.748,.083,.104],[-.291,2.738,.19,.087]],suit,10);
    sweep([[.24,3.098,-.415,.107],[.331,3.036,-.376,.143],[.383,2.893,-.317,.121],[.446,2.805,-.231,.127],[.475,2.79,-.13,.129],[.456,2.784,.023,.097],[.405,2.762,.102,.088]],suit,10);
    for(const [x,y,z] of [[-.291,2.738,.181],[.403,2.761,.101]]){
      rod([x,y,z-.021],[x,y,z+.031],.081,shade,.086);
      rod([x,y,z+.03],[x,y,z+.047],.078,worn,.07);
    }
    sweep([[.417,2.765,.109,.059],[.403,2.765,.156,.069,.044],[.372,2.741,.194,.071,.039],[.364,2.706,.204,.052,.029]],lit,8);
    sweep([[.354,2.767,.156,.023],[.314,2.735,.174,.026],[.304,2.69,.16,.018]],worn,6);
    for(let i=0;i<4;i++){
      const x=.324+i*.035,h=2.742-i*.005;
      sweep([[x,h,.178,.014],[x,h-.023,.212,.021],[x-.013,h-.062,.215,.019],[x-.029,h-.104,.196,.015],[x-.034,h-.113,.169,.011]],lit,6);
    }
    sweep([[-.291,2.729,.206,.053],[-.278,2.709,.249,.073,.043],[-.255,2.687,.309,.076,.041],[-.243,2.672,.34,.064,.022]],lit,8);
    // The manuscript folds down at the inner edge of his right knee.
    for(let j=0;j<3;j++){
      const edges=[[-.332,2.651,-.016],[-.244,2.652,.176],[-.201,2.647,.331],[-.142,2.61,.406],[-.092,2.564,.416],[-.039,2.562,.399],[-.018,2.602,.386]];
      const page=(u,v)=>{
        const t=u*(edges.length-1),n=Math.min(edges.length-2,Math.floor(t));
        const a=edges[n],b=edges[n+1],f=t-n;
        return [a[0]+f*(b[0]-a[0])+.073*(v-.5)+.009*j,a[1]+f*(b[1]-a[1])+.02*v+.009*j,a[2]+f*(b[2]-a[2])-.127*v+.014*j];
      };
      g.grid(12,2,page,j===2?worn:lit);
      sweep(Array.from({length:12},(_,i)=>[...page(i/11,0),.006]),j===2?worn:lit,4);
    }
    for(let i=0;i<4;i++){
      const x=-.304+.034*i,h=2.696-i*.004;
      sweep([[x,h,.299,.017],[x+.006,h-.005,.336,.02],[x+.013,h-.028,.359,.018],[x+.024,h-.057,.355,.014],[x+.032,h-.066,.326,.011]],lit,6);
    }
    sweep([[-.222,2.731,.263,.023],[-.175,2.7,.286,.025],[-.15,2.659,.304,.019]],worn,6);
    for(let i=firstY;i<g.vertices.length;i+=3)g.vertices[i]+=rise;
  }else if(id==='boston-glover'){
    frame(0,0,1.92);
    const {sweep,head}=gardenCast(g);
    const coat=0x514839,fold=0x3e392f,cloth=0x685a42,worn=0x867355,boot=0x463d33,metal=0x675742;
    const stone=0xa49e94,bed=Math.min(-.12,...[-1,1].flatMap(i=>[-1,1].map(j=>grade(.838*i,.838*j)-.06)));
    course(bed,.146-bed,1.676,1.676,0x908b82);
    course(.146,.12,1.563,1.563,stone);
    // Square ogee rolls below the tablet and under the projecting cornice.
    function moulding(profile){
      for(let i=1;i<profile.length;i++){
        const [a,r]=profile[i-1],[b,t,color]=profile[i];
        for(const s of [-1,1]){
          g.face([[-s*r,a,s*r],[s*r,a,s*r],[s*t,b,s*t],[-s*t,b,s*t]],color);
          g.face([[s*r,a,s*r],[s*r,a,-s*r],[s*t,b,-s*t],[s*t,b,s*t]],color);
        }
      }
    }
    moulding([[.266,.7815],[.31,.72,0xbab4a7],[.351,.717,stone],[.374,.66,0x8f897f],[.408,.645,stone],[.453,.598,0xb9b3a6],[.477,.57,stone]]);
    course(.477,1.075,1.14,1.14,0x9e988e);
    block(0,1.014,.578,1.006,1.012,.045,fold);
    block(0,1.014,.602,.97,.974,.014,0x534b41);
    for(const s of [-1,1]){
      block(s*.481,1.014,.61,.012,.968,.012,metal);
      block(0,1.014+s*.482,.61,.963,.012,.012,metal);
      for(const t of [-1,1])egg(.451*s,1.014+t*.45,.61,.016,.016,.012,cloth);
    }
    // Shallow groupings suggest the cast inscription at viewing distance.
    for(const [y,w] of [[1.386,.58],[1.3,.826],[1.248,.379],[1.15,.68],[1.106,.543],[1.034,.738],[.992,.712],[.949,.584],[.871,.799],[.83,.659],[.79,.707],[.703,.427],[.642,.289]]){
      block(0,y,.61,w,.009,.006,0x665e4e);
    }
    moulding([[1.552,.57],[1.579,.609,0x827e75],[1.621,.619,stone],[1.643,.653,0xb1ab9f],[1.687,.661,stone],[1.741,.707,0x868176],[1.756,.744,0x928e85]]);
    course(1.756,.114,1.488,1.488,stone);
    moulding([[1.87,.744],[1.927,.601,0xc0baae],[1.981,.562,stone]]);
    course(1.978,.006,1.124,1.124,stone);
    course(1.981,.104,1.0668,1.0668,fold);
    contact(0,0,1.676,1.676,.266);
    contact(0,0,1.283,1.283,1.756,0,.266);
    contact(0,0,1.488,1.488,1.981,0,1.756);
    contact(0,0,1.067,1.067,4.42,0,1.981);
    // The breech faces the path. The raised boot rests on the barrel.
    sweep([[.212,2.207,-.46,.139],[.244,2.214,-.164,.149],[.264,2.218,.131,.157],[.269,2.22,.245,.157],[.269,2.22,.273,.174],[.271,2.22,.299,.173],[.273,2.22,.312,.15],[.276,2.22,.36,.109],[.278,2.22,.377,.045],[.279,2.22,.413,.042],[.279,2.22,.455,.065],[.279,2.22,.486,.055],[.279,2.22,.503,.02]],fold,13);
    for(const z of [-.194,.207])rod([.26,2.218,z],[.26,2.218,z+.031],.164,metal);
    // Fabric runs from the clasp around his back and over the bent arm.
    const cloak=(u,v)=>{
      const a=-1.91+3.81*u,b=Math.sin(33*u+2.9*v)+.45*Math.sin(62*u-4*v);
      const r=.305+.183*v+.041*b;
      return [r*Math.sin(a)-.063*v,3.991-.414*u-v*(1.929-.566*u-.177*u*u)+v*.032*b,
        -.037-.08*v-(.212+.114*v+.042*b)*Math.cos(a)+.096*u*u];
    };
    g.grid(44,15,cloak,fold);
    for(const u of [0,.167,.352,.563,.747,.925,1])
      sweep(Array.from({length:11},(_,i)=>[...cloak(u,i*.1),i===10?.025:.017]),coat,5);
    sweep([[.393,3.629,.085,.086],[.419,3.553,.116,.134,.122],[.454,3.345,.091,.122,.11],[.457,3.053,.059,.123,.134],[.426,2.837,.052,.139,.147],[.417,2.677,.061,.089,.111]],coat,9);
    for(let i=0;i<3;i++)sweep([[.373+i*.065,3.612,.182,.029],[.396+i*.06,3.393,.177,.044],[.37+i*.058,2.979,.173,.048],[.368+i*.054,2.711+i*.034,.151,.016]],i===1?cloth:coat,6);
    // Staggered knees and flared, wrinkled leather riding boots.
    for(const s of [-1,1]){
      const up=s>0,x=up?.249:-.113,z=up?.156:-.079,y=up?2.368:2.085;
      const shank=(u,h,w,r,d)=>[x+s*u,y+h,z+w,r,d];
      sweep([shank(0,.052,-.111,.069,.047),shank(0,.076,-.045,.086,.075),shank(.01,.073,.058,.093,.082),shank(.041,.056,.17,.098,.061),shank(.072,.051,.271,.083,.048),shank(.08,.048,.302,.048,.035)],boot,9);
      sweep([shank(0,.014,-.114,.073,.013),shank(.004,.013,.017,.091,.016),shank(.045,.013,.178,.102,.016),shank(.077,.016,.29,.078,.013)],fold,7);
      sweep([shank(0,.077,-.012,.082,.096),shank(.003,.161,0,.079,.088),shank(.003,.287,.04,.094,.102),shank(.004,.403,.069,.112,.122),shank(.005,.51,.109,.107,.112),shank(.011,.596,.147,.122,.132)],boot,10);
      for(let j=0;j<3;j++){
        const h=.139+.049*j,w=.065+.016*j;
        sweep([shank(-.075,h+.023,w-.035,.009),shank(-.049,h,w+.018,.019),shank(.009,h+.018,w+.034,.018),shank(.069,h+.014,w+.01,.01)],coat,5);
      }
      sweep([shank(.003,.469,.103,.115,.124),shank(.004,.489,.108,.126,.138),shank(.01,.591,.139,.134,.146),shank(.011,.608,.137,.14,.143)],metal,10);
      const knee=shank(.011,.647,.161,.119,.136);
      sweep([shank(.011,.565,.131,.106,.114),knee,shank(.005,.719,.159,.137,.136),[s*.161,up?3.169:3.013,up?.153:.027,.156,.161],[s*.118,3.285,-.003,.163,.159]],cloth,10);
    }
    sweep([[0,3.127,-.045,.237,.148],[-.007,3.275,-.015,.296,.214],[-.018,3.442,0,.244,.181],[-.036,3.612,0,.257,.195],[-.038,3.773,.012,.319,.224],[-.057,3.887,-.009,.307,.197],[-.056,3.962,-.012,.204,.146],[-.039,3.981,0,.128,.112]],coat,12);
    sweep([[-.009,3.196,.133,.147,.061],[.013,3.344,.142,.15,.073],[.014,3.515,.152,.108,.072],[.013,3.762,.191,.062,.056],[.009,3.862,.161,.108,.059]],cloth,8);
    for(let i=0;i<6;i++)rod([.014,3.272+.071*i,.201],[.014,3.272+.071*i,.226],.014,worn);
    for(const s of [-1,1]){
      const band=[[-.037+s*.152,3.938,.112,.093,.058],[-.021+s*.169,3.838,.161,.079,.053],[s*.123,3.704,.196,.071,.046],[s*.072,3.557,.186,.051,.044],[s*.116,3.401,.179,.067,.048],[s*.174,3.217,.114,.073,.061],[s*.229,3.083,.033,.042,.044]];
      sweep(band,metal,7);
      for(const [x,h,z,,d] of band.slice(1,6))rod([x,h,z+d*.64],[x,h,z+d+.009],.019,worn);
      const a=s*.291-.052;
      sweep([[a,3.914,-.011,.064,.111],[a,3.888,.012,.134,.154],[a,3.841,.018,.147,.157]],metal,9);
      for(let i=0;i<8;i++){
        const angle=i*.357-.85,d=a+s*.143*Math.cos(angle),b=.019+.15*Math.sin(angle);
        rod([d,3.869,b],[d+s*.008,3.769+.015*Math.sin(i),b+.012],.014,cloth,.017);
      }
    }
    // Straight sword arm, upturned scabbard arm and gauntlets.
    sweep([[-.291,3.877,.002,.112],[-.366,3.791,.019,.126],[-.4,3.658,.059,.099],[-.444,3.525,.071,.104],[-.446,3.435,.124,.106],[-.468,3.297,.184,.077],[-.481,3.222,.208,.067]],coat,10);
    sweep([[.196,3.876,-.017,.097],[.276,3.806,-.021,.118],[.36,3.642,.024,.107],[.406,3.535,.094,.106],[.368,3.509,.166,.107],[.266,3.494,.239,.093],[.183,3.51,.271,.072]],coat,10);
    sweep([[-.46,3.339,.166,.112],[-.46,3.301,.182,.12],[-.48,3.214,.216,.083]],cloth,9);
    sweep([[.307,3.496,.219,.109],[.28,3.494,.245,.117],[.186,3.509,.278,.081]],cloth,9);
    sweep([[-.479,3.272,.193,.063],[-.486,3.197,.237,.074],[-.479,3.142,.258,.069],[-.46,3.105,.255,.052]],metal,9);
    sweep([[.223,3.495,.266,.064],[.164,3.503,.291,.074],[.122,3.52,.302,.073],[.068,3.529,.31,.049]],metal,9);
    for(let i=0;i<4;i++){
      const h=3.12+.032*i,a=.073+.031*i;
      sweep([[-.54,h,.264,.017],[-.51,h,.306,.021],[-.458,h,.325,.019],[-.439,h,.289,.012]],cloth,5);
      sweep([[a,3.573,.304,.016],[a,3.541,.356,.021],[a,3.483,.362,.019],[a,3.475,.33,.012]],cloth,5);
    }
    sweep([[-.434,3.236,.222,.029],[-.419,3.204,.27,.027],[-.451,3.173,.308,.018]],worn,6);
    sweep([[.197,3.563,.303,.03],[.166,3.577,.347,.026],[.127,3.548,.364,.017]],worn,6);
    rod([.025,3.596,.327],[.661,3.037,.05],.035,boot,.021);
    rod([.017,3.603,.33],[.057,3.568,.312],.043,worn);
    rod([.612,3.081,.072],[.665,3.035,.05],.028,metal);
    sweep([[-.447,3.065,.267,.029,.011],[-.354,2.762,.214,.024,.011],[-.264,2.437,.175,.019,.01],[-.187,2.087,.153,.004,.004]],worn,6);
    rod([-.519,3.309,.231],[-.447,3.064,.267],.023,metal);
    rod([-.541,3.046,.274],[-.368,3.095,.262],.017,worn);
    sweep([[-.537,3.041,.271,.014],[-.594,3.109,.267,.017],[-.606,3.2,.245,.016],[-.522,3.299,.231,.012]],metal,6);
    egg(-.522,3.302,.232,.038,.044,.035,worn);
    // Bare head turning past his left shoulder, curled temple rolls and stock.
    sweep([[-.039,3.9,0,.149,.138],[-.037,4.011,.011,.124,.116],[-.019,4.115,.036,.101,.101]],coat,10);
    for(let i=0;i<3;i++)sweep([[-.17,3.992-i*.038,.067,.017],[-.081,3.971-i*.039,.146,.03],[.022,3.973-i*.044,.164,.033],[.118,3.99-i*.03,.067,.015]],cloth,6);
    sweep([[-.015,3.973,.151,.033],[.014,3.921,.191,.059],[.006,3.837,.238,.049],[.016,3.783,.244,.022]],worn,7);
    const curl=head(-.008,4.244,.047,.174,.56,-.036,metal,fold,worn,coat,2);
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const q=-.14-.208*j;
      curl([[s*.617,.43,q,.134],[s*.773,.23,q,.176],[s*.795,-.14,q,.159],[s*.716,-.384,q-.052,.138],[s*.692,-.282,q+.072,.05]],j===1?cloth:coat,6);
    }
    for(const s of [-1,1])sweep([[-.229,3.924,.129,.031],[-.231+s*.067,3.956,.154,.038],[-.24+s*.083,3.907,.187,.028],[-.229,3.907,.171,.023]],cloth,6);
    egg(-.233,3.922,.184,.04,.04,.033,worn);
  }else if(id==='boston-collins'){
    // The face looks northeast along the mall. Erin and Liberty stand
    // across that axis, each against a short side of the tapering pier.
    const yaw=collinsBearing,stone=0xb2ada6,edge=0xa1988d,cut=0x766e62;
    const cast=0x47433e,deep=0x302f2c,rub=0x665e51,ridge=0x564f44;
    const {head,sweep}=gardenCast(g);
    frame(0,0,yaw);
    const low=Math.min(-.13,...[-1,1].flatMap(i=>[-1,1].map(j=>grade(i*1.54,j*1.02)-.06)));
    // Rectangular courses with a curved scotia under the beaded ledge.
    function slab(x,y,w,d,Y,W,D,c){
      const ring=(a,b,h)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>[x+u*a*.5,h,v*b*.5]);
      const p=ring(w,d,y),q=ring(W,D,Y);
      for(let j=0;j<4;j++)g.face([p[j],p[(j+1)%4],q[(j+1)%4],q[j]],c);
      g.face(q,c);
    }
    course(low,.197-low,3.073,2.032,stone);
    slab(0,.197,3.073,2.032,.239,2.754,1.721,stone);
    slab(0,.239,2.754,1.721,.311,2.521,1.486,stone);
    slab(0,.311,2.521,1.486,.413,2.389,1.352,stone);
    slab(0,.413,2.389,1.352,.49,2.351,1.324,stone);
    course(.49,.034,2.37,1.348,edge);
    course(.524,.057,2.323,1.3,stone);
    for(const t of [-1,1]){
      rod([-1.14,.554,t*.65],[1.14,.554,t*.65],.044,edge);
      rod([t*1.148,.554,-.65],[t*1.148,.554,.65],.044,edge);
      slab(t*.745,.581,.742,1.022,.636,.665,.936,stone);
      slab(t*.745,.636,.665,.936,.712,.60,.854,stone);
      slab(t*.745,.712,.60,.854,.994,.558,.814,stone);
      block(t*.747,1.006,0,.571,.03,.832,edge);
      contact(t*.746,0,.574,.822,3.308);
    }
    course(.581,.052,1.153,1.327,stone);
    slab(0,.633,1.153,1.327,.693,1.015,1.173,stone);
    slab(0,.693,1.015,1.173,.811,.95,1.05,stone);
    slab(0,.811,.95,1.05,3.457,.844,.968,stone);
    course(3.457,.048,.861,.982,edge);
    contact(0,0,3.073,2.032,.197);
    contact(0,0,2.478,1.451,.581);
    contact(0,0,.98,1.085,3.505);
    // Three rows of cut capitals, then the dates and biographical panel.
    const glyph={P:'04003041423202',A:'042044 1331',T:'0040 2024',R:'04003041322002 2244',I:'1030 2024 1434',C:'401001031444',K:'0004 400244',N:'04004440',D:'04003041433404',E:'40000444 0232',W:'0014223440',O:'103041433414030110',L:'000444',S:'4010011232433404'};
    const faceZ=y=>.526-(y-.811)*.0155;
    ['PATRICK','ANDREW','COLLINS'].forEach((word,i)=>{
      [...word].forEach((ch,j)=>{
        const x=(j-(word.length-1)*.5)*.09-.03,y=3.286-i*.131;
        for(const path of glyph[ch].split(' ')){
          for(let n=2;n<path.length;n+=2){
            const p=k=>[x+.015*path[k],y-.022*path[k+1]];
            const [a,b]=p(n-2),[u,v]=p(n);
            const r=.0043/Math.hypot(u-a,v-b),h=r*(b-v),d=r*(u-a);
            g.face([[a-h,b-d],[u-h,v-d],[u+h,v+d],[a+h,b+d]].map(([X,Y])=>[X,Y,faceZ(Y)+.0025]),cut);
          }
        }
      });
    });
    for(let i=0;i<17;i++){
      const y=2.868-i*.114-(i?.056:0),w=i===0?.346:i===16?.323:.624-.051*(i%3);
      for(let j=0;j<3;j++){
        const x=w*(j-1)/3;
        g.face([[x-w*.144,y],[x+w*.144,y],[x+w*.144,y+.018],[x-w*.144,y+.018]].map(([a,b])=>[a,b,faceZ(b)+.002]),0x968e82);
      }
    }
    // Collins is a herm. The roll below the cut chest runs across
    // the front, with narrow returns up either side of the shoulders.
    course(3.505,.054,.803,.913,deep);
    course(3.559,.039,.816,.936,ridge);
    slab(0,3.598,.779,.874,3.838,.749,.806,cast);
    rod([-.394,3.662,.385],[.394,3.662,.385],.084,cast);
    for(let j=-5;j<=5;j++)rod([j*.072-.008,3.662,.385],[j*.072+.008,3.662,.385],.088,ridge);
    slab(0,3.838,.749,.806,4.087,.829,.582,cast);
    slab(0,4.087,.829,.582,4.176,.641,.442,cast);
    slab(0,4.176,.641,.442,4.262,.355,.324,cast);
    for(const t of [-1,1]){
      sweep([[t*.363,3.717,.404,.026],[t*.373,3.923,.392,.033],[t*.403,4.066,.301,.037],[t*.407,4.109,.133,.038],[t*.393,4.109,-.282,.033]],ridge);
      sweep([[t*.305,4.144,.162,.022],[t*.141,4.192,.163,.034],[t*.105,4.321,.164,.024],[t*.124,4.445,.094,.018]],ridge);
    }
    sweep([[0,4.154,0,.184,.161],[0,4.315,.014,.143,.151],[0,4.53,.036,.159,.155]],cast,12);
    const detail=head(.005,4.619,.057,.282,.04,-.045,cast,deep,rub,deep,0);
    for(const t of [-1,1]){
      detail([[0,-.407,.843,.068],[t*.184,-.412,.867,.094],[t*.338,-.431,.811,.086],[t*.45,-.499,.722,.05],[t*.493,-.563,.623,.014]],ridge,7);
      detail([[t*.431,.169,.748,.041],[t*.354,.205,.784,.067],[t*.128,.112,.842,.052]],ridge);
      detail([[t*.532,-.345,.518,.054],[t*.392,-.73,.49,.098],[t*.208,-.859,.554,.084],[0,-.907,.547,.121]],deep);
    }
    detail([[0,-.599,.736,.138,.086],[0,-.794,.693,.247,.143],[0,-.956,.586,.179,.128],[0,-1.041,.416,.069]],cast,8);
    // Each woman is 7 ft 6 in tall. The floor-length pleats are the
    // surface of the skirt itself, with a second wrap over Liberty's hip.
    function robe(side){
      const liberty=side>0;
      frame(side*.708*Math.cos(yaw),-side*.708*Math.sin(yaw),yaw+side*Math.PI/2);
      const rings=[
        [1.037,.325,.263,.011,.019],[1.123,.296,.227,.004,.003],
        [1.424,.264,.203,.038,-.002],[1.787,.25,.197,.049,.009],
        [2.09,.239,.211,.046,.021],[2.32,.246,.216,.02,.01],
        [2.446,.19,.158,.009,0],[2.511,.186,.163,.003,.002]
      ];
      const n=42,base=g.vertices.length/3;
      for(let j=0;j<rings.length;j++){
        const [y,w,d,c,b]=rings[j];
        for(let k=0;k<n;k++){
          const a=2*Math.PI*k/n+.041*j*side+.062*Math.sin(k*2.32),
            i=base+j*n+k,q=base+j*n+(k+1)%n;
          const fold=k%3===0?-.033:k%3===1?.022:.006;
          g.ink(k%3===0?deep:k%3===1?ridge:cast);
          g.vertex(side*c+(w+fold)*Math.sin(a),y,b+(d+fold)*Math.cos(a));
          if(j)g.indices.push(i-n,q-n,i,q-n,q,i);
        }
      }
      sweep([[0,1.012,0,.317,.288],[0,1.046,0,.36,.298],[0,1.086,0,.313,.264]],deep,12);
      for(const t of [-1,1]){
        const p=.143*t,q=.239-t*side*.039;
        egg(p,1.079,q,.081,.059,.147,ridge);
        for(let j=0;j<4;j++)rod([p+t*(j-1)*.026,1.083,q+.075],[p+t*(j-1)*.026,1.061,q+.158-j*.016],.019,rub,.013);
      }
      sweep([[.008,2.365,0,.219,.171],[0,2.49,0,.187,.163],[-.021,2.678,.008,.237,.197],[-.024,2.807,.018,.261,.188],[-.013,2.899,0,.224,.143],[0,2.958,0,.102,.101],[0,3.11,0,.093,.087]],cast,12);
      for(const t of [-1,1]){
        sweep([[t*.243,2.261,-.174,.038],[t*.193,2.444,-.081,.064],[t*.192,2.518,.026,.058],[t*.117,2.535,.136,.046],[0,2.547,.166,.038]],ridge);
        sweep([[t*.206,2.871,-.113,.036],[t*.23,2.881,.036,.058],[t*.139,2.759,.173,.053],[t*.064,2.683,.207,.041],[-t*.118,2.569,.142,.018]],ridge);
      }
      sweep([[0,2.922,-.132,.08],[.006,3.011,-.106,.126],[.032,3.162,-.108,.117],[.019,3.212,-.063,.067]],deep);
      const crown=head(.008,3.135,.023,.157,-side*.174,.064,cast,deep,rub,deep,2);
      for(let j=-5;j<=5;j++){
        const a=j*.351,u=Math.sin(a),v=Math.cos(a),h=.717+.102*Math.cos(j*1.12);
        crown([[u*.642,h-.238,v*.692,.079],[u*.718,h-.061,v*.753,.13],[u*.807,h+.141,v*.817,.074],[u*.827,h+.212,v*.83,.009]],ridge,5);
        if(liberty)crown([[u*.633,h-.152,v*.714,.027],[u*.682+.173*v,h+.166,v*.726-.173*u,.108],[u*.746+.317*v,h+.305,v*.748-.317*u,.012]],rub,5);
        else if(j%2===0)for(const t of [-1,1])crown([[u*.685,h-.039,v*.727,.043],[u*.769+t*v*.146,h+.087,v*.777-t*u*.146,.114],[u*.776+t*v*.188,h+.17,v*.793-t*u*.188,.056]],rub,5);
      }
    }
    function hand(a,b,c){
      sweep([[...a,.057],[...b,.066,.047],[...c,.046,.031]],ridge);
      for(let j=-1;j<3;j++){
        const y=(j-.5)*.022;
        sweep([[b[0],b[1]+y,b[2]+.022,.014],[c[0],c[1]+y,c[2]+.021,.014],[c[0]-.022,c[1]+y-.009,c[2]+.002,.008]],rub,5);
      }
    }
    // Erin. Her near arm crosses in front of the bodice. The harp
    // sits edge-on to her, with its strings visible from the mall.
    robe(-1);
    sweep([[.18,2.866,0,.063],[.224,2.791,.029,.106],[.283,2.629,.082,.092],[.259,2.552,.183,.087],[.157,2.536,.246,.084],[-.128,2.594,.349,.052]],cast,10);
    sweep([[-.19,2.847,.01,.078],[-.269,2.772,.06,.096],[-.297,2.552,.129,.079],[-.24,2.699,.268,.059]],cast);
    hand([-.128,2.594,.349],[-.191,2.589,.389],[-.239,2.607,.351]);
    hand([-.24,2.699,.268],[-.184,2.726,.295],[-.135,2.697,.333]);
    sweep([[-.234,1.353,.211,.087],[-.225,1.665,.209,.088],[-.218,2.202,.238,.068],[-.197,2.61,.302,.041],[-.198,2.754,.362,.038]],ridge);
    const harp=[[-.241,1.356,.196,.046],[-.213,1.437,.363,.051],[-.19,1.777,.528,.041],[-.168,2.433,.595,.035],[-.165,2.591,.578,.054],[-.165,2.606,.519,.032],[-.189,2.589,.424,.039],[-.202,2.724,.31,.045]];
    sweep(harp,cast);
    // Intersect both curved rails at each string, including the bend
    // by the foot where a straight interpolation would miss the rail.
    const pin=(i,z)=>{
      const [x,y,b]=harp[i],q=harp[i+1],t=(z-b)/(q[2]-b);
      return [x+t*(q[0]-x),y+t*(q[1]-y),z];
    };
    for(let j=0;j<8;j++){
      const z=.329+j*.031;
      rod(pin(z<.363?0:z<.528?1:2,z),pin(z<.424?6:z<.519?5:4,z),.007,rub);
    }
    // Liberty. A tied overmantle hangs diagonally from the hip,
    // leaving the bronze toes and narrow pleats visible.
    robe(1);
    for(let i=0;i<12;i++){
      const a=i*.303-1.709,w=a+.303;
      const at=(t,r)=>[.018+.29*Math.sin(t+.099*r),2.465-r*(.934+.21*t),.016+(.211+.024*r)*Math.cos(t+.099*r)];
      g.face([at(a,1),at(w,1),at(w,.62),at(a,.62)],cast);
      g.face([at(a,.62),at(w,.62),at(w,.31),at(a,.31)],i===11?ridge:cast);
      g.face([at(a,.31),at(w,.31),at(w,0),at(a,0)],ridge);
      beam(at(a,1),at(w,1),.014,ridge,.014,5);
    }
    sweep([[-.113,2.472,-.189,.046],[-.213,2.516,-.169,.064],[-.289,2.48,-.073,.093],[-.244,2.452,.072,.066],[-.142,2.463,.163,.035]],ridge);
    sweep([[-.202,2.857,.023,.086],[-.276,2.755,.077,.114],[-.283,2.65,.183,.081],[-.226,2.569,.266,.082],[-.086,2.574,.341,.061]],cast,9);
    sweep([[.194,2.865,.022,.07],[.251,2.773,.052,.108],[.292,2.571,.064,.086],[.218,2.551,.242,.079],[.074,2.649,.333,.059]],cast);
    hand([-.086,2.574,.341],[-.078,2.595,.383],[-.047,2.595,.438]);
    hand([.074,2.649,.333],[.036,2.677,.374],[-.015,2.653,.385]);
    // The striped shield curves out over the feet. A spread eagle
    // crowns the stripes and the branch extends above the forearm.
    const shield=(u,v)=>[-.123+u*.231*(.09+.91*Math.min(1,Math.sqrt(v)*1.63)),1.092+1.504*v-.041*u*u,.305+.108*v+.063*(1-u*u)];
    sweep([[...shield(0,.003).slice(0,2),.297,.026,.029],[-.123,1.42,.345,.158,.055],[-.123,1.832,.376,.212,.068],[-.123,2.314,.389,.213,.071],[-.123,2.56,.394,.208,.056]],deep,10);
    for(let j=0;j<12;j++){
      const a=(j-6)/6,b=(j-5)/6;
      for(const [h,H] of [[0,.098],[.098,.215],[.215,.38],[.38,.801],[.801,1]])
        g.face([shield(a,h),shield(b,h),shield(b,H),shield(a,H)],h>.8?cast:j%2?deep:ridge);
      for(const v of [.8,1])beam(shield(a,v),shield(b,v),.013,rub,.013,5);
    }
    for(const t of [-1,1]){
      sweep([0,.098,.215,.38,.8,1].map(h=>[...shield(t,h),.025]),ridge);
      sweep([[-.126,2.43,.477,.034],[-.115+.101*t,2.49,.461,.044],[-.119+.186*t,2.505,.437,.024],[-.122+.18*t,2.39,.432,.013]],ridge);
      for(let i=1;i<=4;i++)rod([-.122+.035*t*i,2.48,.465],[-.122+.043*t*i,2.398-.015*i,.465],.011,rub,.005);
    }
    egg(-.124,2.405,.465,.038,.079,.033,rub);
    sweep([[.014,2.592,.343,.021],[.055,2.831,.358,.017],[.021,3.051,.379,.012],[-.013,3.239,.374,.004]],ridge);
    for(let j=0;j<11;j++){
      const t=j%2?1:-1,h=j*.042,a=.057-.005*j;
      sweep([[a,2.754+h,.37,.009],[a+t*.053,2.788+h,.373,.021,.014],[a+t*.079,2.825+h,.376,.003]],j%2?ridge:rub,5);
    }
    if(store)collinsCourt(g,x,z,parent,offset,addBench);
  }else if(id==='boston-sarmiento'){
    frame(0,0,1.92);
    const {sweep,head}=gardenCast(g);
    const patina=0x424943,raised=0x596057,shade=0x303932,drape=0x4a514a,edge=0x686c5e,deep=0x262d29;
    const floor=Math.min(-.14,...[-1,1].flatMap(i=>[-1,1].map(j=>grade(.6985*i,.6985*j)-.064)));
    course(floor,1.8288-floor,1.397,1.397,0xc0b9a7);
    contact(0,0,1.397,1.397,1.8288);
    contact(.345,-.014,.421,.58,2.277,0,1.8288);
    contact(-.186,.02,.708,.81,2.852,0,1.8288);
    contact(-.189,0,1.032,.744,4.358,0,2.852);
    contact(-.204,.057,.476,.492,4.877,0,4.358);
    // Broad, uneven planes in Compagnion's cast. Interpolate a few
    // sculpted sections, preserving the squared edges and displaced hips.
    function planes(rows,n,col,rough=.012,power=.57){
      const count=rows.length-1,levels=count*2;
      const bend=q=>Math.sign(q)*Math.pow(Math.abs(q),power);
      function at(u,v){
        const j=Math.min(count-1,Math.floor(v*count)),t=v*count-j;
        const a=rows[j],b=rows[j+1],phase=u===1?0:u*Math.PI*2;
        const m=k=>a[k]+(b[k]-a[k])*t;
        const wave=rough*(Math.sin(phase*7+v*18.57)+.6*Math.sin(phase*5-v*34.8));
        const wobble=rough*Math.sin(v*Math.PI)*Math.cos(phase*3+v*36);
        return [m(0)+(m(3)+wave)*bend(Math.sin(phase)),m(1)+wobble,m(2)+(m(4)+wave)*bend(Math.cos(phase))];
      }
      g.grid(n,levels,at,col);
      for(const v of [0,1]){
        const ring=Array.from({length:n},(_,i)=>at(v?i/n:1-i/n,v));
        g.face(ring,col);
      }
    }
    // Bronze block on his left. The figure occupies the opposite side
    // of the plain cement plinth, with shoes touching at the inner seam.
    planes([[.345,1.827,-.014,.206,.285],[.345,1.861,-.014,.21,.29],[.341,2.215,-.02,.206,.282],[.335,2.263,-.018,.198,.271],[.338,2.277,-.02,.178,.252]],16,shade,.005,.23);
    for(const s of [-1,1]){
      const a=-.182+s*.157,b=s>0?.043:-.018;
      planes([[a,1.825,b+.056,.145,.354],[a,1.87,b+.063,.154,.363],[a,1.944,b+.059,.159,.337],[a,1.993,b-.017,.149,.252],[a,2.043,b-.038,.137,.208]],16,shade,.008,.48);
      planes([[a,1.954,b-.012,.143,.219],[a,2.071,b-.017,.161,.221],[a,2.268,b-.026,.164,.205],[a+s*.008,2.578,b-.026,.161,.214],[a+s*.011,2.813,b-.005,.175,.232],[a,3.075,b,.181,.206],[a,3.382,b,.18,.174]],18,patina,.011);
      sweep([[a+s*.036,1.969,b+.188,.022],[a+s*.043,2.099,b+.203,.033],[a+s*.019,2.34,b+.182,.016],[a+s*.033,2.591,b+.191,.027],[a+s*.038,2.897,b+.215,.036]],raised,5);
      sweep([[a-s*.067,2.004,b+.159,.012],[a-s*.037,2.289,b+.176,.018],[a-s*.075,2.572,b+.185,.016],[a-s*.068,2.796,b+.202,.027]],shade,5);
      sweep([[a+s*.041,2.001,b-.212,.018],[a+s*.016,2.329,b-.238,.033],[a+s*.062,2.889,b-.223,.018]],drape,5);
    }
    planes([[-.179,2.801,-.054,.339,.264],[-.181,2.864,-.044,.36,.282],[-.174,3.103,-.042,.355,.281],[-.183,3.387,-.024,.343,.262],[-.17,3.647,-.033,.326,.257],[-.182,3.899,-.025,.354,.276],[-.193,4.122,-.044,.39,.279],[-.199,4.237,-.04,.406,.262],[-.194,4.288,-.025,.328,.208],[-.21,4.366,.003,.19,.185]],26,patina,.014,.59);
    // There is little daylight between either fist and the heavy coat.
    for(const s of [-1,1]){
      const a=-.186+s*.411,b=s>0?.048:-.014;
      planes([[a,3.228,b+.026,.096,.117],[a,3.29,b+.009,.106,.122],[a,3.466,b-.015,.111,.151],[a-s*.01,3.686,b-.042,.112,.169],[a-s*.015,3.88,b-.043,.128,.174],[a-s*.037,4.098,b-.072,.131,.174],[a-s*.063,4.218,b-.069,.135,.157],[a-s*.089,4.262,b-.068,.103,.128]],14,drape,.01);
      sweep([[a-s*.06,3.284,b+.113,.013],[a,3.311,b+.127,.021],[a+s*.068,3.282,b+.109,.013]],raised,6);
      planes([[a-s*.018,2.997,b+.11,.057,.077],[a-s*.004,3.038,b+.112,.09,.089],[a,3.12,b+.105,.088,.099],[a,3.202,b+.083,.081,.09],[a,3.266,b+.054,.079,.08]],12,raised,.006,.68);
      for(let i=0;i<4;i++){
        const x=a+s*(i-1.5)*.037,y=3.024+.009*i;
        sweep([[x,y+.091,b+.194,.013],[x,y+.034,b+.202,.022],[x,y,b+.177,.021],[x-s*.006,y-.008,b+.12,.012]],drape,5);
      }
      sweep([[a-s*.057,3.19,b+.157,.025],[a-s*.077,3.14,b+.188,.03],[a-s*.029,3.105,b+.211,.024]],edge,5);
      const x=-.181+s*.282;
      sweep([[x,2.82,.183,.043],[x+.002,3.021,.177,.046],[x+s*.019,3.331,.153,.035],[x-s*.006,3.682,.147,.038]],drape,6);
      sweep([[x,2.822,-.277,.022],[x,3.216,-.267,.036],[x-s*.044,3.664,-.28,.044],[x+s*.01,4.194,-.26,.032]],drape,6);
    }
    sweep([[-.189,2.811,.241,.021],[-.196,3.066,.237,.027],[-.186,3.322,.239,.023],[-.17,3.558,.23,.021],[-.17,3.808,.259,.014]],shade,5);
    for(const s of [-1,1]){
      const x=-.19+s*.056;
      sweep([[x,3.714,.253,.027,.036],[x+s*.081,3.926,.249,.082,.054],[x+s*.145,4.118,.204,.084,.069],[x+s*.09,4.156,.209,.058,.051],[x+s*.133,4.198,.181,.067,.066],[x+s*.057,4.308,.106,.085,.074]],drape,7);
      sweep([[x,3.752,.272,.013],[x+s*.116,4.066,.273,.019],[x+s*.141,4.117,.251,.018],[x+s*.092,4.158,.249,.009]],raised,5);
    }
    planes([[-.179,3.804,.231,.038,.034],[-.193,4.103,.219,.106,.059],[-.203,4.279,.141,.122,.121],[-.207,4.36,.082,.14,.115]],12,raised,.006);
    // Drape folded over his right shoulder, split into long descending ridges.
    planes([[-.406,2.797,.167,.105,.093],[-.412,2.842,.177,.146,.116],[-.422,3.135,.167,.124,.118],[-.412,3.551,.169,.113,.108],[-.449,3.974,.164,.122,.149],[-.474,4.193,.104,.126,.194],[-.441,4.289,.015,.141,.19],[-.425,4.328,-.031,.098,.154]],16,drape,.012,.52);
    for(let i=0;i<4;i++){
      const x=-.512+.061*i;
      sweep([[x+.021,2.824,.262,.018],[x+.004,3.024,.275,.036],[x+.018,3.507,.266,.024],[x-.005,3.911,.291,.036],[x-.028,4.119,.284,.031],[x-.027,4.26,.196,.039],[x-.006,4.313,-.019,.034],[x,4.203,-.208,.031],[x+.015,4.038,-.257,.017]],i%2?drape:raised,6);
    }
    // The brow projects over deeply set eyes. Sparse hair at the temples
    // continues down the jaw, leaving the high rounded crown clear.
    planes([[-.202,4.227,.021,.179,.163],[-.211,4.361,.022,.183,.162],[-.209,4.487,.04,.166,.168]],14,patina,.008);
    const face=head(-.206,4.609,.059,.269,-.047,.097,drape,deep,raised,drape,3);
    for(const s of [-1,1]){
      face([[s*.071,.128,.854,.053],[s*.237,.207,.799,.075],[s*.403,.167,.726,.062],[s*.614,.066,.549,.038]],edge);
      face([[s*.126,-.053,.816,.023],[s*.293,-.096,.782,.034],[s*.477,-.069,.667,.026]],shade,5);
      face([[s*.182,-.181,.782,.026],[s*.397,-.184,.721,.084],[s*.553,-.261,.597,.089],[s*.499,-.464,.606,.049]],raised,6);
      face([[s*.164,-.309,.807,.027],[s*.238,-.38,.77,.032],[s*.358,-.569,.708,.025],[s*.31,-.684,.632,.015]],shade,5);
      face([[s*.029,-.489,.803,.024],[s*.158,-.504,.787,.035],[s*.289,-.599,.735,.019]],raised,5);
      face([[s*.271,-.537,.745,.018],[s*.208,-.542,.773,.024],[s*.024,-.519,.801,.031]],deep,5);
      face([[s*.634,.404,.246,.097],[s*.772,.268,.136,.141],[s*.795,-.026,.201,.142],[s*.712,-.304,.285,.142],[s*.661,-.546,.313,.131],[s*.427,-.751,.436,.062]],shade,7);
      for(let i=0;i<4;i++){
        const a=.723+.036*i,b=.313-.106*i;
        face([[s*(a-.048),.341,b,.056],[s*a,.104,b+.046,.092],[s*(a+.017),-.129,b+.102,.073],[s*(a-.058),-.431,b+.147,.082],[s*(a-.143),-.6,b+.215,.036]],i%2?patina:drape,5);
      }
    }
    for(let j=0;j<3;j++){
      const y=.255+.121*j,z=.792-.046*j;
      face([[-.463,y,.55-.024*j,.013],[-.216,y+.027,z-.04,.024],[.031,y,z,.021],[.235,y+.012,z-.039,.023],[.452,y+.024,.563-.031*j,.011]],j===1?patina:raised,5);
    }
    face([[0,.123,.804,.052],[0,-.123,.882,.076],[0,-.281,.957,.115],[0,-.361,.839,.061]],raised,7);
    face([[-.31,-.684,.654,.043],[-.149,-.724,.72,.069],[.091,-.744,.71,.076],[.289,-.706,.672,.047]],drape,6);
  }else if(id==='boston-eriksson'){
    const {sweep,head}=gardenCast(g);
    const angle=-Math.PI/2,red=0x995f4b,rust=0x774a39,edge=0xad7660,sand=0xa26a52;
    // The old fountain is a raised planting bed. The same registered
    // way supplies its outer limit to the existing regional grass mask.
    frame();
    const ring=erikssonRim,n=ring.length;
    const arc=(i,t)=>{
      const [a,b,c,d]=[-1,0,1,2].map(j=>ring[(i+j+n)%n]);
      return b.map((v,j)=>.5*(2*v+t*(c[j]-a[j]+t*(2*a[j]-5*v+4*c[j]-d[j]+t*(3*v-3*c[j]+d[j]-a[j])))));
    };
    const courseAt=(i,t)=>{
      const [x,z]=arc(i,t),a=arc(i,t-.01),b=arc(i,t+.01);
      const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
      const row=(r,h)=>[x+r*dz/l,h,z-r*dx/l];
      const h=Math.min(-.19,grade(x,z)-.04);
      return [row(.184,h),row(.184,.405),row(.156,.504),row(.093,.567),row(0,.59),row(-.093,.567),row(-.156,.504),row(-.184,.405),row(-.184,.341)];
    };
    for(let i=0;i<n;i++){
      for(let j=0;j<2;j++){
        const a=courseAt(i,j*.5),b=courseAt(i,(j+1)*.5);
        for(let m=0;m<8;m++)g.face([a[m],b[m],b[m+1],a[m+1]],m>1&&m<6?0xaaa899:0x918f84);
        g.face([[0,.365,.25],b[8],a[8]],i%2?0x695241:0x64503f);
        const x=a[4][0],z=a[4][2],u=b[4][0],w=b[4][2];
        contact((x+u)/2,(z+w)/2,Math.hypot(x-u,z-w)+.027,.365,.574,Math.atan2(z-w,u-x));
        if(!j){
          const span=Math.hypot(u-x,w-z);
          const joint=(m,d)=>{
            const [px,py,pz]=a[m];
            return [px+.021*(px-x)+d*(u-x)/span,py+.004,pz+.021*(pz-z)+d*(w-z)/span];
          };
          for(let m=1;m<7;m++)g.face([joint(m,-.006),joint(m,.006),joint(m+1,.006),joint(m+1,-.006)],0x757167);
        }
        // Low clustered foliage sits inside the granite. Never scatter
        // across either path. Species and seasonal colour are estimates.
        for(let k=0;k<3;k++){
          const f=.687+.069*k+.015*Math.sin(i+j);
          const x0=(x+(u-x)*(.22+.277*k))*f,z0=.25+(z+(w-z)*(.22+.277*k)-.25)*f;
          for(let v=0;v<5;v++){
            const t=v*1.257+i+j,s=Math.sin(t),c=Math.cos(t);
            const tip=[x0+.155*s,.423+.044*Math.cos(3*i+v+k),z0+.155*c];
            g.face([[x0,.343,z0],[x0+.088*s+.044*c,.434,z0+.088*c-.044*s],tip,[x0+.088*s-.044*c,.434,z0+.088*c+.044*s]],v%2?0x52643c:0x68773f);
          }
          if((i+2*j+k)%4===1){
            for(let v=0;v<5;v++){
              const t=v*1.257;
              g.face([[x0,.423,z0],[x0+Math.sin(t)*.056,.45,z0+Math.cos(t)*.056],[x0+Math.sin(t+1.257)*.056,.45,z0+Math.cos(t+1.257)*.056]],i%2?0xdbac62:0xb57060);
            }
          }
        }
      }
    }
    // One projecting scroll at each transition between a long flank
    // and a short return. The carved head is relief, not separate art.
    for(const i of [1,6,9,15]){
      const [x,z]=ring[i],a=Math.sign(x),b=Math.sign(z-.25);
      sweep([[x,.42,z,.136],[x,.534,z,.163],[x+.066*a,.586,z+.075*b,.102],[x+.101*a,.549,z+.152*b,.066]],0x9e9a8d,7);
      for(const s of [-1,1])sweep([[x+.092*s,.571,z+.027*b,.031],[x+.14*s,.523,z+.093*b,.044],[x+.106*s,.479,z+.16*b,.027],[x+.075*s,.517,z+.162*b,.011]],0x8a867d,5);
    }
    // Only low contacts inside the oval. Keep the crescent approaches open.
    for(let j=0;j<17;j++){
      const x=-6.4+.8*j;
      const span=a=>ring.flatMap(([u,v],i)=>{
        const [w,h]=ring[(i+1)%n];
        return (u>a)!==(w>a)?[v+(h-v)*(a-u)/(w-u)]:[];
      });
      const l=span(x-.33),r=span(x+.33);
      if(l.length===2&&r.length===2){
        const u=Math.max(Math.min(...l),Math.min(...r)),v=Math.min(Math.max(...l),Math.max(...r));
        if(v>u)contact(x,(u+v)/2,.803,v-u,.352);
      }
    }
    // Local y=0 is the Mall path. Granite at .745 plus 108 inches
    // of sandstone puts the crown at the observed 3.49 m course.
    frame(0,0,angle);
    const h=3.488;
    course(.321,.424,2.273,2.491,0xa5a090);
    contact(0,0,2.273,2.491,.745);
    function slope(low,top,a,b,c,d,color){
      for(const s of [-1,1]){
        g.face([[-s*a,low,s*b],[s*a,low,s*b],[s*c,top,s*d],[-s*c,top,s*d]],color);
        g.face([[s*a,low,s*b],[s*a,low,-s*b],[s*c,top,-s*d],[s*c,top,s*d]],color);
      }
    }
    course(.745,.428,2.043,2.089,red);
    slope(1.173,1.336,1.0215,1.0445,.807,.784,sand);
    course(1.336,.214,1.614,1.568,red);
    slope(1.55,1.793,.807,.784,.658,.652,sand);
    slope(1.793,2.832,.658,.652,.569,.572,red);
    course(2.832,.169,1.184,1.19,rust);
    course(3.001,.045,1.221,1.224,sand);
    slope(3.046,3.317,.61,.612,.749,.747,red);
    course(3.317,.078,1.52,1.514,sand);
    slope(3.395,h,.76,.757,.437,.432,edge);
    course(h-.001,.04,.892,.882,bronze);
    contact(0,0,2.043,2.089,1.336);
    contact(0,0,1.614,1.568,1.793);
    contact(0,0,1.35,1.33,3.047);
    contact(0,0,1.52,1.514,h+.04,0,3.047);
    // A rounded forefoot and lapstrake hull. Upper plank ends rise to
    // meet the long neck of the dragon. The two eyes flank its open jaw.
    for(const s of [-1,1]){
      g.grid(12,1,(u,v)=>[s*.741*u,.334+v*.411,1.241+.345*(1-u*u)],0xa5a090);
      for(let j=0;j<8;j++)g.face([[0,.745,1.231],[s*.741*j/8,.745,1.241+.345*(1-(j/8)**2)],[s*.741*(j+1)/8,.745,1.241+.345*(1-((j+1)/8)**2)]],0xa5a090);
      for(let j=0;j<5;j++)g.grid(10,1,(u,v)=>{
        const z=1.037+.458*(1-u*u);
        return [s*u*.749,.741+(.078+.076*(1-u)**2)*(j+v),z+.034*v];
      },j%2?red:sand);
      g.grid(10,1,(u,v)=>[s*u*.749,1.131+.38*(1-u)**2,1.034+v*(.458*(1-u*u)+.037)],red);
    }
    sweep([[0,.746,1.491,.082],[0,.999,1.498,.077],[0,1.396,1.495,.057],[0,1.604,1.516,.078],[0,1.693,1.578,.098],[0,1.672,1.689,.079],[0,1.648,1.731,.054]],red,9);
    sweep([[0,1.55,1.492,.057],[0,1.519,1.601,.067],[0,1.555,1.704,.043]],sand,7);
    for(const s of [-1,1]){
      egg(s*.074,1.707,1.609,.031,.03,.034,rust);
      rod([s*.06,1.728,1.532],[s*.097,1.798,1.495],.036,edge,.008);
      for(let j=0;j<3;j++)beam([s*.054,1.618,1.613+j*.039],[s*.051,1.575,1.622+j*.039],.014,edge,.003,5);
    }
    contact(0,1.37,1.493,.443,1.158);
    contact(0,1.546,.205,.414,1.803);
    // A continuous interlaced band, leafy corner scrolls, and the
    // opposed birds facing a plant beneath the front slab.
    for(let i=0;i<4;i++){
      frame(0,0,angle+i*Math.PI/2);
      for(const s of [-1,1]){
        g.grid(44,1,(u,v)=>{
          const t=u*11*Math.PI;
          return [1.178*(u-.5),2.921+s*.051*Math.sin(t)+(v-.5)*.034,.608+.012*s*Math.cos(t)];
        },s>0?edge:sand);
        const a=.671*s;
        for(let j=0;j<3;j++){
          const z=.757-j*.037;
          sweep([[a*.76,1.554,z,.014],[a*.884,1.573+j*.031,z,.029],[a,1.598+j*.041,z,.032],[a*.914,1.722+j*.039,z-.064,.004]],j===1?red:edge,5);
        }
      }
      if(i%2===0){
        const r=i?[.25,.613,.483,.735,.854,.329]:[.708,.494];
        r.forEach((w,j)=>block(0,2.535-.109*j,.605+.008*j,w,.014,.011,rust));
        for(const s of [-1,1]){
          sweep([[s*.554,3.264,.723,.03],[s*.425,3.174,.7,.056],[s*.284,3.146,.695,.067],[s*.218,3.187,.716,.046],[s*.184,3.243,.728,.044],[s*.109,3.242,.738,.012]],sand,6);
          sweep([[s*.387,3.156,.709,.028],[s*.482,3.247,.752,.029],[s*.571,3.26,.75,.014],[s*.587,3.191,.736,.006]],edge,6);
          sweep([[0,3.036,.639,.015],[0,3.166,.713,.029],[s*.054,3.24,.732,.032],[s*.095,3.276,.744,.009]],edge,5);
        }
      }else{
        // The landing and the hall are two different shallow reliefs.
        block(0,2.268,.625,.829,.874,.033,0x514638,0,0,-.085);
        block(0,2.268,.646,.781,.819,.019,0x65584a,0,0,-.085);
        const z=y=>.659-.085*(y-2.268);
        const bar=(a,b,r=.011,c=light)=>beam([a[0],a[1],z(a[1])],[b[0],b[1],z(b[1])],r,c,r,5);
        const person=(x,y,j)=>{
          bar([x,y+.036],[x+.002,y+.092],.034,bronze);
          bar([x,y],[x-.017,y-.116],.031);
          bar([x,y-.029],[x+(j?.078:-.052),y+(j?.021:-.061)],.012);
          bar([x-.014,y-.111],[x-.048,y-.181],.012,bronze);
          bar([x-.014,y-.111],[x+.028,y-.18],.011,bronze);
        };
        if(i===1){
          for(let j=0;j<4;j++){
            bar([-.38,2.471-.077*j],[-.13,2.403-.082*j],.014,bronze);
            bar([-.13,2.403-.082*j],[.213,2.203-.071*j],.012,bronze);
            bar([.18,2.135-.066*j],[.364,2.127-.066*j],.006);
          }
          person(-.258,2.521,0);person(-.074,2.428,1);person(.071,2.16,0);person(-.167,2.099,0);
        }else{
          bar([-.36,2.073],[.374,2.073],.025);
          for(let j=-1;j<=1;j++){
            const a=j*.241;
            bar([a-.069,2.611],[a+.049,2.401],.012,bronze);
            bar([a+.072,2.611],[a-.051,2.401],.012,bronze);
            bar([a,2.485],[a,2.505],.062);
            bar([a,2.061],[a,1.877],.013,bronze);
            person(a,2.255,j===0);
          }
        }
      }
    }
    frame(0,0,angle);
    // The right foot steps forward and turns out. Both thin sandal
    // soles meet the plate. Pleats in the short tunic open over the knee.
    const metal=0x605346,rimLight=0x796651,fabric=0x4a4139;
    for(const s of [-1,1]){
      const a=s<0?-.241:.189,b=s<0?.124:-.121;
      sweep([[a,3.52,b+.071,.098,.178],[a,3.564,b+.071,.092,.175],[a,3.622,b+.023,.08,.118],[a,3.672,b,.071,.076]],metal,8);
      for(let j=0;j<2;j++)sweep([[a-.086,3.549,b+.121+j*.049,.012],[a,3.602-j*.017,b+.116+j*.049,.016],[a+.086,3.549,b+.12+j*.049,.01]],rimLight,5);
      const knee=s<0?[-.206,4.197,.218]:[.182,4.213,-.041];
      sweep([[a,3.604,b,.069],[a,3.739,b,.066],[a+.003,3.966,b+.016,.107],[a,4.08,b+.044,.096],[...knee,.102],[knee[0]*.952,4.327,knee[2]-.037,.119],[s*.148,4.514,knee[2]-.081,.148],[s*.126,4.7,-.034,.142]],metal,9);
      sweep([[a,3.639,b,.078],[a,3.665,b,.083],[a,3.688,b,.076]],fabric,7);
    }
    g.grid(42,4,(u,v)=>{
      const t=u*2*Math.PI,c=Math.cos(t),s=Math.sin(t),fold=.023*Math.cos(14*t)*(1-v);
      return [(.317-.061*v+fold)*s,4.507+.342*v+.056*s*(1-v),(.241-.036*v+fold)*c-.029+.071*(1-v)*Math.max(0,-s)];
    },fabric);
    g.grid(42,1,(u,v)=>{
      const t=2*Math.PI*u,s=Math.sin(t),fold=.023*Math.cos(14*t);
      return [(.321+fold)*s,4.508+.056*s+.033*v,(.245+fold)*Math.cos(t)-.029+.071*Math.max(0,-s)];
    },rimLight);
    sweep([[0,4.683,-.033,.284,.218],[0,4.819,-.038,.271,.222],[-.017,4.961,-.026,.226,.192],[-.044,5.076,-.006,.212,.161],[-.063,5.241,.014,.246,.182],[-.076,5.383,.026,.285,.189],[-.071,5.468,.031,.287,.156],[-.067,5.534,.032,.154,.106],[-.082,5.677,.052,.094,.092]],metal,11);
    // Scale shirt, studded belt and a sheathed knife at the left hip.
    sweep([[-.035,4.974,-.024,.234,.191],[-.043,4.999,-.013,.236,.19],[-.044,5.056,-.009,.226,.175]],fabric,11);
    for(let j=-3;j<=3;j++){
      const t=.381*j,x=.231*Math.sin(t)-.038,z=.185*Math.cos(t)-.014;
      beam([x,5.014,z-.023],[x,5.015,z+.013],.014,rimLight,.012,5);
    }
    for(let j=0;j<3;j++)for(let k=-4;k<5;k++){
      const y=5.102+j*.059,t=k*.282+.088*(j%2),x=-.051-.008*j+(.224+j*.013)*Math.sin(t),z=.006+.006*j+(.17+j*.008)*Math.cos(t);
      g.face([[x-.036,y+.022,z-.017],[x,y-.021,z+.021],[x+.036,y+.022,z-.017]],j===1?metal:rimLight);
    }
    for(const s of [-1,1]){
      const x=-.063+s*.112;
      beam([x,5.369,.147],[x,5.368,.198],.088,metal,.076,9);
      beam([x,5.368,.196],[x,5.368,.221],.035,rimLight,.018,8);
    }
    sweep([[.091,5.124,.186,.018],[.126,5.027,.157,.031],[.162,4.973,.149,.05],[.251,4.831,.148,.041],[.291,4.707,.073,.014]],fabric,6);
    rod([.081,5.026,.169],[.174,5.081,.16],.015,rimLight);
    // A speaking horn passes behind the relaxed right wrist.
    sweep([[-.282,5.418,.026,.1],[-.344,5.339,-.014,.122],[-.405,5.201,-.064,.085],[-.447,5.087,-.057,.073],[-.438,5.01,-.036,.069],[-.379,4.941,-.061,.077],[-.265,4.852,-.144,.059],[-.228,4.808,-.174,.036]],metal,8);
    sweep([[-.324,5.36,-.011,.124],[-.373,5.274,-.031,.118],[-.39,5.238,-.043,.112]],fabric,8);
    sweep([[-.118,4.889,-.224,.019],[-.217,4.817,-.189,.027],[-.294,4.773,-.147,.036],[-.373,4.766,-.11,.054],[-.442,4.776,-.092,.067],[-.469,4.789,-.087,.079]],rimLight);
    rod([-.473,4.789,-.087],[-.481,4.793,-.086],.063,dark);
    for(let j=0;j<4;j++){
      const a=-.276+.018*j;
      sweep([[a,4.855,-.154,.012],[a-.014,4.816,-.147,.014],[a+.002,4.78,-.171,.011]],metal,5);
    }
    head(-.092,5.784,.07,.183,-.222,-.147,metal,dark,rimLight,fabric,2);
    // The visor is a bare hand. Carry the deltoid into the sleeve and
    // preserve the wedge of daylight above the brow and under the elbow.
    sweep([[.111,5.421,.028,.104],[.221,5.467,.031,.126],[.315,5.526,.061,.099],[.436,5.617,.087,.088],[.504,5.691,.117,.077],[.504,5.755,.148,.074],[.426,5.851,.176,.082],[.311,5.952,.21,.066],[.209,6.016,.234,.047],[.154,6.038,.244,.036]],metal,9);
    sweep([[.147,5.442,.024,.127],[.218,5.477,.033,.131],[.279,5.508,.043,.119]],fabric,8);
    sweep([[.165,6.035,.24,.036],[.112,6.048,.246,.031,.061],[.054,6.046,.248,.029,.064]],metal);
    for(let j=0;j<4;j++){
      const z=.198+j*.032;
      sweep([[.073,6.048,z,.015],[.01,6.051,z-.006,.014],[-.055+.006*Math.abs(j-1),6.029,z-.012,.009]],metal,5);
    }
    sweep([[.157,6.031,.209,.02],[.111,5.991,.178,.016],[.066,5.988,.171,.012]],metal,6);
  }else if(id==='boston-morison'){
    frame(0,0,1.92);
    const rock=0xc5ae91;
    const low=Math.min(-.15,grade(-.671,.42)-.08,grade(.661,-.43)-.08);
    block(0,(low+1.86)/2,0,1.186,1.86-low,.847,rock);
    for(const s of [-1,1]){
      rod([s*.527,low,0],[s*.389,1.799,-.039],.319,rock,.227);
      block(s*.538,.76,.152,.329,1.72,.508,rock,.152*s,.092*s);
    }
    egg(-.074,1.835,-.037,.589,.163,.465,rock,.103);
    contact(0,0,1.63,1.07,1.867);
    contact(0,.243,.829,1.118,2.932);
    egg(0,1.995,-.056,.307,.173,.249,dark);
    for(const s of [-1,1]){
      const knee=[.202*s,2.021-.109*s,.528],ankle=[.171*s,1.523-.148*s,.611];
      rod([s*.126,1.996,-.039],knee,.157,bronze,.126);
      rod(knee,ankle,.129,bronze,.078);
      egg(ankle[0],ankle[1]-.052,.67,.079,.078,.137,dark,0,.32);
      for(let i=0;i<3;i++)rod([ankle[0]-.052,ankle[1]-.018-i*.026,.748],[ankle[0]+.052,ankle[1]-.018-i*.026,.748],.006,light);
    }
    egg(0,2.302,-.014,.303,.387,.211,bronze,.089);
    for(const s of [-1,1]){
      rod([s*.149,2.551,.088],[.015,2.258,.21],.044,light,.018);
      rod([s*.246,2.493,0],[s*.327,2.158,.195],.1,bronze,.073);
    }
    rod([-.327,2.158,.195],[-.106,2.221,.422],.075,bronze,.052);
    palm([-.106,2.221,.422],[-.024,2.197,.446]);
    rod([.327,2.158,.195],[.373,1.993,.401],.079,bronze,.05);
    palm([.373,1.993,.401],[.403,1.911,.454]);
    for(const s of [-1,1]){
      rod([s*.054,2.21,.393],[s*.054,2.101,.528],.034,dark,.05);
      egg(s*.054,2.1,.534,.04,.037,.022,seam);
    }
    bust(-.026,2.744,.038,.859,0,0);
    egg(-.028,2.871,.059,.171,.077,.178,dark);
    egg(-.029,2.839,.193,.148,.023,.119,bronze);
    for(let i=0;i<5;i++){
      const t=i*Math.PI*.4;
      rod([-.311,.457,.441],[-.311+.119*Math.sin(t),.457+.119*Math.cos(t),.442],.041,bronze,.009);
    }
    egg(.143,.264,.441,.089,.058,.032);
    for(const s of [-1,1])for(let i=0;i<4;i++)rod([.143+s*.062,.222+i*.021,.439],[.143+s*.128,.184+i*.045,.445],.009,dark);
  }else if(id==='boston-spirit-of-giving'){
    frame(0,0,1.92);
    const granite=0xac9e87,patina=0x465948;
    // The shallow pool lies in front of the figure, not under its centre.
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12,b=a+Math.PI/12;
      const u=2.37*Math.cos(a),v=2.13+1.36*Math.sin(a),p=2.37*Math.cos(b),q=2.13+1.36*Math.sin(b);
      g.face([[0,.19,2.13],[u,.19,v],[p,.19,q]],0x778784);
      const t=Math.atan2(v-q,p-u),w=Math.hypot(u-p,v-q);
      const low=Math.min(-.1,grade(u,v)-.05);
      block((u+p)/2,(low+.32)/2,(v+q)/2,w+.055,.32-low,.206,granite,t);
      contact((u+p)/2,(v+q)/2,w,.21,.32,t);
    }
    stepsMall(1.18,2.42,1.72,granite);
    g.disk(0,0,1.18,.493,.688,granite,.546,16);
    g.disk(0,0,1.673,.09,.579,dark,.521,16);
    contact(0,0,1.4,1.4,4.18);
    rod([0,1.73,0],[.012,3.032,.071],.339,patina,.18);
    egg(.015,3.158,.064,.288,.439,.194,patina,-.12);
    for(let i=0;i<12;i++){
      const a=i*.524;
      rod([.333*Math.cos(a),1.789,.34*Math.sin(a)],[.184*Math.cos(a+.7),3.066,.061+.182*Math.sin(a+.7)],.053,patina,.031);
    }
    for(const s of [-1,1]){
      const high=s<0?.21:-.12;
      rod([s*.155,3.351,-.064],[s*.72,3.659+high,-.242],.147,patina,.092);
      for(let i=0;i<9;i++){
        const u=1.25-i*.082,y=3.914+high-i*.104;
        rod([s*.272,3.306-i*.019,-.136],[s*u,y,-.348],.087,patina,.017);
        rod([s*.298,3.296-i*.016,-.078],[s*u*.77,y-.025,-.22],.067,0x536450,.018);
      }
    }
    rod([-.201,3.393,.079],[-.667,3.239,.258],.103,patina,.068);
    rod([-.667,3.239,.258],[-1.037,3.165,.414],.071,patina,.044);
    palm([-1.037,3.165,.414],[-1.143,3.168,.447]);
    rod([.245,3.339,.066],[.383,3.047,.235],.106,patina,.082);
    rod([.383,3.047,.235],[.021,3.123,.369],.083,patina,.057);
    palm([.021,3.123,.369],[-.071,3.123,.396]);
    for(let i=0;i<3;i++)egg(.032+i*.064,3.194,.342,.062,.091,.074,light);
    bust(.07,3.729,.134,.946,0,.147);
    for(let i=0;i<6;i++)egg(.191,3.849-i*.081,.029,.082,.089,.096,dark);
  }else if(id==='boston-ether'){
    const {sweep,head}=gardenCast(g);
    const yaw=.446,ash=0xa59e93,stone=0xbab4aa,lit=0xcfc9bd,cut=0x776f64;
    const marble=0xdcd4c5,leaf=0xafa595,shade=0x948b7e,red=0x986f5b;
    frame(0,0,yaw);
    course(-.17,.34,6.64,6.64,ash);
    course(.17,.049,6.36,6.36,0x77887c);
    contact(0,0,6.64,6.64,.22);
    // Keep the water, stone and actual occupied heights distinct.
    course(.208,1.854,2.124,2.124,stone);
    course(2.062,.134,2.195,2.195,ash);
    course(2.196,.222,2.114,2.114,stone);
    course(2.418,.083,2.197,2.197,cut);
    course(2.501,.115,2.313,2.313,lit);
    course(2.616,.184,2.187,2.187,stone);
    course(2.8,.123,2.052,2.052,ash);
    course(2.923,.222,1.94,1.94,stone);
    course(3.145,.068,2.024,2.024,lit);
    course(3.213,2.578,1.744,1.744,stone);
    contact(0,0,2.124,2.124,2.062);
    contact(0,0,2.313,2.313,3.213,0,2.062);
    contact(0,0,2.08,2.08,5.791,0,3.213);
    // Relief strips have a raised spine, tapering both in width and
    // depth. Segment endpoints share their bisector at each turn.
    function relief(z,h,depth){
      return (points,ink=marble)=>{
        let last;
        for(let j=0;j<points.length;j++){
          const [x,y,r]=points[j],a=points[Math.max(0,j-1)],b=points[Math.min(j+1,points.length-1)];
          const dx=b[0]-a[0],dy=b[1]-a[1],k=r/Math.max(.0001,Math.hypot(dx,dy));
          const row=[[x+dy*k,h+y-dx*k,z],[x,h+y,z+depth],[x-dy*k,h+y+dx*k,z]];
          if(last)for(let v=0;v<2;v++)g.face([last[v],row[v],row[v+1],last[v+1]],ink);
          last=row;
        }
      };
    }
    // Façades turn from south to east, north and west. Four distinct
    // trefoil reliefs read as silhouettes even from the far side of the pool.
    for(let i=0;i<4;i++){
      frame(0,0,yaw+i*Math.PI/2);
      block(0,.298,3.241,6.66,.316,.234,ash);
      // A rolled granite coping above a narrow shadow course. Match the
      // four mitres by making the half-span equal to the local setback.
      const lip=[[3.107,.389],[3.375,.389],[3.375,.403],[3.358,.411],
        [3.375,.425],[3.363,.457],[3.332,.479],[3.292,.486],
        [3.19,.486],[3.142,.476],[3.116,.451],[3.107,.418],[3.107,.389]];
      for(let j=1;j<lip.length;j++){
        const [a,h]=lip[j-1],[b,k]=lip[j];
        g.face([[-a,h,a],[a,h,a],[b,k,b],[-b,k,b]],
          j===3||j===4?cut:j===7||j===8?lit:stone);
      }
      contact(0,3.241,6.66,.268,.486);
      // Recessed pointed niche and lion-head spout over water leaves.
      block(0,1.096,1.118,.58,1.756,.134,ash);
      block(0,1.077,1.191,.519,1.721,.016,shade);
      g.face([[-.29,1.936,1.2],[.29,1.936,1.2],[0,2.173,1.2]],ash);
      const mane=relief(1.183,1.592,.143),snout=relief(1.292,1.583,.129);
      mane([[-.29,-1.357,.026],[-.29,.337,.027],[-.205,.467,.036],[0,.588,.039],[.205,.467,.036],[.29,.337,.027],[.29,-1.357,.026]],lit);
      mane([[0,.334,.034],[0,.245,.161],[0,.128,.192],[0,-.114,.152],[0,-.274,.076],[0,-.307,.007]],lit);
      for(const s of [-1,1]){
        for(let j=0;j<3;j++){
          const x=.09+.043*j;
          mane([[.073*s,.293-.071*j,.016],[x*s,.263-.079*j,.054],[(x+.047)*s,.133-.082*j,.036],[(x+.021)*s,.015-.079*j,.006]],j===1?stone:lit);
        }
        snout([[.014*s,.153,.021],[.078*s,.196,.034],[.147*s,.158,.013]],lit);
        snout([[.039*s,.129,.004],[.081*s,.138,.018],[.109*s,.148,.006]],cut);
        snout([[.021*s,.048,.024],[.074*s,-.015,.065],[.106*s,-.093,.036],[.044*s,-.151,.021]],lit);
        for(let j=0;j<3;j++){
          const a=-.298-.294*j;
          mane([[0,a-.389,.012],[.068*s,a-.228,.067],[.162*s,a-.169,.071],[.214*s,a-.021,.009]],j===1?stone:leaf);
        }
      }
      block(0,1.525,1.41,.094,.048,.04,shade);
      block(0,1.435,1.416,.111,.055,.031,cut);
      snout([[-.106,-.125,.012],[-.048,-.207,.031],[.044,-.207,.031],[.106,-.125,.012]],stone);
      contact(0,1.242,.58,.361,2.181);
      // Adjacent returns each supply one shaft at these paired corners.
      for(const s of [-1,1]){
        const a=s*.691;
        block(a,3.335,.916,.355,.25,.288,stone);
        block(a,3.508,.916,.296,.096,.304,lit);
        g.disk(a,.916,3.552,.903,.113,red,.105,9);
        g.disk(a,.916,4.432,.147,.127,ash,.173,8);
        block(a,4.603,.916,.344,.059,.327,lit);
        const cap=relief(1.029,4.448,.047);
        for(let b=-1;b<=1;b++)cap([[a,.012,.009],[a+b*.049,.065,.033],[a+b*.112,.099,.004]],stone);
      }
      block(0,3.94,.88,1.107,.94,.022,ash);
      const rows=[9,3,7,5][i];
      for(let j=0;j<rows;j++){
        const w=j===rows-1?.374:j%3===0?.739:.922;
        block(0,3.912+.041*(rows-1)-.082*j,.893,w,.009,.006,shade);
      }
      block(0,4.506,.914,1.135,.151,.11,shade);
      const vine=relief(.962,4.451,.042);
      for(let j=-3;j<=3;j++){
        const x=.143*j;
        vine([[x-.068,.019,.009],[x-.036,.076,.032],[x+.018,.097,.033],[x+.065,.035,.007]],lit);
      }
      block(0,4.61,.927,1.173,.061,.166,lit);
      const arch=relief(.877,4.631,.142),inner=relief(.884,4.631,.093);
      const curve=[[-.689,0,.052],[-.638,.288,.053],[-.489,.546,.055],[-.271,.753,.056],[0,.909,.059],[.271,.753,.056],[.489,.546,.055],[.638,.288,.053],[.689,0,.052]];
      arch(curve,lit);
      arch(curve.map(([x,y])=>[x*1.119,y*1.073,.025]),ash);
      inner([[-.579,0,.026],[-.523,.182,.027],[-.414,.292,.035],[-.299,.337,.022],[-.262,.495,.032],[-.142,.635,.031],[0,.696,.033],[.142,.635,.031],[.262,.495,.032],[.299,.337,.022],[.414,.292,.035],[.523,.182,.027],[.579,0,.026]],lit);
      // Inset marble occupies the small upper tympanum, leaving the
      // engraved register below empty of figures.
      const off=4.652,base=.887;
      const flat=(pts,z,c)=>g.face(pts.map(([x,y])=>[x,off+y,z]),c);
      flat([[-.557,0],[.557,0],[.51,.166],[.391,.274],[.269,.325],[-.269,.325],[-.391,.274],[-.51,.166]],base,shade);
      flat([[-.269,.324],[.269,.324],[.225,.486],[.116,.589],[0,.652],[-.116,.589],[-.225,.486]],base,shade);
      const gown=relief(.885,off,.039),hand=relief(.886,off,.059);
      function portrait(x,y,s,facing=1){
        const w=.043*s;
        gown([[x-.18*w*facing,y-1.5*w,.62*w],[x,y-.66*w,.73*w],[x,y+.53*w,w],[x,y+1.16*w,.46*w],[x,y+1.3*w,.08*w]],lit);
        hand([[x-w*.93*facing,y+.33*w,.22*w],[x-w*.51*facing,y+w,.36*w],[x+w*.323*facing,y+w,.264*w],[x+w*.748*facing,y+.789*w,.11*w]],leaf);
        flat([[x+.366*w*facing,y+.38*w],[x+1.17*w*facing,y-.22*w],[x+.069*w*facing,y-.37*w]],.937,marble);
      }
      if(i===0){
        // Operating theatre. A draped cot, the operator leaning in,
        // observers behind and an attendant crouched over the case.
        for(const x of [-.412,.141])gown([[x,0,.013],[x,.154,.018]],leaf);
        for(const [x,h] of [[-.221,.376],[.024,.384],[.198,.338]]){
          gown([[x,h-.034,.04],[x-.012,.253,.058],[x+.013,.139,.066]],leaf);
          portrait(x,h,.793,-1);
        }
        gown([[-.425,.141,.015],[-.28,.134,.066],[-.134,.114,.064],[.058,.137,.058],[.162,.194,.029]],lit);
        hand([[-.393,.161,.016],[-.21,.161,.039],[-.061,.184,.055],[.074,.197,.039]],marble);
        portrait(.085,.219,.744,-1);
        gown([[-.214,.17,.071],[-.186,.283,.068],[-.098,.331,.051]],marble);
        portrait(-.073,.323,.881);
        hand([[-.155,.301,.028],[-.109,.224,.019],[.01,.206,.014]],lit);
        gown([[.226,.023,.069],[.191,.132,.061],[.186,.282,.056]],marble);
        hand([[.203,.292,.022],[.156,.233,.023],[.088,.234,.014]],marble);
        portrait(.341,.187,.741,1);
        gown([[.269,.041,.039],[.251,.172,.051],[.332,.164,.039]],leaf);
        flat([[.334,.001],[.45,.001],[.45,.081],[.334,.081]],.919,lit);
      }else if(i===1){
        // Angel of Mercy. Wings spread behind a suspended robe. The
        // other figure props himself up, shielding his forehead.
        for(const s of [-1,1]){
          for(let j=0;j<3;j++)gown([[-.078,.368,.018],[-.078+s*.103,.467-.054*j,.036],[-.078+s*.189,.524-.113*j,.006]],leaf);
          hand([[-.078+s*.041,.397,.024],[-.076+s*.089,.281,.018],[-.078+s*.15,.248,.009]],marble);
        }
        gown([[-.077,.449,.036],[-.087,.352,.061],[-.083,.266,.039],[-.11,.168,.071],[-.127,.091,.013]],marble);
        portrait(-.071,.484,.807);
        gown([[-.293,.025,.008],[-.139,.051,.041],[-.021,.095,.051],[.108,.063,.068],[.21,.145,.063],[.281,.158,.029]],marble);
        portrait(.297,.204,.78,-1);
        hand([[.254,.139,.021],[.192,.239,.018],[.297,.241,.012]],lit);
        hand([[.258,.155,.026],[.363,.096,.021],[.284,.021,.013]],lit);
      }else if(i===2){
        // Field hospital. A propped-up soldier and a bandaged leg
        // between two attendants, a standing figure and folding stool.
        gown([[.043,.21,.091],[.023,.37,.076],[.046,.49,.033]],lit);
        portrait(.052,.495,.843,-1);
        gown([[-.274,.022,.051],[-.248,.167,.069],[-.206,.316,.053]],leaf);
        portrait(-.189,.363,.874);
        gown([[-.184,.246,.022],[-.108,.148,.043],[.022,.109,.052],[.139,.018,.022]],marble);
        portrait(-.17,.223,.804);
        hand([[-.245,.279,.023],[-.133,.261,.023],[-.057,.173,.014]],lit);
        hand([[-.003,.143,.034],[.068,.204,.034],[.196,.196,.024]],marble);
        gown([[.24,.065,.067],[.267,.205,.056],[.234,.294,.042]],lit);
        portrait(.208,.325,.886,-1);
        hand([[.257,.267,.022],[.223,.21,.02],[.108,.209,.016]],marble);
        for(const s of [-1,1])gown([[.374+s*.064,.015,.01],[.374-s*.064,.092,.01]],lit);
      }else{
        // Science rests her brow against her hand, a draped knee raised.
        gown([[-.048,.327,.082],[-.02,.441,.064],[.032,.487,.042]],marble);
        portrait(.039,.512,.929);
        gown([[-.087,.306,.049],[.07,.345,.069],[.139,.316,.055],[.138,.144,.057],[.191,.041,.031]],lit);
        hand([[.117,.347,.018],[.092,.423,.023],[.07,.506,.014]],marble);
        hand([[-.044,.438,.027],[-.109,.358,.022],[-.14,.235,.016]],marble);
        for(let j=0;j<5;j++){
          const x=-.224+j*.061;
          gown([[x,.015,.026],[x,.083,.033],[x,.139+.024*(j%3),.011]],lit);
        }
        gown([[.275,.204,.044],[.289,.089,.063],[.452,.027,.019]],leaf);
        portrait(.293,.244,.738,-1);
        portrait(.333,.136,.517,-1);
        hand([[.271,.177,.02],[.234,.111,.017],[.358,.097,.021]],marble);
        gown([[-.413,.037,.041],[-.35,.081,.056],[-.318,.196,.036]],lit);
        portrait(-.315,.206,.664);
      }
    }
    frame(0,0,yaw);
    course(5.791,.081,1.838,1.838,ash);
    course(5.872,.127,1.859,1.859,lit);
    for(let i=0;i<4;i++){
      frame(0,0,yaw+i*Math.PI/2);
      g.face([[-.93,5.999,.93],[.93,5.999,.93],[.712,6.251,.712],[-.712,6.251,.712]],stone);
    }
    frame(0,0,yaw);
    course(6.251,.128,1.425,1.425,ash);
    course(6.379,.062,1.491,1.491,lit);
    course(6.441,.216,1.331,1.331,stone);
    g.disk(0,0,6.657,.116,.739,ash,.736,8);
    g.disk(0,0,6.773,.098,.736,lit,.604,8);
    for(const x of [-.249,.249])for(const z of [-.249,.249]){
      g.disk(x,z,6.871,.087,.303,stone,.285,10);
      g.disk(x,z,6.958,.067,.285,lit,.244,10);
      g.disk(x,z,7.025,2.362,.244,red,.226,12);
      g.disk(x,z,9.387,.071,.228,ash,.272,10);
      g.disk(x,z,9.458,.126,.273,stone,.331,10);
    }
    g.disk(0,0,9.584,.149,.672,ash,.772,8);
    g.disk(0,0,9.733,.056,.772,stone,.81,8);
    g.disk(0,0,9.789,.039,.811,shade,.811,8);
    g.disk(0,0,9.828,.122,.809,lit,.808,8);
    for(let i=0;i<8;i++){
      frame(0,0,yaw+(.5+i)*Math.PI/4);
      const bloom=relief(.685,9.56,.099);
      for(const a of [-.176,0,.176]){
        for(const s of [-1,1])bloom([[a,.008,.011],[a+.04*s,.073,.034],[a+.07*s,.125,.013],[a+.045*s,.152,.005]],lit);
      }
    }
    frame(0,0,yaw);
    // Good Samaritan. One foot stands under the raised, load-bearing
    // knee. The other leg is folded and disappears under a heavy mantle.
    const linen=0xb5afa5,crease=0x928c83,pale=0xd2cbbc;
    sweep([[-.255,9.958,-.078,.379,.271],[-.27,10.135,-.08,.372,.262],[-.236,10.491,-.095,.354,.263],[-.14,10.821,-.177,.342,.247],[-.12,11.142,-.174,.289,.207],[-.153,11.436,-.123,.388,.243],[-.122,11.596,-.088,.353,.187],[-.099,11.687,-.057,.158,.151]],linen,12);
    sweep([[-.123,10.817,-.134,.242],[-.357,10.652,.025,.247],[-.552,10.431,.136,.224],[-.541,10.303,.143,.212],[-.466,10.147,.11,.181],[-.431,9.958,.053,.17]],stone,10);
    sweep([[.037,10.872,-.156,.208],[.232,10.829,.032,.195],[.368,10.858,.218,.169],[.392,10.802,.256,.187],[.424,10.632,.247,.194],[.422,10.396,.157,.168],[.429,10.135,.154,.127],[.466,10.051,.209,.11]],stone,11);
    sweep([[.409,10.097,.158,.083],[.478,10.038,.203,.094],[.544,10.003,.264,.069],[.62,9.994,.303,.053]],lit,8);
    for(let j=0;j<4;j++){
      const y=10.433-j*.114;
      sweep([[-.687+.033*j,y+.058,.203,.011],[-.56,y,.337-.036*j,.032],[-.402,y+.056,.317-.029*j,.023],[-.301,y+.164,.249,.006]],j===2?crease:lit,6);
      sweep([[.267,10.71-j*.128,.32,.014],[.398,10.768-j*.142,.437-j*.037,.028],[.509,10.862-j*.167,.367-j*.044,.026],[.541,10.903-j*.184,.274,.009]],j===1?crease:lit,6);
    }
    sweep([[-.27,11.137,.014,.086],[-.25,10.857,.109,.103],[-.218,10.549,.284,.055],[-.171,10.189,.339,.043],[-.219,9.984,.29,.089]],linen);
    for(let j=0;j<3;j++){
      const a=j*.088;
      sweep([[-.401+a,11.523,.001,.029],[-.354+a,11.304,.114,.041],[-.31+a,11.091,.113,.033],[-.27+a,10.991,.151,.009]],j===1?crease:lit,6);
    }
    // Turned head, overlapping turban wraps and forked beard.
    sweep([[-.126,11.568,-.045,.153],[-.111,11.752,.026,.118],[-.084,11.839,.034,.093]],linen);
    head(-.109,11.839,.045,.177,.475,.393,stone,crease,lit,ash,3);
    for(let j=0;j<4;j++){
      const a=(j-1.5)*.064;
      sweep([[-.037+a,11.749,.185,.039],[-.016+a,11.663,.215,.061],[-.044+a,11.602,.258,.047],[-.033+a,11.548,.221,.043],[-.076+a,11.491+.023*Math.abs(j-1),.194,.012]],j===0?ash:lit,7);
    }
    oval(-.102,12.069,.028,.211,.123,.191,stone,0,0,10);
    for(let j=0;j<3;j++){
      const y=11.966+j*.053;
      sweep([[-.269,y,-.029,.026],[-.297,y+.026,.059,.043],[-.202,y+.011,.212-j*.027,.039],[-.064,y-.035,.229-j*.021,.036],[.044,y-.042,.173-j*.012,.039],[.113,y+.021,.068,.028]],j===1?lit:linen,7);
    }
    // The wounded man's torso runs diagonally across the Samaritan's
    // thigh. The back of his skull is supported by the bend of the arm.
    sweep([[-.031,10.626,.205,.105,.118],[.039,10.731,.252,.178,.147],[.088,10.839,.274,.158,.133],[.152,11.003,.296,.167,.145],[.248,11.132,.26,.218,.158],[.331,11.204,.221,.195,.133],[.41,11.255,.193,.111,.097],[.479,11.303,.18,.083]],pale,12);
    sweep([[.014,10.756,.232,.139],[-.02,10.545,.319,.148],[-.074,10.291,.391,.122],[-.106,10.131,.398,.106],[-.08,10.07,.318,.086],[.048,10.107,.176,.072],[.176,10.179,.087,.061]],lit,10);
    sweep([[-.13,10.677,.093,.097],[-.146,10.423,.019,.102],[-.131,10.197,-.072,.08],[-.085,10.033,-.014,.089]],stone,8);
    sweep([[-.177,10.749,.193,.039],[-.12,10.714,.323,.061],[.006,10.691,.413,.047],[.121,10.632,.397,.042],[.203,10.615,.274,.032]],linen,7);
    const curls=head(.506,11.337,.159,.152,-.941,-1.058,pale,ash,marble,linen,2);
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const a=.759-.119*j,b=-.092-.252*j;
      curls([[s*a,.312,b,.089],[s*(a+.098),.187,b,.167],[s*(a+.144),.042,b,.116],[s*(a+.079),-.061,b+.089,.069]],lit,5);
    }
    // Free arm falls outside the knee and fingers curl back towards it.
    sweep([[.353,11.162,.236,.107],[.466,11.09,.215,.094],[.582,10.929,.203,.076],[.625,10.832,.216,.067],[.617,10.766,.264,.076],[.554,10.691,.327,.062],[.493,10.607,.356,.043],[.459,10.578,.37,.047]],lit,9);
    for(let j=0;j<4;j++){
      const x=.428+.021*j;
      sweep([[x,10.588,.37,.016],[x-.031,10.521,.37,.013],[x-.056,10.496,.338,.009]],stone,5);
    }
    // Broad sleeve and supporting hand around the far shoulder.
    sweep([[.166,11.517,-.058,.156],[.302,11.363,-.117,.146],[.42,11.169,-.076,.123],[.528,11.114,.042,.092],[.542,11.088,.154,.074],[.489,11.083,.236,.064]],linen,8);
    for(let j=0;j<4;j++){
      const y=11.051+.024*j;
      sweep([[.512,y,.213,.017],[.453,y-.022,.28,.016],[.418,y-.034,.307,.011]],stone,5);
    }
    // The right wrist of the patient crosses his chest. A much larger
    // hand supports it. Separate fingers lie against the forearm.
    sweep([[.284,11.174,.337,.089],[.207,11.16,.408,.086],[.065,11.139,.47,.068],[-.072,11.125,.484,.053],[-.165,11.092,.426,.043],[-.225,11.044,.371,.041]],pale,9);
    sweep([[-.379,11.451,-.05,.151],[-.469,11.353,.017,.149],[-.518,11.183,.112,.163],[-.56,11.087,.166,.16],[-.51,11.037,.199,.113]],linen,9);
    sweep([[-.649,11.139,.104,.03],[-.573,11.224,.231,.05],[-.447,11.241,.257,.051],[-.405,11.152,.191,.017]],lit,6);
    sweep([[-.525,11.124,.178,.097],[-.533,11.042,.242,.1],[-.454,11.022,.332,.084],[-.28,11.076,.438,.071],[-.172,11.117,.493,.05],[-.096,11.134,.54,.067],[-.039,11.13,.531,.049]],stone,9);
    for(let j=0;j<4;j++){
      const y=11.172-j*.024;
      sweep([[-.087,y,.559,.017],[-.023,y-.008,.561,.019],[.037-j*.009,y-.044,.53,.011]],lit,5);
    }
  }else if(id==='boston-washington'){
    frame(0,0,-1.22173);
    const {sweep,head}=gardenCast(g);
    const granite=0x99968b,lip=0xada99c,cut=0x716f69;
    const body=0x51483a,plane=0x625746,patina=0x484338,mane=0x38362e;
    const tack=0x302e28,wear=0x877453,gilt=0x726244,coat=0x4a4539;
    // The 16 ft pier and 22 ft bronze include the stone bedding and plate.
    // The three rectangular treads extend beyond both rounded ends.
    let low=-.14;
    for(const x of [-2.176,0,2.176])for(const z of [-3.332,0,3.332])
      low=Math.min(low,grade(x,z)-.063);
    for(const [a,b,w,d] of [[low,.216,4.352,6.664],[.216,.417,3.57,5.93],[.417,.622,2.88,5.176]]){
      course(a,b-a-.04,w-.045,d-.045,granite);
      course(b-.04,.04,w,d,lip);
      contact(0,0,w,d,b,0,a===low?-Infinity:a);
    }
    // Each course has a straight tablet, two narrow returns, and a curved
    // end. Preserve crisp edges across the bed joints and moldings.
    const ends=([y,w,d])=>{
      const path=[];
      for(const s of [-1,1]){
        const a=1.176+w*.123;
        path.push([s*w,y,s*a]);
        for(let j=0;j<=8;j++){
          const t=j*Math.PI/8;
          path.push([s*.912*w*Math.cos(t),y,s*(a+(d-a)*Math.sin(t))]);
        }
        path.push([-s*w,y,s*a]);
      }
      return path;
    };
    function courses(rows){
      let ring=ends(rows[0]);
      for(let i=1;i<rows.length;i++){
        const next=ends(rows[i]);
        for(let j=0;j<ring.length;j++){
          const k=(j+1)%ring.length;
          g.face([ring[j],next[j],next[k],ring[k]],rows[i][3]);
        }
        ring=next;
      }
      g.face(ring.slice().reverse(),rows.at(-1)[3]);
    }
    courses([[.62,1.218,2.286],[1.285,1.217,2.284,granite],[1.353,1.161,2.237,lip],
      [1.397,1.165,2.239,granite],[1.42,1.177,2.245,lip],[1.459,1.107,2.178,lip],
      [1.627,1.073,2.146,granite],[1.65,1.085,2.156,cut],[1.692,1.082,2.15,lip],
      [1.726,1.009,2.075,granite],[3.286,1.009,2.075,granite],[3.319,1.059,2.132,cut],
      [3.356,1.062,2.138,lip],[3.583,1.057,2.13,granite],[3.621,1.083,2.146,cut],
      [3.662,1.09,2.153,granite],[3.704,1.134,2.197,cut],[3.762,1.159,2.223,granite],
      [3.801,1.218,2.285,cut],[3.878,1.218,2.285,granite],[3.897,1.191,2.247,lip],
      [3.937,1.043,2.165,lip],[4.112,1.013,2.12,granite],[4.32,.985,2.073,granite],
      [4.373,.948,2.031,lip],[4.719,.947,2.03,granite],[4.803,.922,2.013,lip],
      [4.877,.918,2.006,granite]]);
    contact(0,0,2.241,4.056,4.877,0,.622);
    const capitals={
      W:'08 10 34 50 68',A:'00 38 60/12 52',S:'67 48 18 06 14 54 62 40 10 01',
      H:'00 08/60 68/04 64',I:'18 58/38 30/10 50',N:'00 08 60 68',G:'67 48 18 06 02 20 40 61 63 33',
      T:'08 68/38 30',O:'18 48 66 62 40 10 02 06 18'
    };
    for(const s of [-1,1]){
      block(s*1.011,2.495,0,.016,1.377,1.818,cut);
      block(s*1.018,2.495,0,.02,1.302,1.746,granite);
      for(const t of [-1,1]){
        block(s*1.036,2.491,t*1.128,.095,1.532,.279,granite);
        block(s*1.085,2.469,t*1.128,.013,1.234,.204,cut);
        block(s*1.091,2.469,t*1.128,.013,1.191,.162,granite);
        for(const y of [1.788,3.185])block(s*1.084,y,t*1.128,.126,.079,.312,lip);
        for(const r of [-1,1]){
          const z=t*1.128+r*.103;
          beam([s*1.061,3.248,z],[s*1.155,3.248,z],.045,cut,.038,6);
          beam([s*1.15,3.248,z],[s*1.169,3.248,z],.022,lip,.021,5);
          g.face([[s*1.16,3.197,t*1.128],[s*1.113,3.233,z],[s*1.119,3.287,t*1.128]],lip);
        }
      }
      for(const [j,letter] of Array.from('WASHINGTON').entries()){
        for(const segment of capitals[letter].split('/')){
          const points=segment.split(' ');
          const at=(a,h)=>[1.033*s,h,-s*a];
          for(let n=1;n<points.length;n++){
            const p=points[n-1],q=points[n];
            const u=(j-4.853)*.135+p[0]*.016,v=2.421+.0185*p[1];
            const a=(j-4.853)*.135+q[0]*.016,b=2.421+.0185*q[1];
            const r=.008/Math.hypot(a-u,b-v),z=(v-b)*r,y=(a-u)*r;
            g.face([at(u-z,v-y),at(a-z,b-y),at(a+z,b+y),at(u+z,v+y)],0x615e56);
          }
        }
      }
    }
    // Work in local metres above the stone for the complete casting.
    const first=g.vertices.length+1,h=4.877;
    courses([[-.005,.908,1.998],[.112,.911,2.001,mane],[.149,.889,1.992,body],[.171,.881,1.991,patina]]);
    contact(0,0,1.821,4.012,5.048,0,h);
    contact(0,-.057,1.267,3.337,8.915,0,5.048);
    contact(0,-.194,1.176,1.152,11.582,0,8.823);
    contact(0,1.361,.943,1.658,10.241,0,8.741);
    // From the croup to the chest, the barrel narrows behind the elbow.
    // A single run over the withers brings the neck up and over the poll.
    sweep([[0,3.096,-1.911,.212,.294],[0,3.093,-1.808,.496,.583],[0,3.057,-1.56,.682,.79],
      [0,3.045,-1.242,.726,.858],[0,3.031,-.862,.687,.835],[0,3.019,-.506,.718,.81],
      [0,3.061,-.069,.747,.863],[0,3.105,.308,.69,.884],[0,3.119,.64,.641,.89],
      [0,3.126,.931,.611,.842],[.004,3.119,1.184,.564,.764],[.008,3.119,1.387,.445,.59],
      [.008,3.167,1.529,.235,.338],[.01,3.17,1.568,.073,.143]],body,16);
    sweep([[0,3.031,.791,.557,.666],[0,3.388,.814,.607,.732],[.004,3.709,.857,.547,.739],
      [.009,4.019,.942,.443,.656],[.031,4.307,1.039,.373,.543],[.044,4.578,1.173,.309,.439],
      [.066,4.772,1.361,.254,.338],[.074,4.824,1.517,.204,.288],[.076,4.807,1.698,.171,.206]],body,13);
    // Hind limbs on opposite strides. One hock flexes underneath the
    // horse. Both pasterns meet the plate, even at the edge of the toe.
    for(const s of [-1,1]){
      const x=s*.405,under=s<0;
      const hock=under?-1.292:-1.702,ankle=under?-.709:-1.73;
      sweep([[s*.258,3.593,-1.227,.239,.288],[s*.335,3.309,-1.305,.351,.573],
        [s*.371,3.022,-1.355,.372,.593],[s*.382,2.681,-1.276,.358,.51],
        [s*.4,2.389,under?-.996:-1.133,.287,.367],[x,2.21,under?-.919:-1.174,.221,.267],
        [x,2.015,under?-1.013:-1.316,.185,.235],[x,1.719,hock+.099,.147,.178],
        [x,1.558,hock,.136,.174],[x,1.437,hock+.009,.121,.152],
        [x,1.279,hock+(ankle-hock)*.193,.092,.114],[x,.774,hock+(ankle-hock)*.813,.081,.101],
        [x,.611,ankle,.095,.115],[x,.508,ankle+.03,.121,.134],[x,.399,ankle+.051,.093,.112],
        [x,.296,ankle+.114,.116,.124]],body,10);
      sweep([[x,.166,ankle+.161,.155,.187],[x,.191,ankle+.156,.161,.19],[x,.297,ankle+.111,.136,.144],
        [x,.368,ankle+.075,.105,.119]],mane,9);
      sweep([[s*.593,3.417,-1.57,.036],[s*.65,3.151,-1.612,.072],[s*.604,2.831,-1.595,.069],
        [s*.546,2.557,-1.492,.041],[s*.469,2.328,-1.373,.015]],body,6);
    }
    // Weight on the right foreleg. The left forearm rises almost
    // horizontally to the carpus, then turns down into the folded hoof.
    sweep([[-.273,3.678,.746,.259,.312],[-.341,3.399,.802,.306,.413],[-.367,3.082,.829,.29,.393],
      [-.351,2.804,.809,.256,.325],[-.331,2.548,.731,.191,.248],[-.348,2.244,.722,.152,.171],
      [-.362,1.907,.739,.109,.128],[-.377,1.628,.786,.114,.129],[-.378,1.501,.792,.125,.148],
      [-.378,1.332,.789,.099,.111],[-.374,.758,.791,.074,.095],[-.369,.583,.781,.094,.118],
      [-.364,.497,.791,.115,.137],[-.36,.391,.842,.096,.113],[-.353,.298,.915,.119,.142]],body,10);
    sweep([[-.345,.166,1.008,.148,.201],[-.346,.191,1.002,.158,.196],[-.355,.292,.943,.129,.146],[-.36,.375,.868,.106,.112]],mane,10);
    sweep([[.251,3.734,.759,.189,.229],[.325,3.541,.917,.289,.363],[.388,3.236,1.019,.318,.421],
      [.425,2.954,1.077,.291,.374],[.451,2.741,1.058,.242,.298],[.452,2.559,1.101,.199,.233],
      [.449,2.461,1.275,.173,.21],[.445,2.435,1.514,.141,.161],[.437,2.408,1.793,.129,.147],
      [.425,2.374,1.919,.146,.161],[.418,2.307,2.009,.14,.148],[.421,2.167,2.049,.101,.117],
      [.426,1.884,2.087,.078,.089],[.436,1.703,2.086,.097,.116],[.438,1.613,2.062,.116,.126],
      [.438,1.526,2.035,.086,.097],[.439,1.419,1.987,.091,.104],[.442,1.349,1.947,.102,.12]],body,11);
    sweep([[.444,1.42,1.995,.094,.108],[.443,1.336,1.951,.127,.148],[.446,1.211,1.913,.152,.171],
      [.451,1.125,1.899,.143,.155],[.453,1.081,1.914,.084,.115]],mane,10);
    // Tail separated from the loaded hock, with twisting, tapered locks.
    sweep([[0,3.615,-1.605,.164,.163],[-.01,3.532,-1.889,.223,.231],[-.034,3.353,-2.028,.194,.218],
      [-.041,3.064,-2.112,.193,.207],[-.029,2.703,-2.234,.233,.218],[.03,2.213,-2.447,.217,.231],
      [.056,1.834,-2.689,.118,.143],[.044,1.623,-2.802,.05,.062]],mane,10);
    for(let j=0;j<7;j++){
      const t=2*Math.PI*j/7,c=Math.cos(t),s=Math.sin(t);
      sweep([[.099*c,3.657,-1.758+.084*s,.068],[.178*c,3.513,-1.987+.162*s,.086],
        [.171*c-.07,3.248,-2.068+.176*s,.074],[.187*Math.cos(t+.51)-.03,2.931,-2.174+.167*s,.072],
        [.19*Math.cos(t+.89),2.559,-2.329+.167*Math.sin(t+.9),.082],[.168*c+.037,2.164,-2.496+.152*s,.074],
        [.123*c+.061,1.887,-2.674+.13*s,.047],[.088*c+.036,1.558+.195*s,-2.743+.115*s,.011]],j%3===0?patina:mane,5);
    }
    // Poll, prominent jaw, dished bridge, soft mouth. The ears and
    // nostril rims use the same lateral drift as the bowed face.
    sweep([[.076,4.981,1.705,.083,.091],[.076,4.92,1.756,.201,.238],[.078,4.811,1.793,.26,.313],
      [.079,4.662,1.827,.282,.371],[.09,4.508,1.867,.262,.39],[.107,4.346,1.914,.223,.336],
      [.123,4.206,1.979,.191,.278],[.14,4.021,2.081,.154,.211],[.152,3.894,2.151,.178,.197],
      [.158,3.811,2.164,.189,.186],[.159,3.721,2.171,.161,.171],[.16,3.666,2.17,.118,.139],
      [.16,3.645,2.161,.065,.082]],body,12);
    sweep([[.14,4.041,1.972,.112,.099],[.148,3.826,2.011,.125,.122],
      [.16,3.667,2.061,.123,.112],[.161,3.601,2.089,.082,.091]],patina,8);
    for(const s of [-1,1]){
      const e=.076+s*.152;
      sweep([[e,4.862,1.856,.072,.087],[e+.024*s,4.985,1.869,.086,.106],
        [e+.068*s,5.146,1.946,.068,.087],[e+.097*s,5.262,2.005,.035,.051],
        [e+.093*s,5.311,2.046,.006]],body,8);
      sweep([[e,4.974,1.947,.013],[e+.046*s,5.11,2.018,.052,.023],[e+.09*s,5.249,2.055,.007]],tack,6);
      const m=.088+.208*s,n=.159+.132*s;
      sweep([[m+s*.063,4.608,1.941,.019],[m+s*.039,4.638,2.023,.055],
        [m,4.617,2.101,.049],[m-s*.033,4.538,2.143,.011]],plane,6);
      sweep([[m+s*.041,4.567,2,.012],[m+s*.025,4.568,2.068,.042],[m-s*.015,4.548,2.114,.013]],tack,6);
      sweep([[m-s*.012,4.501,2.11,.031],[m-.015*s,4.379,2.09,.042],[.141+s*.147,4.035,2.168,.006]],plane,5);
      sweep([[n+s*.036,3.815,2.23,.009],[n,3.835,2.299,.032],
        [n-s*.035,3.884,2.296,.036],[n-s*.026,3.915,2.25,.008]],tack,6);
      sweep([[n+s*.049,3.788,2.189,.016],[n+.034*s,3.858,2.265,.028],
        [n-s*.007,3.921,2.28,.025],[n-s*.053,3.94,2.24,.011]],plane,5);
      sweep([[.16+s*.131,3.769,2.06,.016],[.16+s*.112,3.672,2.114,.018],[.16+s*.032,3.633,2.151,.009]],tack,5);
      // Brow and cheek leathers, bit rings, and lower rein.
      for(const u of [0,.079]){
        sweep([[.076+.18*s,4.94,1.795-u,.029],[.08+.284*s,4.713,1.861-u,.023],
          [.097+.286*s,4.51,1.973-u,.022],[.114+.236*s,4.319,2.02-u,.022],
          [.137+.179*s,4.073,2.04-u*.6,.019],[.157+.202*s,3.788,2.074,.026]],u?tack:patina,5);
      }
      const b=.158+s*.214;
      beam([.16+s*.111,3.775,2.066],[b,3.775,2.066],.032,gilt,.043,6);
      const ring=[];
      for(let k=0;k<=8;k++)ring.push([b,3.746+.083*Math.cos(k*Math.PI/4),2.032+.083*Math.sin(k*Math.PI/4),.014]);
      sweep(ring,wear,4);
      sweep([[b,3.744,1.956,.017],[.123+.341*s,3.716,1.772,.016],[.064+.481*s,3.82,1.452,.018],
        [.038+.492*s,4.016,1.103,.017],[.104+.363*s,4.31,.678,.016],[.19+.047*s,4.604,.307,.026]],tack,5);
      sweep([[b,3.681,2.013,.012],[.141+.264*s,3.566,1.885,.018],[.058+.533*s,3.792,1.303,.016],
        [.051+.513*s,3.902,1.116,.017],[.143+.283*s,4.365,.551,.018],[.187+.036*s,4.586,.286,.016]],gilt,5);
      sweep([[s*.564,3.782,.411,.049],[s*.615,3.67,.833,.044],[s*.521,3.494,1.261,.041],
        [s*.272,3.349,1.489,.045],[0,3.296,1.56,.051]],tack,5);
      sweep([[s*.612,3.404,.741,.021],[s*.604,3.352,1.02,.021],[s*.463,3.213,1.373,.023],
        [s*.27,3.081,1.499,.023],[0,3.033,1.564,.026]],mane,5);
      sweep([[.076+s*.271,4.737,1.824,.035],[.076+s*.226,4.757,2.007,.032],
        [.076+s*.124,4.787,2.104,.036],[.076,4.796,2.129,.043]],gilt,5);
    }
    sweep([[-.046,3.714,2.013,.018],[.02,3.567,1.986,.019],[.153,3.519,1.951,.023],
      [.303,3.573,1.984,.02],[.367,3.713,2.016,.017]],wear,5);
    for(let j=-1;j<2;j++){
      const x=.076+j*.067;
      sweep([[x,4.945,1.867,.05],[x+.018*j,4.911,2.041,.058],
        [x+.046*j,4.773,2.14,.037],[x+j*.096,4.659+.035*j,2.183,.004]],mane,5);
    }
    for(let j=0;j<6;j++){
      const f=j/5,t=.15+.47*f;
      sweep([[.079-.07*f,5.026-.993*f*f,1.739-1.347*f,.052],[-.034,5.076-1.047*f*f,1.658-1.289*f,.092],
        [-t*.68,4.997-1.04*f*f,1.532-1.278*f,.076],[-t,4.798-1.032*f*f,1.38-1.149*f,.049],
        [-t*.77,4.723-1.074*f*f,1.303-1.141*f,.007]],j%2?mane:patina,6);
    }
    // Scalloped saddlecloth draped over the barrel. The top, skirts and
    // edging stay continuous around the rear lip of the saddle.
    for(const s of [-1,1]){
      const skirt=(u,v)=>{
        const a=(.431+.659*v)*Math.PI;
        const z=-1.112+1.791*u-.141*v;
        const w=.673+.084*Math.sin(u*3.11)+.029*v;
        return [s*Math.sin(a*.69)*w,3.038+.929*Math.cos(a*.69)+.12*u+.047*v*Math.sin(u*11),z];
      };
      const cloth=(u,v)=>{
        const t=v*.905;
        return [skirt(u,t)[0],skirt(u,t)[1],skirt(u,t)[2]];
      };
      g.grid(8,6,cloth,patina);
      sweep(Array.from({length:9},(_,i)=>[...cloth(i/8,1),.026]),tack,5);
      sweep(Array.from({length:6},(_,i)=>[...cloth(0,i/5),.022]),gilt,5);
      // Open holster beside the pommel, with a rosette and fringed flap.
      sweep([[s*.419,4.102,.415,.135],[s*.574,3.963,.624,.189,.168],
        [s*.645,3.834,.714,.145,.137],[s*.664,3.525,.871,.08],[s*.664,3.488,.885,.055]],mane,8);
      sweep([[s*.624,3.784,.697,.192,.118],[s*.601,3.898,.671,.237,.167],
        [s*.548,4.007,.579,.203,.172],[s*.519,4.081,.53,.097,.102]],coat,8);
      for(let j=-3;j<=3;j++){
        const t=j*.442;
        beam([s*(.621+.209*Math.sin(t)),3.87,.713+.142*Math.cos(t)],
          [s*(.65+.214*Math.sin(t)),3.762-.048*Math.cos(t),.738+.147*Math.cos(t)],.028,gilt,.014,4);
      }
      beam([s*.626,3.912,.779],[s*.668,3.919,.861],.082,wear,.047,7);
      // Breeches, knee, folded boot tops and creased high boots.
      sweep([[s*.172,4.135,-.329,.223,.249],[s*.314,4.086,-.204,.274,.302],
        [s*.481,3.958,-.019,.252,.287],[s*.627,3.797,.182,.225,.251],
        [s*.722,3.636,.333,.202,.22],[s*.765,3.49,.371,.191,.208],
        [s*.788,3.327,.357,.166,.179],[s*.796,3.163,.315,.141,.164]],body,10);
      sweep([[s*.801,3.347,.369,.181,.209],[s*.808,3.303,.351,.198,.219],
        [s*.83,3.148,.314,.192,.211],[s*.84,3.049,.283,.195,.214]],plane,9);
      sweep([[s*.837,3.127,.302,.173,.208],[s*.848,2.964,.265,.167,.198],
        [s*.854,2.765,.233,.133,.152],[s*.858,2.65,.22,.132,.144],
        [s*.861,2.611,.219,.154,.159],[s*.862,2.563,.229,.126,.142],
        [s*.861,2.525,.239,.15,.173],[s*.863,2.413,.254,.122,.134]],coat,9);
      sweep([[s*.864,2.412,.113,.107,.084],[s*.865,2.433,.206,.146,.119],
        [s*.867,2.445,.314,.135,.109],[s*.867,2.404,.449,.151,.078],
        [s*.874,2.399,.583,.131,.07],[s*.88,2.385,.623,.096,.05]],mane,8);
      block(s*.864,2.302,.213,.248,.092,.237,tack);
      block(s*.868,2.327,.439,.268,.048,.363,tack);
      beam([s*.865,2.413,.162],[s*.865,2.398,-.017],.029,wear,.016,5);
      // Leathers lead to the arch and broad tread of each stirrup.
      sweep([[s*.482,4.063,-.134,.043],[s*.699,3.596,.012,.042],
        [s*.776,3.113,.166,.041],[s*.816,2.571,.455,.046]],tack,5);
      sweep([[s*.696,2.302,.478,.028],[s*.714,2.464,.479,.027],[s*.77,2.542,.479,.025],
        [s*.853,2.565,.48,.03],[s*.961,2.53,.48,.028],[s*1.018,2.456,.478,.024],
        [s*1.036,2.294,.476,.03]],gilt,5);
      block(s*.864,2.293,.481,.391,.041,.153,wear);
    }
    sweep([[0,3.855,-.764,.328,.157],[0,3.946,-.588,.47,.231],[0,3.96,-.267,.494,.158],
      [0,4.002,.069,.393,.152],[0,4.055,.319,.334,.113]],tack,9);
    // Hanging scabbard and the coiled guard at Washington's left thigh.
    sweep([[.926,2.011,-1.136,.022],[.916,2.068,-1.116,.035],[.752,3.612,-.457,.041],
      [.706,3.869,-.344,.052],[.641,4.182,-.222,.041]],gilt,7);
    sweep([[.699,3.929,-.326,.046],[.607,4.159,-.253,.053],[.563,4.247,-.204,.07]],tack,6);
    sweep([[.678,3.94,-.339,.017],[.751,3.966,-.294,.023],[.73,4.085,-.196,.025],
      [.628,4.193,-.199,.019],[.564,4.245,-.207,.013]],wear,6);
    // The long skirts hang behind the boots on both sides. The seat
    // broadens into an upright torso above the saddle, pinched at the belt.
    sweep([[0,3.963,-.354,.324,.197],[0,4.083,-.341,.45,.298],
      [.003,4.273,-.343,.422,.31],[.012,4.445,-.318,.358,.274],
      [.023,4.596,-.302,.361,.271],[.028,4.861,-.294,.412,.329],
      [.031,5.181,-.29,.489,.336],[.029,5.365,-.283,.527,.314],
      [.026,5.497,-.281,.472,.254],[.017,5.601,-.265,.233,.19]],coat,12);
    for(const s of [-1,1]){
      const tails=(u,v)=>{
        const w=.408+.315*v+.029*Math.cos(12*u);
        return [s*w,4.436-.396*u-v*(.915+.488*u)+.052*Math.sin(8*u),
          -.322-.414*u-.286*v-.278*u*v+.038*Math.cos(14*u)];
      };
      g.grid(8,5,tails,coat);
      for(const u of [.035,.61,.92])sweep([0,.35,.66,1].map(v=>[...tails(u,v),.044-.028*v]),plane,5);
      sweep(Array.from({length:9},(_,i)=>[...tails(i/8,1),.021]),mane,4);
      // Lapel, turned edge, collar and two rows of coat buttons.
      sweep([[s*.239,5.513,-.153,.097,.051],[s*.216,5.361,-.01,.096,.053],
        [s*.165,5.152,.04,.092,.047],[s*.118,4.878,.028,.061,.037],
        [s*.053,4.543,-.023,.017]],plane,6);
      for(let j=0;j<5;j++){
        const a=s*(.123+.036*j),b=4.696+.145*j,c=.034-.007*(j-2)**2;
        beam([a,b,c-.059],[a,b,c+.023],.032,gilt,.033,5);
      }
    }
    sweep([[0,4.382,-.332,.389,.289],[.012,4.425,-.325,.388,.295],
      [.02,4.512,-.307,.372,.287],[.023,4.546,-.301,.369,.279]],tack,11);
    block(.033,4.461,-.023,.15,.103,.037,gilt);
    sweep([[.02,5.471,-.253,.217,.186],[.01,5.686,-.239,.198,.171],
      [.014,5.88,-.207,.163,.183]],body,10);
    sweep([[.021,5.545,-.228,.235,.214],[.009,5.664,-.23,.228,.202],
      [.012,5.71,-.223,.206,.196]],plane,10);
    for(const s of [-1,1])sweep([[s*.176,5.67,-.111,.057],[s*.074,5.612,.019,.083],
      [s*.019,5.544,.039,.074],[s*.061,5.368,.042,.029]],wear,6);
    // The sword hand sits low on the right. The rein hand gathers both
    // pairs of leather straps just above the neck of the horse.
    sweep([[-.327,5.411,-.32,.127],[-.461,5.319,-.288,.191],[-.53,5.089,-.259,.184],
      [-.585,4.836,-.223,.147],[-.572,4.687,-.161,.156],[-.543,4.608,-.039,.155],
      [-.46,4.586,.121,.144],[-.343,4.574,.248,.099]],coat,9);
    sweep([[.39,5.423,-.308,.124],[.495,5.328,-.31,.184],[.56,5.073,-.339,.17],
      [.599,4.803,-.334,.149],[.604,4.695,-.288,.172],[.551,4.643,-.168,.155],
      [.458,4.63,-.014,.14],[.35,4.636,.132,.117],[.289,4.647,.213,.092]],coat,9);
    for(const s of [-1,1]){
      const sleeve=s<0?[[-.493,4.587,.093,.156],[-.448,4.577,.172,.162],
        [-.383,4.571,.236,.141],[-.352,4.57,.25,.104]]:
        [[.418,4.622,.034,.151],[.379,4.627,.107,.158],
        [.319,4.633,.188,.143],[.291,4.648,.213,.104]];
      sweep(sleeve,plane,8);
      sweep([[s*.369,5.522,-.319,.063],[s*.482,5.468,-.312,.108],
        [s*.547,5.381,-.311,.074]],plane,6);
      for(let j=0;j<3;j++){
        const y=4.754+.112*j;
        sweep([[s*.474,y-.034,-.254,.012],[s*.601,y,-.095,.032],
          [s*.694,y+.064,-.241,.013]],body,5);
      }
    }
    sweep([[.346,4.63,.159,.088],[.252,4.643,.249,.087],
      [.189,4.633,.311,.113],[.131,4.585,.327,.064]],plane,7);
    sweep([[-.389,4.577,.208,.093],[-.325,4.567,.285,.081],
      [-.251,4.578,.323,.105],[-.176,4.583,.322,.067]],plane,7);
    for(let i=0;i<4;i++){
      const y=4.539+.046*i,x=-.297+.034*i;
      sweep([[.2,y,.358,.026],[.147,y,.396,.026],[.107,y,.352,.024],[.121,y,.294,.018]],wear,5);
      sweep([[x,4.625,.356,.023],[x,4.566,.398,.023],[x,4.52,.367,.022],[x,4.511,.314,.013]],wear,5);
    }
    sweep([[.276,4.658,.3,.044],[.227,4.716,.33,.039],[.15,4.715,.364,.019]],plane,6);
    sweep([[-.303,4.625,.287,.044],[-.234,4.667,.331,.041],[-.158,4.642,.353,.019]],plane,6);
    // Blade diagonally across the rein hand, separated from the mane.
    // The shallow diamond section catches daylight along the upper edge.
    const blade=(a,b,c)=>[-.121+a*1.842,b+4.633+a*.48,c+.374+a*.205];
    beam([-.429,4.556,.346],blade(0,0,0),.032,tack,.038,6);
    beam([-.447,4.552,.342],[-.404,4.562,.349],.044,gilt,.052,6);
    sweep([[-.109,4.722,.356,.018],[-.126,4.627,.369,.027],[-.154,4.492,.371,.025],
      [-.257,4.444,.354,.023],[-.361,4.473,.337,.02],[-.408,4.558,.335,.013]],gilt,6);
    for(const s of [-1,1])for(const t of [-1,1])
      g.face([blade(0,s*.038,0),blade(0,0,t*.021),blade(.91,0,t*.009),blade(1,0,0),blade(.91,s*.019,0)],s>0?wear:plane);
    // Turn the face and cocked hat together. A short tied queue sits
    // behind the collar. Keep the profile clear of the high coat collar.
    const face=head(.022,6.003,-.218,.322,.39,-.023,plane,mane,wear,mane,3);
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const y=.388-j*.24;
        face([[s*.544,y,-.631,.132],[s*.76,y+.044,-.343,.167],
          [s*.83,y-.04,-.126,.154],[s*.779,y-.16,-.077,.079]],body,5);
      }
    }
    face([[0,.308,-.752,.391],[0,-.239,-.815,.316],[0,-.604,-.826,.162],
      [.14,-.911,-.939,.219],[.263,-1.207,-.979,.036]],mane,7);
    face([[0,-.51,-.824,.237],[0,-.655,-.837,.216]],gilt,6);
    face([[0,.375,-.086,.997,.99],[0,.712,-.071,1.002,1.082],
      [0,1.229,-.071,.913,.971],[0,1.609,-.071,.744,.846],
      [0,1.736,-.071,.476,.553]],mane,12);
    // Sweep the brim up to a closed leaf on either side of the hat.
    // The upper trim and solid folds share the same angles and vertices.
    const hatPoint=([a,h,b])=>{
      const c=Math.cos(.39),s=Math.sin(.39),v=Math.cos(-.023),u=Math.sin(-.023);
      const d=b*v+h*u;
      return [.022+.322*(a*c+d*s),6.003+.322*(h*v-b*u),-.218+.322*(d*c-a*s)];
    };
    for(const s of [-1,1]){
      const edge=[];
      let prior;
      for(let j=0;j<=14;j++){
        const u=(j-7)/7,k=Math.sqrt(1-u*u),tip=-.071+1.858*u;
        const rim=[s*.838*k,1.018+1.127*k,tip,.041];
        const foot=[s*1.114*k,.514+.504*u*u,tip,.024];
        const fold=[s*1.008*k,1.018+.825*k,tip];
        edge.push(rim);
        const row=[foot,fold,rim,[0,.897,tip]].map(hatPoint);
        if(prior){
          for(const [i,l] of [[0,1],[1,2],[3,0]]){
            const quad=[prior[i],row[i],row[l],prior[l]];
            g.face(s<0?quad:quad.reverse(),i===1?body:mane);
          }
          g.face([prior[2],prior[3],row[3],row[2]],mane);
        }
        prior=row;
      }
      face(edge,plane,5);
    }
    for(let i=first;i<g.vertices.length;i+=3)g.vertices[i]+=h;
  }else if(id==='boston-founders'){
    frame(0,0,.2618);
    const granite=0xb3a595,edge=0x8e8478,patina=0x534b42;
    const floor=Math.min(-.15,grade(-2.48,0)-.11,grade(2.48,0)-.11);
    course(floor,.208-floor,5.076,1.133,edge);
    course(.208,.193,4.907,.971,granite);
    block(0,1.837,0,4.061,2.873,.682,granite);
    for(const s of [-1,1]){
      block(2.246*s,1.749,-.05,.421,2.697,.721,granite);
      block(2.246*s,3.12,-.05,.465,.147,.771,edge);
      block(1.834*s,1.81,.381,.294,2.821,.134,granite);
      block(.874*s,.848,.36,1.716,.788,.053,granite);
      block(.92*s,1.249,.396,1.85,.074,.094,edge);
    }
    course(3.273,.152,4.183,.862,edge);
    course(3.425,.143,4.289,.946,granite);
    contact(0,0,5.08,1.14,3.568);
    block(0,2.164,.377,3.353,1.676,.124,dark);
    for(let j=0;j<5;j++)rod([-1.634,2.86-j*.101,.445],[1.64,2.842-j*.092,.445],.013,patina);
    for(let i=0;i<2;i++){
      const a=i?.101:-.946,s=i?-1:1;
      for(const t of [-1,1]){
        const u=a+t*.092;
        rod([u,1.474,.536],[a+t*.056,1.985,.517],.047,patina,.082);
        egg(u+s*.027,1.437,.553,.089,.035,.053);
        rod([a+t*.095,2.482,.51],[a+t*.177,1.772,.51],.069,bronze,.092);
      }
      egg(a,2.218,.512,.176,.361,.107,patina);
      egg(a+s*.027,2.628,.532,.101,.139,.081,light);
      egg(a+s*.125,2.617,.557,.024,.023,.026,bronze);
      egg(a+s*.071,2.659,.596,.021,.011,.011,seam);
      egg(a,2.727,.538,.182,.019,.108,dark);
      block(a,2.789,.528,.187,.126,.141,bronze);
      rod([a+s*.117,2.407,.554],[a+s*.304,2.184,.592],.067,patina,.051);
      rod([a+s*.304,2.184,.592],[-.419,2.211,.608],.051,bronze,.036);
      rod([a-s*.135,2.415,.542],[a-s*.235,2.032,.559],.062,bronze,.039);
      egg(a-s*.233,1.987,.569,.038,.065,.036,light);
      for(let j=0;j<5;j++)rod([a-.088+.046*j,2.319,.611],[a-.14+.07*j,1.779,.572],.012,light);
    }
    for(let i=0;i<4;i++)rod([-.473,2.187+i*.013,.644],[-.378,2.193+i*.013,.647],.008,light);
    // Onlookers and laden figures recede into the low relief.
    for(const [u,y,k,lean] of [[-1.441,2.036,.71,-.24],[-1.24,2.113,.62,.12],[.434,2.511,.92,.17],[.728,2.21,.681,-.38],[1.471,2.329,.805,.17]]){
      egg(u,y,.498,.104*k,.131*k,.061,bronze,lean);
      egg(u-.041*k,y+.027*k,.553,.021,.011,.012,seam);
      egg(u,y+.103*k,.489,.116*k,.058*k,.067,dark);
      rod([u,y-.15*k,.489],[u+lean*.319,y-.58*k,.49],.118*k,patina,.147*k);
      rod([u+lean*.319,y-.58*k,.49],[u-.052,1.414,.478],.126*k,bronze,.106*k);
      rod([u,y-.203*k,.54],[u-.178*k,y-.424*k,.551],.045*k,light,.031*k);
    }
    for(let i=0;i<5;i++)rod([.914+i*.089,1.614,.486],[.812+i*.092,1.824,.491],.047,patina);
    for(const s of [-1,1])rod([s*.416,1.182,.474],[0,1.026,.467],.047,edge,.065);
  }else if(id==='boston-samuel-adams'){
    frame(0,0,-1.433);
    const h=2.14;
    stepsMall(h,1.89,1.67,0x847a71);
    block(0,1.236,.737,1.326,1.078,.055,dark);
    for(let i=0;i<6;i++)block(0,1.565-i*.119,.768,i===0?.781:.519,.014,.012,light);
    course(h,.103,1.29,1.07,dark);
    contact(0,0,1.29,1.07,4.79);
    for(const s of [-1,1]){
      const u=s*.286,v=-s*.19;
      egg(u,h+.17,v+.111,.091,.069,.173,dark);
      rod([u,h+.192,v],[s*.219,h+.812,v],.079,bronze,.107);
      egg(s*.247,h+.512,v-.021,.108,.189,.108);
      rod([s*.219,h+.812,v],[s*.124,h+1.318,0],.127,bronze,.192);
      rod([s*.306,h+.723,-.225],[s*.239,h+1.999,-.109],.151,dark,.093);
      rod([s*.253,h+1.278,.146],[s*.162,h+2.131,.143],.058,bronze,.083);
      for(let i=0;i<4;i++)egg(s*.089,h+1.352+i*.091,.237,.017,.019,.015,light);
    }
    egg(0,h+1.706,-.009,.343,.547,.241);
    egg(0,h+2.11,.172,.128,.134,.095,light);
    for(const s of [-1,1]){
      const elbow=[s*.409,h+1.826+s*.054,.286];
      rod([s*.294,h+2.033,.013],elbow,.142,bronze,.117);
      rod(elbow,[-s*.294,h+1.922+s*.059,.329],.113,bronze,.079);
      rod([-s*.143,h+1.901+s*.061,.327],[-s*.241,h+1.916+s*.061,.333],.122,light);
      palm([-s*.294,h+1.922+s*.059,.329],[-s*.373,h+1.967+s*.059,.306]);
    }
    bust(-.009,h+2.347,.021,1.06,0,.191);
    for(const s of [-1,1])for(let i=0;i<3;i++)egg(s*.169,h+2.409-i*.067,-.043,.063,.059,.101,light);
    egg(0,h+2.164,-.19,.089,.174,.097,dark);
  }else if(id==='boston-paul-revere'){
    frame(0,0,.89);
    const h=2.72,c=0xb79285;
    stepsMall(h,2.12,4.244,c);
    for(const s of [-1,1]){
      block(s*.939,1.567,0,.074,1.571,3.374,0xa27c70);
      block(s*.978,1.567,0,.036,1.498,3.291,c);
    }
    contact(0,0,1.66,4.17,6.96);
    course(h,.109,1.385,4.129,dark);
    egg(0,h+1.912,-.207,.481,.603,1.218);
    egg(0,h+1.974,-1.004,.512,.657,.594);
    egg(0,h+2.001,.692,.422,.664,.557);
    for(const s of [-1,1]){
      const t=s*.291,b=-1.229+s*.444;
      rod([t,h+2.017,-.971],[t,h+1.321,-.684],.243,bronze,.152);
      rod([t,h+1.321,-.684],[t,h+.764,b-.087],.156,bronze,.094);
      rod([t,h+.764,b-.087],[t,h+.219,b],.08,bronze,.069);
      egg(t,h+.169,b+.091,.114,.077,.153,dark);
      const joint=[t,h+1.053,.998+s*.288],foot=[t,h+.249,1.191+s*.675];
      rod([t,h+1.975,.748],joint,.17,bronze,.094);
      rod(joint,foot,.098,bronze,.069);
      egg(t,h+.174,foot[2]+.044,.118,.09,.148,dark);
    }
    for(let j=-2;j<=2;j++){
      const a=j*.076;
      rod([a,h+2.34,-1.405],[a,h+1.558,-1.777],.088,dark,.064);
      rod([a,h+1.558,-1.777],[a+.067,h+.336,-1.863+j*.043],.067,dark,.039);
    }
    rod([0,h+2.227,.614],[0,h+3.041,1.226],.448,bronze,.196);
    for(let i=0;i<8;i++)egg(0,h+2.466+i*.089,.372+i*.094,.132,.152,.116,dark);
    rod([0,h+3.039,1.244],[0,h+2.661,1.73],.224,bronze,.146);
    egg(0,h+2.644,1.759,.167,.15,.161);
    for(const s of [-1,1]){
      rod([s*.113,h+3.154,1.249],[s*.152,h+3.421,1.362],.058,bronze,.01);
      egg(s*.191,h+2.993,1.393,.044,.041,.042,seam);
      egg(s*.122,h+2.689,1.855,.033,.041,.029,seam);
      rod([s*.196,h+3.086,1.189],[s*.157,h+2.69,1.706],.022,dark);
      rod([s*.157,h+2.69,1.706],[s*.342,h+2.585,.929],.014,dark);
      rod([s*.342,h+2.585,.929],[.152,h+3.021,.501],.014,dark);
      rod([s*.184,h+2.594,-.326],[s*.501,h+2.201,.301],.172,bronze,.117);
      rod([s*.501,h+2.201,.301],[s*.549,h+1.503,.364],.124,dark,.077);
      egg(s*.549,h+1.46,.476,.081,.079,.161,dark);
      block(s*.437,h+2.246,-.396,.069,.516,.881,dark);
    }
    egg(0,h+2.992,-.216,.342,.581,.251,bronze,0,.157);
    for(let i=-2;i<=2;i++)rod([i*.107,h+3.348,-.27],[i*.111,h+2.577,-1.034],.083,dark,.117);
    rod([.234,h+3.297,-.113],[.378,h+2.964,.116],.104,bronze,.08);
    rod([.378,h+2.964,.116],[.154,h+3.025,.489],.081,bronze,.057);
    palm([.154,h+3.025,.489],[.111,h+3.029,.548]);
    rod([-.276,h+3.317,-.119],[-.643,h+3.043,.074],.115,bronze,.091);
    rod([-.643,h+3.043,.074],[-1.103,h+3.001,.225],.094,bronze,.062);
    palm([-1.103,h+3.001,.225],[-1.214,h+3.047,.259]);
    bust(.007,h+3.78,-.044,1.214,0,.144);
    egg(0,h+4.011,-.093,.343,.044,.319,dark);
    egg(0,h+4.086,-.097,.209,.131,.19);
    for(const s of [-1,1])rod([0,h+4.155,.202],[s*.297,h+4.096,-.218],.045,dark,.063);
  }else if(id==='boston-bunker-hill'){
    // OSM 212124093 excludes the entrance lodge. The door faces the lodge.
    // NPS dimensions, 78 courses to the shoulder and six more to the tip.
    const yaw=-.303,shaft=63.5254,top=67.4878;
    const half=y=>y<=shaft?4.572-2.286*y/shaft:Math.max(0,2.286*(top-y)/(top-shaft));
    frame(0,0,yaw);
    const low=Math.min(-.18,...[-1,1].flatMap(s=>[-1,1].map(t=>grade(4.52*s,4.52*t)-.09)));
    course(low,-low,9.144,9.144,0x91897b);
    contact(0,0,9.144,9.144,top);
    for(let side=0;side<4;side++){
      frame(0,0,yaw+side*Math.PI/2);
      const panel=(a,b,y,v,c,pad)=>{
        g.face([[a,y,half(y)+pad],[b,y,half(y)+pad],[b,v,half(v)+pad],[a,v,half(v)+pad]],c);
      };
      for(let i=0;i<78;i++){
        const y=i*shaft/78,v=(i+1)*shaft/78;
        const a=half(y),b=half(v);
        const count=i%2?3:4;
        for(let j=0;j<count;j++){
          const u=2*j/count-1,w=u+2/count;
          const color=[0xb5ab9a,0xbab09f,0xb9b09f,0xb3aa99,0xb8af9f][(j*3+i+side)%5];
          g.face([[u*a,y,a],[w*a,y,a],[w*b,v,b],[u*b,v,b]],color);
          if(j)g.face([[u*a,y,a+.004],[u*a+.014,y,a+.004],[u*b+.014,v,b+.004],[u*b,v,b+.004]],0x988e7d);
        }
        panel(-b,b,v-.018,v,0x928879,.005);
      }
      for(let i=0;i<6;i++){
        const y=shaft+i*(top-shaft)/6,v=shaft+(i+1)*(top-shaft)/6,a=half(y),b=half(v);
        const f=[[-a,y,a],[a,y,a],[b,v,b]];
        if(i<5)f.push([-b,v,b]);
        g.face(f,i%2?0xa29988:0xaba28f);
      }
      panel(-.724,.724,59.68,61.124,0xc7bda9,.016);
      panel(-.598,.598,59.808,61.002,0x292827,.024);
      panel(-.548,.548,59.87,60.939,0x495051,.033);
      panel(-.768,.768,59.589,59.744,0x897e70,.093);
      if(side===2){
        panel(-1.183,1.183,0,3.651,0x807568,.015);
        panel(-.948,.948,0,3.359,0x393631,.023);
        for(let j=0;j<7;j++)panel(-.123,.123,6+j*7.35,6.83+j*7.35,0x423e38,.017);
      }
    }
  }else if(id==='boston-prescott'){
    frame(0,0,-.303);
    const h=1.88;
    stepsMall(h,1.626,1.778,0x987b6c);
    block(0,1.037,.788,1.123,.896,.069,0x736257);
    block(0,1.037,.827,1.028,.801,.036,0xa48a77);
    // Three recessed bands on the pink granite, sized to the 2019 elevation.
    const strokes={
      A:['001420','0121'],C:['24040020'],E:['24040020','0212'],I:['0424','1410','0020'],
      J:['0424','24211001'],L:['040020'],M:['0004122420'],N:['00042024'],O:['0004242000'],
      P:['0004242202'],R:['0004242202','1220'],S:['240402222000'],T:['0424','1410'],
      U:['04002024'],W:['0400122024'],1:['031410','0020'],7:['042400'],5:['240402222000']
    };
    for(const [line,y,scale] of [['COLONEL',1.196,.018],['WILLIAM PRESCOTT',1.027,.0185],['JUNE 17 1775',.862,.0183]]){
      const width=(line.length*3.19+1.1)*scale;
      block(0,y,.847,width,.117,.008,0x917665);
      block(0,y,.853,width-.014,.098,.009,0xa98b76);
      for(let j=0;j<line.length;j++){
        const x=((j-(line.length-1)/2)*3.19-1)*scale;
        for(const path of strokes[line[j]]||[]){
          for(let i=2;i<path.length;i+=2){
            const a=x+path[i-2]*scale,b=y+(path[i-1]-2)*scale;
            const u=x+path[i]*scale,v=y+(path[i+1]-2)*scale;
            const dz=.004/Math.hypot(u-a,v-b),dx=(v-b)*dz,dy=(a-u)*dz;
            g.face([[a+dx,b+dy,.859],[u+dx,v+dy,.859],[u-dx,v-dy,.859],[a-dx,b-dy,.859]],0x644f43);
          }
        }
      }
    }
    for(const [y,w,d,ink] of [[.214,1.56,1.689,0xaa8f78],[.452,1.49,1.632,0x796451],[1.589,1.451,1.61,0xa88b73],[1.708,1.535,1.699,0x695c52],[1.843,1.65,1.8,0xb29a83]])course(y,.028,w,d,ink);
    course(h,.083,1.198,1.179,dark);
    contact(0,0,1.33,1.45,4.318);
    for(const s of [-1,1]){
      const a=s*.129,b=-s*.196;
      egg(a,h+.159,b+.128,.089,.086,.174,dark);
      rod([a,h+.181,b],[a,h+.748,b+.044],.077,dark,.106);
      rod([a,h+.686,b+.042],[a,h+.765,b+.044],.123,bronze);
      rod([a,h+.749,b+.044],[s*.073,h+1.29,0],.121,bronze,.147);
      rod([s*.293,h+.476,-.256],[s*.179,h+1.858,-.121],.104,dark,.119);
      rod([s*.298,h+.508,-.157],[s*.136,h+1.842,.145],.059,bronze,.042);
      for(let j=0;j<6;j++)egg(s*.079,h+1.338+j*.085,.221,.017,.016,.014,light);
    }
    egg(0,h+1.585,-.01,.281,.497,.221,bronze,.053,.126);
    rod([-.083,h+1.882,.208],[.108,h+1.283,.176],.037,light);
    rod([-.237,h+1.827,.036],[-.34,h+1.487,.154],.101,bronze,.081);
    rod([-.34,h+1.487,.154],[-.456,h+1.214,.391],.083,bronze,.054);
    palm([-.456,h+1.214,.391],[-.461,h+1.14,.433]);
    rod([-.44,h+1.217,.341],[-.603,h+.682,1.037],.016,light,.006);
    rod([-.561,h+1.114,.475],[-.389,h+1.112,.506],.021,bronze);
    rod([.235,h+1.852,.035],[.413,h+1.496,-.065],.106,bronze,.081);
    rod([.413,h+1.496,-.065],[.669,h+1.259,-.144],.087,bronze,.053);
    palm([.669,h+1.259,-.144],[.773,h+1.243,-.164]);
    egg(0,h+1.931,.188,.095,.147,.065,light);
    bust(-.041,h+2.118,.137,.984,0,.129);
    // Tie, turned-back lapels and flared tails run behind the forward leg.
    for(const s of [-1,1]){
      g.face([[s*.104,h+1.91,.113],[s*.24,h+1.85,.08],[s*.247,h+1.247,.138],[s*.335,h+.456,-.129],[s*.211,h+.459,-.212],[s*.173,h+1.259,.166]],0x504538);
      rod([s*.107,h+1.881,.152],[s*.196,h+1.61,.195],.021,light,.012);
      rod([s*.23,h+1.807,-.11],[s*.269,h+.5,-.215],.042,bronze,.069);
    }
    for(let j=0;j<5;j++)rod([-.065,h+1.955-j*.05,.23],[.064-j*.01,h+1.918-j*.05,.23],.026,dark,.019);
    egg(-.051,h+2.299,.139,.394,.046,.313,dark,.15);
    egg(-.052,h+2.356,.111,.181,.082,.155);
    egg(-.052,h+2.34,.111,.185,.024,.16,light,.15);
  }else if(id==='boston-korean-war'){
    // Six piers and five spans. The western face is open from grade to sky.
    // USGS MA CentralEastern 2021, fitted to upper returns. Local +Z is west.
    const {sin,cos,PI}=Math,turn=-1.6088,r=3.491,half=r/Math.sqrt(3);
    const granite=0xbdbbb5,cut=0xa9a8a4,paving=0xcac7be,joint=0x837f78;
    const wreath=0x9f8355,plaque=0x4d382d,patina=0x625140,ridge=0x87735a;
    const deck=.024,landing=.406,soffit=landing+3.6576,roof=soffit+.6096;
    // Circulation, not a filled cylinder. Three crossing rectangles cover
    // the recessed hexagonal court. The entrance continues at court level.
    for(let i=0;i<6;i++){
      const yaw=turn+i*PI/3;
      frame(0,0,yaw);
      const p=(d,s,h)=>[d*s/Math.sqrt(3),h,d];
      const band=(u,v,h,col)=>g.face([p(u,-1,h),p(u,1,h),p(v,1,h),p(v,-1,h)],col);
      const riser=(d,lo,hi,col)=>g.face([p(d,-1,lo),p(d,1,lo),p(d,1,hi),p(d,-1,hi)],col);
      if(i<3)contact(0,0,2*half,2*r,deck);
      g.face([[0,deck,0],p(r,-1,deck),p(r,1,deck)],paving);
      for(const d of [1.37,2.20])band(d,d+.009,deck+.002,joint);
      g.face([[.28,deck+.002,.5],[half,deck+.002,r],[half-.009,deck+.002,r]],joint);
      if(i){
        // Three low steps rise from the depressed floor to the flag plaza.
        for(let j=0;j<3;j++){
          const d=2.63+j*.358,e=d+.358,y=deck+j*(landing-deck)/3,h=y+(landing-deck)/3;
          riser(d,y,h,cut);
          band(d,e,h,granite);
          band(d,d+.037,h+.001,paving);
          contact(0,(d+e)/2,2*(d+.14)/Math.sqrt(3),e-d,h);
        }
        riser(3.704,Math.min(-.16,grade(0,3.70)-.08),landing,cut);
        // Miter the corners to preserve a continuous flat granite cap.
        const back=r+.216,inside=r-.216;
        band(inside,back,roof,granite);
        band(inside,back,soffit,cut);
        riser(back,soffit,roof,granite);
        riser(inside,soffit,roof,granite);
        if(i===1||i===5){
          const f=i===1?-1:1;
          g.face([p(inside,f,soffit),p(back,f,soffit),p(back,f,roof),p(inside,f,roof)],cut);
        }
        contact(0,r,2*half,.432,roof,0,soffit);
        // Incised line groups indicate spacing. No invented names.
        const count=i===3?1:3;
        for(let j=0;j<count;j++)for(let n=0;n<(i===3?2:3);n++){
          const x=(j-(count-1)/2)*1.14,y=roof-.17-n*(i===3?.223:.136);
          const w=i===3?(n===0?2.99:1.91):.62+.14*cos(i+j+n);
          for(let k=0;k<5;k++){
            const u=x+w*(k/5-.5),v=u+.166*w,z=inside-.004;
            g.face([[u,y,z],[v,y,z],[v,y+.022,z],[u,y+.022,z]],joint);
          }
        }
      }else{
        band(r,3.704,deck,paving);
        riser(3.704,Math.min(-.18,grade(0,3.70)-.06),deck,cut);
        contact(0,r+.106,2*half,.213,deck);
      }
      const ax=half*cos(yaw)+r*sin(yaw),az=r*cos(yaw)-half*sin(yaw);
      frame(ax,az,yaw+PI/6);
      const lo=Math.min(-.16,grade(0,0)-.09);
      block(0,(soffit+lo)*.5,0,.59,soffit-lo,.55,granite);
      contact(0,0,.59,.55,soffit);
      // Inward-facing bronze roll with a raised border and laurel wreath.
      block(0,1.898,-.280,.481,2.724,.026,wreath);
      block(0,1.898,-.297,.458,2.696,.014,plaque);
      for(let j=0;j<48;j++)for(const f of [-1,1]){
        const a=f*.106-.092,b=a+.153+.023*sin(i*3+j*4.31+f),y=.603+j*.055,z=-.308;
        g.face([[a,y,z],[b,y,z],[b,y+.012,z],[a,y+.012,z]],0xb5a17a);
      }
      for(let j=0;j<22;j++){
        const t=2*PI*j/22;
        for(const f of [-1,1]){
          const leaf=(a,b,z)=>[a*sin(t)+b*cos(t),3.633+a*cos(t)-b*sin(t),z];
          g.face([leaf(.169,-.037,-.277),leaf(.17+.024*f,.005,-.302),
            leaf(.166+.046*f,.044,-.281),leaf(.164,.023,-.303)],j%2?wreath:0x856742);
        }
      }
    }
    frame(0,0,turn);
    // Hexagonal Korean granite base. Bronze footing and uneven ground cast.
    function skin(rows,n,col,shape){
      const point=(i,t)=>{
        const [y,x,z,w,d]=rows[i],q=[x+w*sin(t),y,z+d*cos(t)];
        return shape?shape(q,t,i):q;
      };
      g.grid(n,rows.length-1,(u,v)=>point(Math.round(v*(rows.length-1)),(2*u+1/n)*PI),col);
      for(const i of [0,rows.length-1]){
        const rim=Array.from({length:n},(_,j)=>point(i,(2*j+1)*PI/n));
        g.face(i?rim:rim.reverse(),col);
      }
    }
    skin([[deck,0,0,.856,.856],[.425,0,0,.753,.753],[.456,0,0,.723,.723]],6,0xa7a7a2);
    skin([[.453,0,0,.655,.655],[.566,0,0,.655,.655]],6,0x584333);
    contact(0,0,1.37,1.28,.566);
    g.post(0,0,.48,3.24,.565);
    skin([[.546,0,0,.568,.533],[.585,0,.036,.517,.487],[.61,-.073,.072,.323,.308]],18,patina,
      ([x,y,z],t,i)=>[x,y+(i?.017*sin(7*t)+.011*cos(4*t):0),z]);
    // The nearer boot is on the soldier's left. Both shins disappear
    // independently into the wind-lifted hem.
    for(const s of [-1,1]){
      const x=.197*s,z=.155*s;
      skin([[.566,x,z+.049,.093,.20],[.601,x,z+.049,.101,.213],
        [.661,x,z+.036,.096,.199],[.705,x,z-.015,.09,.112],
        [.79,x,z-.021,.081,.097]],10,bronze,([a,y,b])=>[a+s*.24*(b-z),y,b]);
      skin([[.697,x,z,.104,.098],[.762,x-.015,z-.017,.124,.113],
        [.817,x+.004,z-.02,.086,.097],[.876,x,z-.021,.114,.109],
        [.995,x+.013,z-.033,.109,.104],[1.204,x,z-.018,.137,.139],
        [1.431,x-.02*s,z,.124,.145],[1.67,.156*s,.07*s,.149,.143]],11,patina,
        ([a,y,b],t,i)=>[a,y+.023*sin(t*2+i)+.019*cos(t+s),b]);
      for(let j=0;j<3;j++)rod([x-.047,.682+.012*j,z+.141-.023*j],
        [x+.054,.685+.012*j,z+.145-.023*j],.008,ridge);
    }
    // A diagonal fold climbs over the lifted coat corner. Keep the lower
    // contour asymmetric on the front and the two side profiles.
    skin([[1.254,-.093,.016,.553,.423],[1.302,-.084,.019,.56,.422],
      [1.389,-.046,.014,.487,.389],[1.466,-.071,.032,.504,.388],
      [1.593,-.028,.017,.404,.327],[1.739,-.018,.012,.391,.296],
      [1.857,-.025,0,.351,.302],[1.951,0,0,.313,.261],[2.189,0,0,.291,.233]],
      20,patina,([x,y,z],t,i)=>{
        const k=1-i/8,m=.096*sin(3*t+i*.9)+.043*cos(5*t-i*.3);
        return [x+k*m*.37,y+k*(m-.137*sin(t)+.046*cos(t)),z+k*m*.54];
      });
    for(const s of [-1,1]){
      block(.229*s,1.879,.228,.166,.188,.035,bronze,-s*.397,0,-.078);
      block(.243*s,1.962,.238,.175,.061,.046,light,-s*.397,-s*.128);
    }
    skin([[2.051,0,0,.293,.237],[2.187,-.006,-.017,.267,.213],[2.276,-.014,-.018,.308,.244],
      [2.474,-.025,-.048,.323,.256],[2.64,-.025,-.041,.348,.23],
      [2.746,-.031,-.049,.281,.188],[2.79,-.05,-.013,.194,.16]],14,bronze,
      ([x,y,z],t,i)=>[x,y+.056*sin(t),z+.023*sin(t*4+i)]);
    skin([[2.082,0,0,.307,.253],[2.205,0,0,.306,.258]],14,dark);
    for(let j=-5;j<=5;j++){
      const t=j*.441,x=.305*sin(t),z=.252*cos(t);
      block(x,2.143,z,.114,.131,.073,patina,t);
      block(x+.022*sin(t),2.171,z+.022*cos(t),.11,.056,.05,light,t);
      beam([x,2.159,z],[x+.054*sin(t),2.159,z+.054*cos(t)],.013,ridge,.012,5);
    }
    // Rolled field blanket slung obliquely behind the shoulders.
    const roll=(t,h=0,z=0)=>[.69*t,2.489+.261*t+h,-.322+z];
    beam(roll(-.5),roll(.5),.128,bronze,.137,12);
    for(const s of [-1,1]){
      beam(roll(.31*s),roll(.38*s),.141,dark,.141,10);
      const spiral=Array.from({length:23},(_,j)=>{
        const a=.54*j,r=.015+.0043*j,b=r*cos(a);
        return roll(.517*s-b*.49,b,r*sin(a));
      });
      g.tube(spiral,.012,light,false,4,22);
    }
    block(.297,2.073,-.148,.068,.497,.063,dark,-.285,0,.107);
    block(.099,2.068,-.253,.198,.193,.097,bronze,.13);
    // Both hands wrap around the upright rifle. Its stock rests on a small
    // ridge of bronze on the forward edge of the same plinth.
    const gun=-.218;
    skin([[.56,gun,.469,.121,.109],[.672,gun,.505,.10,.091],[.72,gun,.51,.07,.076]],9,bronze);
    skin([[.699,gun,.523,.053,.085],[.915,gun,.514,.042,.074],[1.045,gun,.48,.032,.048],
      [1.167,gun,.476,.041,.052],[1.318,gun,.49,.039,.081],[1.81,gun,.512,.027,.055],
      [1.914,gun,.52,.024,.037]],8,0x513d31);
    beam([gun,.994,.551],[gun,2.443,.535],.025,light,.015,7);
    for(const y of [.885,1.44,1.793])block(gun,y,.511,.076,.028,.132,dark);
    g.tube([[gun,.882,.478],[gun,.861,.334],[gun,.901,.24],
      [gun,1.301,.334],[gun,1.776,.47]],.012,dark,false,5,14);
    for(const s of [-1,1]){
      const shoulder=[.291*s,2.618+s*.066,-.015],elbow=[s<0?-.344:.213,2.371,.235];
      const wrist=[s<0?-.289:-.089,2.176+s*.021,.473];
      beam(shoulder,elbow,.142,patina,.131,10);
      egg(...shoulder,.141,.155,.138,patina);
      egg(...elbow,.135,.133,.131,patina);
      const span=t=>elbow.map((v,j)=>v+(wrist[j]-v)*t);
      beam(elbow,wrist,.134,bronze,.086,10);
      for(const t of [.115,.308,.49,.846])beam(span(t),span(t+.113),.147-.048*t,light,.128-.054*t,9);
      beam(span(.836),wrist,.112,patina,.108,10);
      egg(s<0?-.271:-.158,2.173+.049*s,.509,.084,.076,.094,patina);
      for(let j=0;j<4;j++){
        const y=2.133+s*.046+j*.025,a=gun+s*.076;
        rod([a,y+.008,.534],[gun+s*.017,y,.598],.018,light,.015);
        rod([gun+s*.017,y,.598],[gun-s*.039,y-.019,.576],.015,bronze,.013);
      }
    }
    // Peaked, folded hood around a recessed helmet and shadowed face.
    skin([[2.616,-.058,.055,.168,.19],[2.696,-.052,.077,.191,.195],
      [2.754,-.049,.069,.167,.154],[2.812,-.033,.055,.163,.156]],12,patina);
    skin([[2.767,-.05,.131,.068,.066],[2.811,-.049,.108,.108,.107],
      [2.893,-.049,.098,.139,.119],[2.971,-.052,.094,.132,.122],
      [3.043,-.06,.062,.114,.107]],12,light);
    for(const s of [-1,1]){
      egg(-.048+s*.063,2.901,.198,.049,.05,.021,patina);
      egg(-.048+s*.048,2.925,.212,.032,.01,.009,seam);
      rod([-.049+s*.019,2.945,.219],[-.05+s*.096,2.958,.193],.014,light,.009);
    }
    rod([-.051,2.949,.206],[-.046,2.876,.243],.013,light,.023);
    egg(-.048,2.835,.214,.041,.008,.012,dark);
    egg(-.048,2.822,.214,.036,.009,.012,patina);
    skin([[2.991,-.05,.061,.171,.172],[3.012,-.05,.061,.176,.185],
      [3.117,-.067,.035,.137,.131],[3.156,-.078,.018,.084,.095]],14,dark);
    const veil=(t,i)=>{
      const c=cos(t),s=sin(t),w=[.249,.229,.207,.159,.081,.019][i],
        y=[2.672,2.741,2.841,3.058,3.168,3.219][i],k=1-i/5;
      return [-.061+w*s+.029*k*sin(4*t),y+k*(.401*Math.max(0,c)+.059*sin(3*t)+.063*s),
        .009+c*w*(1.044+.214*Math.max(0,c))+.035*k*cos(5*t)];
    };
    g.grid(20,5,(u,v)=>veil(2*PI*u,Math.round(5*v)),patina);
    g.face(Array.from({length:20},(_,i)=>veil(2*PI*i/20,5)),light);
    g.grid(20,1,(u,v)=>{
      const [x,y,z]=veil(2*PI*u,0);
      return [x*(1-.104*v),y+.017*v,z*(1-.075*v)];
    },ridge);
  }else if(id==='boston-charlestown-civil-war'){
    frame(0,0,-.969);
    const h=5.486,marble=0xc8bdb0,shadow=0x9e9387;
    stepsMall(h,3.962,3.962,marble);
    for(let i=0;i<4;i++){
      frame(0,0,-.969+i*Math.PI/2);
      block(0,3.033,1.739,2.564,2.773,.068,shadow);
      block(0,3.033,1.776,2.386,2.579,.06,marble);
      for(const a of [-1,1]){
        block(a*1.536,4.583,1.797,.291,.514,.243,shadow);
        egg(a*1.536,4.791,1.916,.202,.235,.158,marble);
      }
    }
    frame(0,0,-.969);
    course(h,.177,2.743,2.438,marble);
    contact(0,0,2.75,2.45,9.144);
    const head=(a,y,b,k)=>{
      egg(a,y,b,.164*k,.231*k,.19*k,marble);
      egg(a,y+.112*k,b-.076*k,.18*k,.161*k,.178*k,shadow);
      egg(a,y-.034*k,b+.177*k,.037*k,.059*k,.048*k,marble);
      for(const s of [-1,1])egg(a+s*.069*k,y+.017*k,b+.173*k,.042*k,.014*k,.01*k,shadow);
    };
    rod([0,5.637,-.249],[0,7.746,-.129],.628,marble,.286);
    egg(0,7.941,-.136,.413,.621,.294,marble);
    for(let i=0;i<9;i++)rod([.253*Math.cos(i*.698),7.894,-.131+.244*Math.sin(i*.698)],[.564*Math.cos(i*.698+.52),5.693,-.24+.61*Math.sin(i*.698+.52)],.061,marble,.081);
    head(0,8.694,-.064,1.35);
    egg(0,9.004,-.083,.197,.139,.208,marble);
    for(const s of [-1,1]){
      const a=s*.859,y=7.361+s*.073;
      rod([s*.341,8.237,-.126],[s*.749,8.044,.012],.139,marble,.114);
      rod([s*.749,8.044,.012],[a,7.842,.319],.119,marble,.083);
      egg(a,7.819,.319,.092,.118,.089,marble);
      for(let j=0;j<12;j++){
        const t=j*Math.PI/6;
        egg(a+.216*Math.sin(t),7.765,.335+.209*Math.cos(t),.069,.049,.069,shadow);
      }
      head(a,y,.321,1);
      egg(a,y-.621,.296,.346,.466,.289,marble,s*.16);
      for(const t of [-1,1]){
        const knee=[a+t*.191,6.322,.77+t*.111*s];
        rod([a+t*.126,6.417,.174],knee,.172,marble,.143);
        rod(knee,[a+t*.161,5.768,.664+t*.129*s],.138,marble,.102);
        egg(a+t*.161,5.728,.721+t*.129*s,.113,.079,.181,shadow);
        rod([a+t*.246,y-.38,.289],[a+t*.354,6.527,.404],.118,marble,.083);
        rod([a+t*.354,6.527,.404],[a+t*.149,6.432,.722],.084,marble,.058);
      }
      if(s<0)egg(a,y+.169,.334,.222,.058,.21,marble);
      else rod([a+.318,5.667,.683],[a+.229,7.329,.569],.037,shadow);
    }
  }else if(id==='boston-lotta-fountain'){
    // A shallow dog pool set against the back wall, two stone
    // benches with human drinking wells and a clear approach from the river.
    frame(0,0,-2.817);
    const {sin,cos,PI}=Math;
    const grey=0xa7a397,silver=0xbcb7aa,shadow=0x78776e,ash=0x969388,cut=0x8e8c83;
    const {sweep}=gardenCast(g);
    const slab=(a,b,y,w,h,d,c)=>{
      block(a,y+h/2,b,w,h,d,c);
      contact(a,b,w,d,y+h);
    };
    for(const s of [-1,1]){
      slab(s*1.548,-.082,-.206,2.16,.678,.317,ash);
      slab(s*1.548,-.082,.472,2.16,.048,.329,grey);
      slab(s*.727,0,-.17,.404,.802,.558,grey);
      slab(s*2.711,.293,-.173,.556,.803,.888,grey);
      slab(s*2.878,2.187,-.162,.229,.94,2.90,grey);
      block(s*2.878,.795,2.187,.216,.034,2.9,silver);
      for(let j=0;j<3;j++){
        const z=.737+(j+.5)*.967;
        slab(s*2.614,z,-.147,.301,.522,.967,shadow);
        slab(s*2.535,z,.375,.502,.105,.967,grey);
        block(s*2.537,.483,z,.495,.009,.958,silver);
        if(j)block(s*2.756,.648,z-.483,.022,.32,.009,cut);
      }
      slab(s*2.675,3.754,-.19,.645,.832,.235,ash);
      // Chamfered drinking stones. Leave a hollow under each rim.
      const ring=(i,row)=>{
        const a=PI*(i+.5)/4;
        const [r,h]=[[.303,-.16],[.303,.475],[.277,.504],[.197,.504],[.178,.48],[.146,.362],[.035,.334]][row];
        return [2.696*s+r*cos(a),h,4.149+r*sin(a)];
      };
      for(let j=0;j<6;j++)g.grid(8,1,(u,v)=>ring(Math.round(8*u),j+v),[ash,grey,silver,cut,shadow,0x6d7369][j]);
      g.disk(2.696*s,4.149,.316,.019,.041,0x383732,.041,10);
      g.post(s*2.696,4.149,.284,.505);
    }
    const shell=(path,r,y0,y1,col)=>{
      for(let i=1;i<path.length;i++){
        const [a,b]=path[i-1],[c,d]=path[i];
        const len=Math.hypot(a-c,b-d),yaw=Math.atan2(b-d,c-a);
        block(.5*(a+c),.5*(y0+y1),.5*(b+d),len+.036,y1-y0,r,col,yaw);
        contact(.5*(a+c),.5*(b+d),len,r,y1,yaw);
      }
    };
    const edge=[[-1.37,.08],[-1.37,.65],[-1.01,1.22],[-.467,1.468],[.467,1.468],[1.01,1.22],[1.37,.65],[1.37,.08]];
    shell(edge,.225,-.115,.123,ash);
    for(let i=1;i<edge.length;i++){
      const [x,z]=edge[i-1],[a,b]=edge[i];
      g.face([[0,.089,.058],[x,.089,z],[a,.089,b]],0x688781);
      g.face([[0,-.11,.058],[x,-.11,z],[a,-.11,b]],grey);
    }
    contact(0,.721,1.834,1.25,.092);
    const stack=[[1.128,.99,-.23],[1.128,.99,.466],[1.046,.941,.506],[1.046,.941,.62],[.996,.888,.638],[.921,.832,.645],[.921,.832,2.193],[.953,.856,2.206],[.953,.856,2.248],[.887,.807,2.273],[.859,.783,2.313],[.726,.72,2.314],[.659,.642,2.369]];
    const cross=(i,j)=>{
      const [w,d,h]=stack[j],f=w/2,b=d/2,t=.058;
      const [x,z]=[[-f+t,b],[f-t,b],[f,b-t],[f,-b+t],[f-t,-b],[-f+t,-b],[-f,-b+t],[-f,b-t]][i%8];
      return [x,h,z];
    };
    for(let j=1;j<stack.length;j++)g.grid(8,1,(u,v)=>cross(Math.round(8*u),j-1+v),[0,cut,grey,ash,silver,shadow,grey,ash,cut,silver,grey,ash,silver][j]);
    g.face(Array.from({length:8},(_,i)=>cross(i,12)),grey);
    contact(0,0,1.128,.99,.646);contact(0,0,.953,.856,2.369,0,.646);
    // The recessed title has three short lines of raised stone letters.
    block(0,1.956,.417,.478,.384,.009,cut);
    const glyphs={L:'000646',O:'103041453615050110',T:'0040 2026',A:'062046 1333',F:'060040 0333',U:'000516364540',N:'06004640',I:'0040 2026 0646',1:'012026 0646',9:'064643030110304143',3:'003041423343453606 1333'};
    for(const [word,y,scale] of [['LOTTA',2.062,.0142],['FOUNTAIN',1.963,.0095],['1939',1.848,.011]]){
      for(let j=0;j<word.length;j++){
        const x=(j-word.length*.5)*6*scale+scale;
        for(const path of glyphs[word[j]].split(' ')){
          const p=n=>[x+scale*Number(path[n]),y+(3-Number(path[n+1]))*scale,.427];
          for(let i=2;i<path.length;i+=2)beam(p(i-2),p(i),.0041,silver,.0041,4);
        }
      }
    }
    for(const [y,w] of [[.912,.294],[.854,.626],[.787,.327]])block(0,y,.418,w,.008,.003,ash);
    // Cat carved into the lower edge of the shaft.
    block(0,.46,.492,.273,.246,.054,ash);
    egg(0,.45,.525,.126,.103,.105,cut);
    for(const sign of [-1,1]){
      sweep([[sign*.061,.481,.549,.046,.042],[sign*.103,.545,.547,.04,.036],[sign*.134,.602,.525,.005,.004]],grey,7);
      egg(sign*.049,.458,.616,.023,.008,.009,shadow,sign*.34);
      egg(sign*.032,.404,.619,.043,.039,.029,grey);
    }
    egg(0,.389,.638,.021,.013,.018,0x403e37);
    // Weight on the haunches. Tilt the ruff, brow and narrow muzzle
    // toward the drinking pool. The forelegs sit well forward of the hips.
    const dog=0xaaa69a,fur=0x9d9a91;
    sweep([[0,2.362,-.048,.158,.18],[0,2.437,-.05,.161,.187],[0,2.538,-.046,.14,.159],[0,2.697,.031,.153,.156],[0,2.803,.074,.149,.129],[0,2.871,.113,.105,.092]],dog,16);
    sweep([[0,2.694,.041,.134,.128],[0,2.722,.068,.157,.153],[0,2.801,.093,.15,.13],[0,2.896,.113,.103,.109]],fur,14);
    sweep([[0,2.866,.062,.106,.093],[0,2.885,.117,.135,.103],[0,2.889,.193,.13,.105],[0,2.856,.24,.082,.081],[0,2.808,.306,.046,.049],[0,2.795,.334,.036,.023]],dog,16);
    egg(0,2.8,.332,.034,.024,.017,cut);
    for(const s of [-1,1]){
      sweep([[s*.068,2.913,.131,.054,.052],[s*.073,2.982,.127,.037,.03],[s*.081,3.047,.117,.006,.004]],fur,9);
      g.face([[.058*s,2.964,.169],[.096*s,2.956,.164],[.081*s,3.028,.139]],cut);
      egg(s*.066,2.885,.252,.021,.009,.009,shadow,s*.37);
      egg(s*.144,2.443,-.084,.066,.083,.12,fur);
      sweep([[s*.106,2.648,.067,.057,.062],[s*.09,2.548,.109,.045,.046],[s*.084,2.391,.135,.034,.033]],dog,10);
      egg(.083*s,2.391,.161,.042,.029,.065,grey);
      for(let j=-1;j<=1;j++)egg(.083*s+.022*j,2.387,.208,.013,.015,.022,fur);
    }
    contact(0,.011,.4,.491,3.047,0,2.36);
  }else if(id==='boston-holmes-sundial'){
    const pale=0xc3bcb0,ash=0xa39d91;
    g.disk(0,0,-.145,.222,.87,ash,.87,24);
    g.disk(0,0,.077,.062,.39,pale,.346,18);
    g.disk(0,0,.139,.718,.31,pale,.294,20);
    g.disk(0,0,.857,.054,.294,ash,.347,20);
    g.disk(0,0,.911,.069,.347,pale,.347,20);
    g.disk(0,0,.98,.02,.266,0x5f6a5e,.266,24);
    contact(0,0,.73,.73,1.13);
    // North edge of the gnomon rises at Boston latitude.
    rod([0,1,.095],[0,1.166,-.087],.009,dark);
    rod([0,1,-.087],[0,1.166,-.087],.009,dark);
    for(let i=-6;i<=6;i++){
      const t=i*Math.PI/12;
      block(.222*Math.sin(t),1.002,-.222*Math.cos(t),.009,.006,i%3?.033:.064,light,-t);
    }
    // Integral seat, sampled along OSM 826023718 from west to east.
    const arc=[[-3.32,.86],[-2.9,1.66],[-2.52,2.14],[-1.88,2.68],[-.94,2.92],[.05,2.99],[.83,2.91],[1.65,2.62],[2.44,2.19],[2.99,1.6],[3.29,.91],[3.48,.06],[3.4,-.8],[3.27,-1.3]];
    for(let i=1;i<arc.length;i++){
      const [a,b]=arc[i-1],[u,v]=arc[i],ang=Math.atan2(b-v,u-a),w=Math.hypot(u-a,v-b);
      frame((a+u)/2,(b+v)/2,ang);
      const low=Math.min(-.08,grade(0,0)-.06);
      block(0,(low+.36)/2,0,w+.04,.36-low,.4,ash);
      block(0,.411,-.096,w+.045,.102,.62,pale);
      block(0,.709,.107,w+.03,.494,.178,pale);
      block(0,.978,.107,w+.04,.044,.212,ash);
      contact(0,-.096,w,.62,1);
    }
  }else if(id==='boston-oreilly'){
    frame(0,0,-.7854);
    const grey=0xb3b2ae,shade=0x8e9091;
    course(-.17,.31,2.96,2.81,0x99877e);
    course(.14,.14,2.7,2.55,grey);
    course(.28,3.048,1.98,.62,grey);
    course(3.328,.05,2.01,.65,shade);
    contact(0,0,2.96,2.81,.28);
    contact(0,0,2.14,2.12,3.378);
    g.disk(0,.245,.28,.16,1.11,shade,1.04,18);
    g.disk(0,.245,.44,.48,1.04,grey,.938,18);
    g.disk(0,.245,.92,.101,.938,shade,1.07,18);
    g.disk(0,.245,1.021,.08,1.07,bronze,1.07,18);
    // Erin, central drapery and projecting knees
    egg(0,1.572,.537,.403,.37,.249,dark);
    egg(0,2.054,.487,.336,.522,.213,bronze);
    bust(0,2.687,.51,.95,0,.14);
    egg(0,2.797,.447,.183,.112,.184,dark);
    for(const s of [-1,1]){
      const k=[s*.155,1.684,1.024+s*.049];
      rod([s*.132,1.657,.506],k,.184,bronze,.153);
      rod(k,[s*.128,1.172,.954],.139,bronze,.104);
      egg(s*.128,1.146,1.01,.111,.055,.147,light);
      for(let j=-1;j<=1;j++)rod([k[0]+j*.077,1.743,k[2]+.11],[s*.152+j*.074,1.134,1.116],.029,j?bronze:light,.044);
      rod([s*.255,2.374,.479],[s*.48,2.123,.582],.091,bronze,.075);
      rod([s*.48,2.123,.582],[s*.247,1.982,.85],.074,bronze,.05);
      palm([s*.247,1.982,.85],[s*.146,1.948,.88]);
      // Leaning companions, outer leg dropped past the lip
      const a=.697*s,y=s<0?2.208:2.287;
      egg(a,y-.365,.51,.218,.354,.168,bronze,s*.28);
      bust(s*.587,y,.575,.749,0,s<0?.038:.112);
      rod([a,1.586,.48],[s*.923,1.483,.866],.138,bronze,.092);
      rod([s*.923,1.483,.866],[s*.984,.952,.782],.092,bronze,.058);
      egg(s*.989,.92,.837,.078,.05,.136,bronze);
      rod([a,1.562,.52],[s*.459,1.5,.911],.113,bronze,.101);
      rod([s*.459,1.5,.911],[s*.573,1.147,.866],.099,bronze,.059);
      egg(s*.573,1.133,.914,.074,.057,.119,light);
      rod([a+s*.128,y-.232,.511],[s*.962,1.753,.676],.069,bronze,.052);
      rod([s*.962,1.753,.676],[s*.773,1.617,.875],.055,bronze,.041);
      egg(s*.756,1.608,.882,.071,.046,.054,light);
      rod([a-s*.121,y-.202,.574],[s*.392,2.066,.728],.069,bronze,.044);
    }
    frame(0,0,2.3562);
    block(0,1.098,.484,.758,1.636,.457,grey);
    block(0,1.912,.5,.84,.102,.51,shade);
    for(let j=-2;j<=2;j++)rod([j*.091,2.417,.315],[j*.375,3.265,.315],.021,shade,.012);
    block(0,2.014,.51,.711,.11,.412,bronze);
    egg(0,2.207,.506,.345,.205,.186,bronze);
    bust(0,2.576,.505,.962,.072,.073);
    for(const s of [-1,1])rod([s*.216,2.34,.632],[0,2.087,.701],.036,dark,.015);
  }else if(id==='boston-endecott'){
    frame(0,0,-1.05);
    const white=0xd2d0c8,fold=0xb1ada7,rose=0xaf9690;
    // Base and figure heights from the survey. Rear screen height estimated.
    course(-.22,.32,4.064,2.388,rose);
    block(0,2.69,-.879,4.064,5.18,.63,rose);
    block(0,5.354,-.879,4.064,.148,.63,rose);
    for(let j=-11;j<=11;j++)block(j*.172,5.239,-.55,.063,.358,.04,0x897571);
    block(0,4.576,-.551,4.06,.024,.03,0x897571);
    contact(0,-.879,4.064,.65,5.428);
    block(0,.716,.22,1.58,1.232,1.841,rose);
    block(0,1.364,.22,1.62,.066,1.88,0xc4aaa2);
    contact(0,.22,1.62,1.88,1.397);
    for(const s of [-1,1]){
      block(1.366*s,.257,-.073,1.116,.314,.982,rose);
      block(1.366*s,.46,-.045,1.188,.092,1.047,0xc1aba5);
      contact(1.366*s,-.045,1.188,1.047,.506);
      const a=s*.199,b=.468+s*.073;
      egg(a,1.477,b,.113,.08,.242,white);
      rod([a,1.532,b-.113],[s*.156,2.514,.211],.107,white,.179);
      rod([s*.164,2.51,.203],[s*.144,2.992,.177],.176,white,.198);
      rod([s*.389,3.929,.019],[s*.539,1.571,-.022],.203,white,.155);
      rod([s*.384,3.887,.22],[s*.546,1.623,.131],.048,fold,.068);
      rod([s*.337,3.894,.171],[s*.478,3.178,.339],.123,white,.092);
      egg(s*.481,3.104,.363,.089,.124,.077,white);
    }
    block(0,2.769,-.296,1.04,2.344,.538,fold);
    rod([0,2.534,.195],[0,3.736,.143],.418,white,.353);
    egg(0,3.708,.132,.439,.323,.31,white);
    for(let j=0;j<8;j++)egg(.033,2.917+j*.103,.547-j*.013,.019,.019,.018,fold);
    egg(0,3.991,.164,.317,.075,.271,white);
    egg(0,4.196,.203,.146,.198,.173,white);
    egg(0,4.158,.367,.034,.051,.039,white);
    egg(0,4.075,.33,.085,.077,.056,fold);
    for(const s of [-1,1]){
      egg(s*.06,4.194,.359,.031,.011,.011,0x837976);
      egg(s*.14,4.157,.136,.058,.135,.105,fold);
    }
    // Hat held vertically in his right hand.
    egg(-.509,2.879,.418,.246,.26,.032,white);
    rod([-.509,2.879,.43],[-.509,2.883,.623],.146,fold,.124);
  }else if(id==='boston-devens'){
    frame(0,0,-1.94);
    const {seam:cloth,boot,leg,face,arm,glint}=esplanadeKit();
    const grey=0x77766f;
    const low=Math.min(-.14,grade(-.93,.93)-.07,grade(.93,-.93)-.07);
    course(low,.122-low,2.211,2.211,grey);
    course(.122,.192,1.564,1.564,grey);
    course(.314,.252,1.367,1.367,0x8a8985);
    course(.566,.107,1.104,1.104,grey);
    course(.673,.055,1.013,1.013,0x817e77);
    course(.728,1.362,.953,.953,grey);
    course(2.09,.115,.981,.981,grey);
    course(2.205,.052,1.035,1.035,0x62605b);
    course(2.257,.045,1.067,1.067,grey);
    course(2.302,.086,1.067,1.067,dark);
    contact(0,0,2.211,2.211,.122);
    contact(0,0,1.563,1.563,.566);
    contact(0,0,1.104,1.104,2.388);
    for(let i=0;i<9;i++)block(0,1.341+i*.07,.478,.478+.104*Math.sin(i),.009,.006,0x54534d);
    for(const s of [-1,1]){
      const x=.217*s,z=-.16*s;
      boot(x,2.388,z,s);
      leg(x,2.388,z,.134*s,3.694,.05);
      for(let i=0;i<3;i++)block(x,2.541+i*.041,z+.082,.13,.017,.022,light,0,s*.105);
    }
    cloth([[3.18,0,0,.373,.342],[3.219,0,.007,.378,.348],[3.463,0,0,.34,.272],
      [3.779,0,.006,.302,.228],[3.957,0,0,.256,.194],[4.223,0,.008,.295,.234],
      [4.413,0,0,.31,.202],[4.5,0,0,.139,.132]],bronze,18,.03);
    for(let i=0;i<6;i++){
      const y=3.93+.021*i;
      cloth([[y,0,0,.282,.225],[y+.018,0,0,.285,.226]],i%2?light:bronze,13);
    }
    block(0,3.992,.229,.126,.104,.024,light);
    for(const s of [-1,1]){
      block(.221*s,4.456,.009,.152,.035,.139,light,0,-s*.184);
      for(let i=0;i<5;i++)egg(s*(.092+i*.011),4.106+i*.068,.218-.005*(i-2)**2,.016,.017,.014,glint);
    }
    arm([-.258,4.393,.012],[-.336,4.02,.01],[-.357,3.688,.104],.105);
    palm([-.357,3.688,.104],[-.324,3.567,.132]);
    arm([.26,4.381,.014],[.496,4.088,.031],[.348,3.918,.015],.105);
    palm([.348,3.918,.015],[.254,3.874,.04]);
    for(let j=0;j<2;j++){
      const a=.31+j*.036,b=.009-j*.027;
      g.tube([[.263,3.991,b],[.382,3.848,b],[.44,3.718,b],[a,3.765,b],[a+.04,3.269-j*.074,b]],.012,light,false,5,14);
      rod([a+.041,3.304-j*.074,b],[a+.069,3.175-j*.074,b],.019,bronze,.045);
    }
    face(0,4.649,.046,false);
    for(let j=-3;j<=3;j++){
      const a=j*.027,y=4.451+.017*Math.abs(j);
      rod([a,4.574,.164-.012*Math.abs(j)],[a*.72,y,.186-.021*Math.abs(j)],.027,dark,.014);
    }
    for(const s of [-1,1])rod([0,4.588,.175],[s*.076,4.567,.151],.017,light,.012);
    // Wide, slightly kicked-up brim and a shallow crown.
    for(const y of [4.776,4.793])g.grid(24,1,(u,v)=>{
      const t=u*2*Math.PI;
      return [(.133+.123*v)*Math.sin(t),y+v*(.039*Math.cos(t)+.021*Math.sin(3*t)),.063+(.145+.139*v)*Math.cos(t)];
    },bronze);
    cloth([[4.754,0,.05,.171,.181],[4.804,0,.049,.174,.178],
      [4.938,0,.014,.146,.161],[4.978,0,.011,.125,.152]],bronze,16);
    block(0,4.816,.239,.108,.019,.039,light);
    contact(0,0,1.04,.825,4.979,0,2.388);

  }else if(id==='boston-oneida'){
    frame(0,0,2.3562);
    const pearl=0xd2cbbf,cut=0xada699;
    course(-.12,1.838,.8,.2,pearl);
    course(1.718,.024,.858,.267,cut);
    course(1.742,.167,.804,.222,pearl);
    for(const s of [-1,1]){
      block(s*.207,1.944,0,.432,.042,.28,pearl,0,-s*.157);
      block(s*.166,1.912,0,.34,.064,.224,pearl,0,-s*.147);
      block(s*.355,1.826,.13,.081,.163,.045,pearl);
      for(let i=-1;i<=1;i++)block(s*.355+i*.021,1.826,.155,.009,.118,.009,cut);
      egg(s*.354,1.727,.138,.048,.025,.023,cut);
    }
    egg(0,1.844,.118,.123,.053,.022,cut);
    egg(0,1.848,.129,.112,.046,.018,pearl);
    for(let i=-2;i<=2;i++)block(i*.017,1.859,.147,.005,.022,.004,cut);
    // Shallow incised rows; reverse is the much longer list.
    for(const s of [-1,1])for(let i=0;i<(s>0?7:21);i++){
      const w=s>0?.62:.427;
      block(0,1.627-i*.052,.1*s,w-(i%3)*.043,.006,.003,cut);
    }
    contact(0,0,.86,.27,2);
  }else if(id==='boston-japanese-lantern'){
    const iron=0x483f39,rim=0x62554a;
    const ring=(y,h,r,t,n=16,c=iron)=>g.disk(0,0,y,h,r,c,t,n);
    ring(-.15,.24,.568,.568,16,0x948c80);
    ring(.09,.165,.428,.428);
    ring(.255,.065,.248,.224,12,rim);
    ring(.32,.091,.228,.128);
    ring(.411,.535,.124,.128);
    for(const y of [.433,.676,.932])ring(y,.028,.146,.146,12,rim);
    for(let i=0;i<4;i++)ring(.96+i*.056,.056,.133+i*.035,.181+i*.035);
    ring(1.184,.064,.346,.354,12,rim);
    ring(1.248,.47,.254,.254,6);
    ring(1.718,.106,.271,.407,12);
    ring(1.824,.033,.416,.413,12,rim);
    ring(1.857,.198,.323,.207);
    ring(2.055,.068,.207,.077);
    egg(0,2.194,0,.072,.079,.072,iron);
    contact(0,0,.87,.87,.255);
    contact(0,0,.66,.66,2.273);
    for(let i=0;i<6;i++){
      frame(0,0,Math.PI*(i+.5)/3);
      block(0,1.49,.223,.216,.453,.017,seam);
      for(const s of [-1,1]){
        block(.114*s,1.49,.237,.017,.464,.018,rim);
        block(0,1.49+s*.128,.24,.222,.017,.014,rim);
        for(let j=-1;j<2;j++)block(.044*s,1.49+j*.059,.244,.088,.013,.01,rim,0,s*.69);
      }
      rod([0,1.85,.321],[0,2.054,.207],.016,rim);
      rod([0,2.054,.207],[0,2.115,.065],.016,rim);
      rod([0,1.827,.371],[0,1.891,.449],.022,iron,.018);
      rod([0,1.891,.449],[0,1.933,.431],.018,iron,.009);
      rod([0,1.933,.431],[0,1.916,.406],.009,rim);
    }
  }else if(id==='boston-franklin'){
    const yaw=-.46,marble=0xa39e8c,vein=0x807e6a,fur=0x604f40,iron=0x383131;
    frame(0,0,yaw);
    const bed=Math.min(-.13,...[-1,1].flatMap(i=>[-1,1].map(j=>grade(i*1.14,j*1.14)-.08)));
    course(bed,.246-bed,2.286,2.286,0x858385);
    course(.246,.836,1.84,1.84,0x949191);
    block(0,.658,.944,1.375,.421,.06,0xa39f9b);
    for(let i=0;i<3;i++)block(0,.745-i*.101,.975,[1.133,1.047,.986][i],i?.012:.029,.004,0x77736f);
    course(1.082,.207,1.554,1.554,marble);
    course(1.289,.042,1.575,1.575,vein);
    course(1.331,.044,1.501,1.501,0xb3ad99);
    course(1.375,.044,1.405,1.405,vein);
    course(1.419,1.027,1.3,1.3,marble);
    course(2.446,.074,1.366,1.366,vein);
    course(2.52,.065,1.441,1.441,marble);
    course(2.585,.049,1.539,1.539,vein);
    course(2.634,.056,1.56,1.56,0xb6ae9e);
    course(2.69,.129,1.372,1.372,marble);
    contact(0,0,2.286,2.286,.246);
    contact(0,0,1.84,1.84,1.082);
    contact(0,0,1.56,1.56,2.819);
    // The press faces School Street. Greenough's two scenes alternate
    // with Ball's more crowded panels along the sides.
    for(let i=0;i<4;i++){
      frame(0,0,yaw+i*Math.PI/2);
      block(0,1.926,.651,1.052,.854,.016,seam);
      block(0,1.926,.665,1.013,.814,.019,iron);
      const relief=(x,y,b,w,h,c=bronze)=>block(x,y,.675+b,w,h,.023,c);
      const sitter=(x,y,k,t)=>{
        egg(x,y,.703,.044*k,.052*k,.029,fur,t);
        const h=x+.067*t;
        rod([x,y-.042*k,.704],[h,y-.226*k,.703],.046*k,bronze,.066*k);
        rod([h,y-.22*k,.701],[h+.02,y-.35*k,.701],.033*k,fur,.021*k);
        rod([x,y-.074*k,.716],[x+.09*t,y-.132*k,.721],.021*k,light,.016*k);
        rod([x+.09*t,y-.132*k,.721],[x+.164*t,y-.108*k,.728],.017*k,light,.013*k);
      };
      if(!i){
        for(const a of [-.438,-.191])relief(a,1.951,.022,.028,.594,fur);
        for(const y of [1.799,1.905,2.178])relief(-.31,y,.032,.324,.039,fur);
        rod([-.306,2.17,.718],[-.306,1.946,.718],.021,light);
        relief(.175,1.865,.027,.564,.047);
        sitter(-.06,2.173,1.41,.71);
        sitter(.308,2.03,1.04,-.86);
        relief(.114,1.946,.071,.157,.065,light);
      }else if(i===2){
        sitter(-.208,2.126,1.34,.82);
        sitter(.181,1.971,.96,-.9);
        rod([-.09,1.955,.735],[.353,2.306,.73],.009,light);
        relief(.073,2.045,.058,.023,.046,light);
      }else{
        const n=i===1?8:5;
        for(let j=0;j<n;j++){
          const a=.821*j/(n-1)-.415;
          sitter(a,2.082+.068*Math.cos(j+i),1.071,a<0?.702:-.712);
        }
        relief(i===1?.103:-.115,1.809,.067,.684,.086);
        relief(i===1?.122:-.134,1.879,.069,.205,.037,light);
      }
    }
    frame(0,0,yaw);
    course(2.819,.11,.806,.788,iron);
    // Asymmetric knee and buckles, projecting belly and split waistcoat.
    for(const s of [-1,1]){
      const a=s*.153,b=s<0?.068:-.103,knee=[a,3.555,s<0?.151:-.046];
      block(a,2.948,b+.072,.183,.038,.37,dark,s*.15);
      egg(a,3.001,b+.09,.097,.064,.188,bronze);
      block(a,3.061,b+.147,.089,.019,.043,light);
      rod([a,3.022,b],knee,.069,bronze,.103);
      egg(a,3.389,knee[2]-.047,.105,.178,.113,bronze);
      rod(knee,[s*.113,4.044,.012],.127,bronze,.163);
      rod([a,3.519,knee[2]],[a,3.552,knee[2]],.123,dark);
      block(.112*s,4.043,.201,.213,.279,.073,bronze,0,.303*s);
    }
    egg(0,4.358,.037,.309,.48,.293,bronze);
    egg(0,4.775,0,.303,.142,.181,bronze);
    for(let j=0;j<8;j++){
      const y=4.128+.083*j,z=.037+.293*Math.sqrt(1-((y-4.358)/.48)**2);
      egg(.027,y,z,.017,.018,.015,light);
    }
    // Continuous coat from one fur border, around the back, to the other.
    const coat=(u,v)=>{
      const t=(u-.5)*(4.695+.51*v),c=Math.cos(t),r=.365-.073*v+.026*Math.sin(29*u)*(1-v);
      return [Math.sin(t)*r,3.379+1.436*v+.074*c,-.034-.343*c+.118*v*Math.max(0,-c)];
    };
    g.grid(34,13,(u,v)=>coat(1-u,v),bronze);
    for(const u of [0,1]){
      for(let j=0;j<16;j++){
        const p=coat(u,j/16),q=coat(u,(j+1)/16);
        rod(p,q,.043,j%2?fur:bronze,.054);
        egg(...q,.051,.057,.055,fur);
      }
      const s=u?1:-1;
      rod([s*.193,4.872,.088],[s*.244,4.722,.238],.078,fur,.054);
      block(s*.296,4.065,.049,.169,.052,.211,bronze,.247*s,0,-.21);
    }
    rod([-.228,4.721,0],[-.367,4.416,.043],.128,bronze,.103);
    rod([-.367,4.416,.043],[-.352,4.121,.207],.1,bronze,.084);
    rod([-.354,4.206,.171],[-.352,4.116,.21],.111,fur,.103);
    palm([-.352,4.126,.21],[-.349,4.026,.246]);
    egg(-.35,4.042,.251,.048,.055,.045,light);
    rod([-.35,4.043,.251],[-.367,2.924,.266],.019,iron,.013);
    rod([.212,4.757,-.015],[.403,4.436,.127],.137,bronze,.121);
    rod([.403,4.436,.127],[.246,4.441,.341],.118,bronze,.081);
    rod([.315,4.44,.279],[.244,4.442,.347],.122,fur,.107);
    palm([.247,4.44,.343],[.148,4.386,.343]);
    rod([0,4.738,.014],[0,4.997,.036],.154,iron,.126);
    for(let j=0;j<3;j++)egg(0,4.865-j*.048,.174+.028*j,.109-j*.016,.05,.064,fur);
    frame(0,.046,yaw-.17);
    bust(0,5.131,0,1.11,0,0);
    egg(0,5.235,-.022,.158,.124,.162,bronze);
    for(const s of [-1,1])for(let i=0;i<4;i++){
      const t=i*.035;
      egg(s*(.146-t*.46),5.042,-.026-t,.05,.192,.085,iron,.113*s,.22);
      rod([s*(.174-t*.36),5.109,-.015-t],[s*(.146-t*.29),4.914,-.063-t],.013,fur,.026);
    }
  }else if(id==='boston-quincy'){
    const yaw=-.46,granite=0x918476,ledge=0xb6a999,shade=0x71655c;
    frame(0,0,yaw);
    const bed=Math.min(-.11,...[-1,1].flatMap(i=>[-1,1].map(j=>grade(i*1.12,j*1.12)-.08)));
    course(bed,.13-bed,2.24,2.24,shade);
    course(.13,.225,2.02,2.02,granite);
    course(.355,.66,1.82,1.82,granite);
    course(1.015,.086,1.76,1.76,ledge);
    course(1.101,.125,1.58,1.58,granite);
    course(1.226,.052,1.52,1.52,shade);
    course(1.278,.044,1.56,1.56,ledge);
    course(1.322,1.105,1.31,1.31,granite);
    course(2.427,.044,1.39,1.39,shade);
    course(2.471,.102,1.455,1.455,granite);
    course(2.573,.042,1.51,1.51,shade);
    course(2.615,.072,1.59,1.59,ledge);
    course(2.687,.04,1.49,1.49,granite);
    for(let i=0;i<4;i++){
      frame(0,0,yaw+i*Math.PI/2);
      g.face([[-.745,2.727,.745],[.745,2.727,.745],[.42,2.896,.42],[-.42,2.896,.42]],granite);
      if(i===0||i===3){
        block(0,1.876,.656,.968,.742,.022,shade);
        block(0,1.876,.669,.936,.708,.011,0x83786e);
        const lines=i?[.634,.298,.637,.446]:[.681,.31,.73,.403,.611,.567,.763];
        lines.forEach((w,j)=>block(0,2.096-j*(i?.128:.076),.676,w,j?.012:.025,.006,0x635850));
      }
    }
    frame(0,0,yaw);
    course(2.895,.155,.85,.85,dark);
    contact(0,0,2.24,2.24,.13);
    contact(0,0,2.02,2.02,.355);
    contact(0,0,1.82,1.82,1.101);
    contact(0,0,1.58,1.58,3.05);
    for(const s of [-1,1]){
      const a=s<0?-.198:.267;
      block(a,3.075,.067,.203,.052,.391,dark,.31*s);
      egg(a+.022*s,3.137,.085,.106,.086,.218,bronze);
      rod([a,3.145,-.018],[s*.164,3.856,.043],.116,bronze,.148);
      rod([s*.164,3.802,.043],[s*.134,4.262,0],.152,dark,.163);
    }
    // Tailcoat and waistcoat rise above the pulled-up front edge.
    rod([0,4.106,-.024],[0,5.02,-.026],.278,bronze,.317);
    egg(0,5,-.017,.369,.165,.246,bronze);
    for(const s of [-1,1]){
      rod([s*.174,5.143,.104],[.008,4.802,.28],.07,light,.025);
      rod([s*.103,5.133,.192],[.022,4.836,.271],.035,dark,.01);
      for(let j=0;j<4;j++)egg(s*.078,4.819-j*.115,.254-j*.003,.02,.021,.018,light);
    }
    // Continuous mantle, cut diagonally across the shins. Rolls taper
    // into the pinched corner in the left hand. Return behind the legs.
    const fold=(u,v)=>{
      const t=u*Math.PI,x=-.403*Math.cos(t)+.027*v-.175*v*u**4;
      const lower=3.291+.39*u+.048*Math.sin(t);
      const upper=4.443-.091*Math.sin(t)+.302*u**4;
      const y=lower+(upper-lower)*v;
      const drape=.055*Math.cos(27*v+3.9*Math.sin(t)-4*u*u)*(1-.63*u);
      return [x,y,-.046+(.409+drape+.025*v)*Math.sin(t)+u**5*(.234+.145*v)];
    };
    g.grid(20,32,fold,bronze);
    g.grid(20,14,(u,v)=>{
      const [x,y,z]=fold(1-u,v);
      return [x,y,z-.66*Math.sin(Math.PI*u)];
    },dark);
    for(const v of [0,1])for(let j=0;j<15;j++)rod(fold(j/15,v),fold((j+1)/15,v),v?.032:.016,v?bronze:dark);
    g.grid(20,12,(u,v)=>[.242+.268*u-.184*v*u,3.593+.302*u+(1.01-.252*u)*v,.168+.098*Math.sin(13*u)+.142*v],bronze);
    rod([-.278,5.025,0],[-.413,4.739,.047],.122,bronze,.104);
    rod([-.413,4.739,.047],[-.348,4.387,.29],.105,bronze,.085);
    rod([-.36,4.433,.264],[-.348,4.387,.29],.092,dark,.094);
    palm([-.348,4.387,.29],[-.321,4.268,.319]);
    rod([.28,5.013,-.006],[.423,4.667,.041],.134,bronze,.119);
    rod([.423,4.667,.041],[.309,4.657,.293],.124,bronze,.095);
    palm([.309,4.657,.293],[.215,4.605,.362]);
    egg(.218,4.532,.334,.064,.099,.055,bronze,-.49);
    rod([0,5.063,0],[0,5.287,.017],.149,dark,.122);
    frame(0,.03,yaw-.25);
    bust(0,5.469,0,1.084,0,.029);
    for(let j=0;j<9;j++){
      const t=.458*j-1.95;
      egg(Math.sin(t)*.139,5.61+.032*Math.cos(t),Math.cos(t)*.147,.052,.056,.049,bronze,.56);
    }
    egg(-.019,5.661,-.031,.128,.079,.137,bronze,.136);
  }else if(id==='boston-garden-remembrance'){
    // Low arc facing the walk. The polished reading surface rises away
    // from the visitor. The two ends dip down to meet the paving.
    frame();
    const {sin,cos,PI}=Math,begin=.047,arc=3.735;
    const point=(t,r,h)=>[r*sin(t)*.958,h,r*cos(t)-.094];
    // Nodes 7693303208 and 7693303209 are benches facing inward.
    // The street furniture layer owns both seats and their sit targets.
    // Keep a low, flat stone support under each seat, then turn the
    // adjoining slab up toward the reader. Use this profile for contact too.
    const rise=t=>{
      const span=Math.min(t-begin,begin+arc-t);
      const v=Math.min(1,Math.max(0,(span-.519)/.307));
      return v*v*(3-2*v);
    };
    const tablet=(t,w,offset=0)=>point(t,2.522+w,.269+rise(t)*(.127+.288*w)+offset);
    const edge=(t,i)=>{
      if(i===0||i===7){
        const [a,,b]=point(t,i?3.493:2.59,0);
        return [a,Math.min(-.12,grade(a,b)-.04),b];
      }
      if(i===1)return point(t,2.59,.15+.098*rise(t));
      if(i===2)return point(t,2.522,.165+.097*rise(t));
      if(i===3)return tablet(t,0);
      if(i===4)return tablet(t,1.024);
      if(i===5)return tablet(t,1.024,-.087);
      return point(t,3.493,.15+.307*rise(t));
    };
    if(store){
      // Fan of flush paving blocks. Clip only the lawn below this court.
      for(let row=0;row<6;row++){
        // Shared angular samples join adjacent rings exactly. Vary the
        // number of stones through the colors, keeping the joints flush.
        const n=48,r=.568+row*.489,perStone=[6,3,2,2,1,1][row];
        const pave=(u,w)=>{
          const [x,,z]=point(2*PI*u/n,r+.489*w,0);
          return [x,Math.min(.192,grade(x,z)+.127),z];
        };
        for(let j=0;j<n;j++){
          g.face([pave(j,0),pave(j+1,0),pave(j+1,1),pave(j,1)],[0xbdb3a6,0xb3aba2,0xc6bdb1,0xbab2a7][(Math.floor(j/perStone)*3+row)%4]);
        }
      }
      g.disk(0,-.094,-.05,.191,.607,0x998277,.607,32);
      g.disk(0,-.094,.141,.008,.532,0xcab2a0,.521,32);
    }
    const finish=[0x967970,0xae8c7d,0xb29186,0xceb0a0,0xbf9e92,0x967c71,0xa58779];
    for(let j=0;j<7;j++){
      const start=begin+j*arc/7,width=arc/7;
      for(let i=0;i<7;i++){
        const color=i===3?[0xc7a697,0xcfb0a1,0xd5b5a4,0xdcc0ae,0xcfad9e,0xd0b1a0,0xcba996][j]:finish[i];
        g.grid(10,1,(u,v)=>edge(start+u*width,i+v),color);
      }
      // Narrow bedding joints follow the full slope without crossing
      // the inscription rows. End stones have a solid cut face.
      if(j)g.grid(1,1,(u,v)=>tablet(start+.006*(u-.5),1.024*v,.0021),0x967b72);
      for(let i=0;i<5;i++){
        const t=start+width*(i+.5)/5;
        const [a,h,b]=tablet(t,.522);
        contact(a,b,.35,1.01,h+.103*rise(t),t);
      }
      if(j===0||j===6)continue;
      // Give each group of names its own length and rhythm. No
      // fabricated names or text textures on the memorial.
      for(let i=0;i<3;i++){
        const t=start+width*(i+.5)/3;
        for(let line=0;line<13;line++){
          if(j===3&&(i===0||i===2||![2,4,5,6,8,9,10].includes(line)))continue;
          const w=.823-.052*line,span=j===3?(line===2?.235:.31):.073+.055*((i*13+j*9+line*7)%11)/10;
          const step=j===3&&line===2?.022:.009;
          g.grid(j===3?8:3,1,(u,v)=>tablet(t+(u-.5)*span,w+step*v,.0045),j===3?0x69554a:0x846c62);
        }
      }
    }
    for(const t of [begin,begin+arc]){
      for(let i=0;i<3;i++)g.face([edge(t,i),edge(t,i+1),edge(t,6-i),edge(t,7-i)],0xb39486);
    }
    for(const border of [.077,.947]){
      const stem=(i,d=0)=>tablet(begin+arc*i/152,border+.018*sin(i*PI/6)+d,.005);
      for(let j=22;j<130;j++){
        g.face([stem(j),stem(j+1),stem(j+1,.009),stem(j,.009)],0x816558);
        if(j%2)continue;
        for(const sign of [-1,1])
          g.face([stem(j,.005),stem(j+.25,.038*sign),stem(j+.8,.047*sign),stem(j+.49,.018*sign)],0x876b5a);
      }
    }
  }else if(id==='boston-step-on-board'){
    frame(0,0,-1.0472);
    course(-.12,.35,2.824,2.15,0xc5a996);
    course(.23,.069,2.281,1.667,bronze);
    contact(0,0,2.824,2.15,.23);
    contact(0,0,2.24,1.65,3.048);
    block(0,1.562,-.612,2.11,2.664,.326,0xad9d90);
    for(let j=-8;j<=8;j++){
      const h=.154-.0022*j*j;
      block(j*.124,2.894+h/2,-.612,.125,h,.326,0xad9d90);
    }
    const route=[[-.49,2.29],[-.146,2.166],[.373,1.91],[.557,1.484],[.517,1.135],[.371,.829],[.093,.471]];
    for(let j=1;j<route.length;j++){
      const [a,y]=route[j-1],[b,h]=route[j];
      rod([a,y,-.78],[b,h,-.78],.011,dark);
      egg(b,h,-.782,.021,.021,.009,dark);
    }
    for(const [a,y,w] of [[-.167,2.715,1.133],[.04,2.477,1.618],[-.468,1.61,.766],[-.53,1.173,.627]])
      block(a,y,-.776,w,.019,.012,0x61564b);
    const face=(a,y,b,k)=>{
      egg(a,y,b,.142*k,.199*k,.156*k,bronze);
      egg(a,y+.067*k,b-.067*k,.161*k,.156*k,.141*k,dark);
      egg(a,y-.02*k,b+.154*k,.036*k,.053*k,.034*k,light);
      for(const s of [-1,1])egg(a+s*.061*k,y+.022*k,b+.139*k,.032*k,.012*k,.011*k,seam);
      egg(a,y-.092*k,b+.143*k,.049*k,.012*k,.012*k,dark);
    };
    // Receding heads and shoulders cast against the screen.
    for(const [a,y,k] of [[-.813,2.356,.77],[-.14,2.751,1],[.172,2.33,.88],[.859,2.573,.78]]){
      egg(a,y-.494,-.339,.256*k,.421,.156,bronze);
      face(a,y,-.236,k);
    }
    rod([-.443,.318,.236],[-.47,1.885,.169],.493,bronze,.234);
    for(let j=0;j<11;j++){
      const t=(j-5)*.282;
      rod([-.474+.216*Math.sin(t),1.804,.165+.203*Math.cos(t)],[-.432+.47*Math.sin(t),.345,.249+.467*Math.cos(t+.114)],.029,j%3?bronze:light,.052);
    }
    egg(-.254,.297,.753,.124,.092,.222,dark);
    egg(-.514,1.997,.239,.327,.464,.242,bronze,-.132);
    face(-.503,2.594,.274,1.194);
    egg(-.568,2.729,.19,.211,.154,.193,dark);
    rod([-.751,2.256,.219],[-.935,1.949,.346],.129,bronze,.098);
    block(-.741,2.071,.504,.254,.345,.103,dark,0,.229);
    block(-.737,2.081,.553,.223,.316,.018,light,0,.229);
    rod([-.935,1.949,.346],[-.682,1.894,.609],.104,bronze,.062);
    palm([-.682,1.894,.609],[-.585,1.926,.615]);
    rod([-.306,2.247,.266],[.009,1.997,.424],.118,bronze,.079);
    rod([.009,1.997,.424],[.434,2.134,.511],.087,bronze,.057);
    palm([.434,2.134,.511],[.564,2.161,.494]);
    face(.542,2.585,.081,1.048);
    rod([.557,1.548,.047],[.521,2.308,.074],.242,bronze,.312);
    for(const s of [-1,1]){
      const a=.564+s*.235,b=.107-s*.257;
      rod([.548+s*.121,1.637,.057],[a,.996,b],.172,bronze,.129);
      rod([a,.996,b],[a+s*.11,.378,b-.047],.135,bronze,.087);
      egg(a+s*.11,.358,b+.056,.106,.068,.216,dark);
    }
    rod([.797,2.262,.086],[.961,2.011,.237],.112,bronze,.103);
    rod([.961,2.011,.237],[.791,2.26,.456],.097,bronze,.057);
    egg(.767,2.294,.451,.078,.105,.092,bronze);
    rod([.316,2.241,.124],[.123,1.87,.176],.112,bronze,.073);
    rod([.123,1.87,.176],[-.104,1.688,.397],.077,bronze,.058);
  }else if(id==='boston-parkman-plaza'){
    // Post-reconstruction arrangement. Dimensions relative to Industry.
    const p=0x64847a,edge=0x7d978b,recess=0x3f5b55,stone=0x979390;
    const joints=[[-3.56,.37,.262],[0,0,.08727],[3.88,.06,-.1745]];
    // Low arc of granite in front of the three independent plinths.
    const bench=[[-4.73,1.446],[-3.36,1.06],[-1.68,.806],[.063,.71],[1.92,.672],[3.76,.762],[5.04,1.002]];
    for(let i=1;i<bench.length;i++){
      const [x0,z0]=bench[i-1],[x1,z1]=bench[i],w=Math.hypot(x1-x0,z1-z0);
      frame((x0+x1)/2,(z0+z1)/2,Math.atan2(z0-z1,x1-x0));
      const low=Math.min(-.145,grade(0,0)-.12);
      course(low,.236-low,w-.008,.523,0x858283);
      course(.236,.019,w-.012,.494,0x646269);
      course(.255,.174,w-.004,.543,stone);
      contact(0,0,w,.543,.429);
    }
    const base=i=>{
      frame(...joints[i]);
      const bed=Math.min(-.15,grade(-.86,0)-.09,grade(.86,0)-.09);
      course(bed,1.064-bed,1.73,.925,stone);
      course(1.064,.139,1.524,.814,0x888581);
      contact(0,0,1.73,.925,1.203);
      if(!i)for(let j=0;j<8;j++)block(0,.936-j*.057,.464,j<3?1.021:.629,j?.009:.021,.005,0x666265);
    };
    // Lean heads into the hands or turn the face upward. Transform all
    // features with the same nod so the brow remains above the eyes.
    const head=(a,h,b,t)=>{
      const c=Math.cos(t),s=Math.sin(t);
      const part=(x,y,z,w,r,d,col)=>oval(a+x,h+y*c-z*s,b+z*c+y*s,w,r,d,col,0,t,6);
      part(0,0,0,.113,.145,.123,p);
      part(0,-.078,.035,.089,.082,.095,p);
      part(0,.078,-.032,.12,.08,.134,recess);
      part(0,-.027,.124,.022,.041,.026,edge);
      part(0,-.082,.127,.036,.008,.008,recess);
      for(const i of [-1,1]){
        part(i*.111,-.019,-.006,.016,.036,.021,edge);
        part(i*.046,.008,.112,.026,.009,.012,recess);
        part(i*.046,.027,.108,.04,.013,.02,edge);
      }
    };
    const wave=(count,amplitude,phase)=>{
      for(let j=0;j<count;j++){
        const y=t=>1.267+.081*j+amplitude*Math.cos((t-.5)*17+phase);
        for(let i=0;i<26;i++){
          const u=i/26,v=(i+1)/26,a=u*1.386-.693,b=v*1.386-.693;
          const l=y(u),r=y(v),ink=j===1?p:edge;
          g.face([[a,l-.045,.316],[b,r-.045,.316],[b,r+.045,.316],[a,l+.045,.316]],ink);
          g.face([[b,r-.045,-.302],[a,l-.045,-.302],[a,l+.045,-.302],[b,r+.045,-.302]],p);
          g.face([[a,l+.045,.316],[b,r+.045,.316],[b,r+.045,-.302],[a,l+.045,-.302]],edge);
          if(i===0||i===25){
            const x=i?b:a,h=i?r:l;
            const end=[[x,h-.045,-.302],[x,h+.045,-.302],[x,h+.045,.316],[x,h-.045,.316]];
            g.face(i?end:end.reverse(),p);
          }
        }
      }
    };
    base(0);
    wave(2,.044,Math.PI);
    // Kneeling on an angular, four-pointed support above two waves.
    for(let i=0;i<8;i++){
      const tip=k=>{
        const t=k*Math.PI/4+.185,r=k%2?.392:.675;
        return [Math.sin(t)*r,1.485+.061*Math.sin(2*t),Math.cos(t)*r*.546];
      };
      g.face([[0,1.665,0],tip(i),tip(i+1)],i%2?p:edge);
      g.face([[0,1.337,0],tip(i+1),tip(i)],recess);
    }
    rod([0,1.948,-.11],[0,2.56,-.06],.155,p,.197);
    egg(0,2.536,-.058,.235,.141,.145,p);
    egg(0,1.982,-.103,.187,.152,.156,p);
    rod([0,2.139,-.094],[0,2.171,-.092],.169,recess);
    rod([0,2.588,-.061],[.012,2.805,-.065],.093,p,.066);
    head(.012,2.827,-.043,-.58);
    for(const s of [-1,1]){
      const knee=[s*.126,1.719+s*.051,.171],elbow=[s*.261,2.232,-.05];
      rod([s*.091,1.988,-.092],knee,.126,p,.108);
      egg(...knee,.111,.107,.109,p);
      rod(knee,[s*.116,1.708,-.234],.096,p,.069);
      egg(s*.116,1.656,-.258,.072,.105,.072,recess,0,-.337);
      rod([s*.125,2.644,.013],[0,2.421,.121],.021,edge,.01);
      rod([s*.18,2.56,-.05],elbow,.083,p,.063);
      rod(elbow,[s*.352,1.986,.086],.066,p,.042);
      egg(s*.369,1.954,.103,.045,.064,.031,edge,s*.169);
      for(let j=0;j<4;j++)rod([s*(.337+.019*j),1.933,.115],[s*(.344+.02*j),1.857+.009*Math.abs(1-j),.127],.009,p,.007);
    }
    base(1);
    // Industry. A faceted anvil and two zigzag rails beneath the boots.
    for(const s of [-1,1]){
      for(const row of [0,1]){
        const strip=[[0,1.253],[.256,1.349],[.575,1.223],[.723,1.301]];
        for(let j=1;j<strip.length;j++){
          const [x,h]=strip[j-1],[u,v]=strip[j];
          block(s*(x+u)/2,(h+v)/2+row*.087,0,Math.hypot(x-u,h-v)+.027,.082,.582,row?edge:p,0,s*Math.atan2(v-h,u-x));
        }
      }
      const points=[[0,1.431,.335],[s*.255,1.583,.335],[s*.124,1.886,.335],[0,1.886,.335]];
      const front=s>0?points:points.slice().reverse();
      g.face(front,p);
      g.face(front.slice().reverse().map(([x,h])=>[x,h,-.278]),recess);
      for(let j=0;j<3;j++){
        const a=points[j],b=points[j+1];
        const side=[a,[a[0],a[1],-.278],[b[0],b[1],-.278],b];
        g.face(s>0?side:side.reverse(),edge);
        rod(a,b,.022,edge);
      }
      const knee=[s*.353,1.926,.096],ankle=[s*.452,1.484,.064];
      rod([s*.094,2.128,-.139],knee,.124,p,.108);
      rod(knee,ankle,.11,p,.068);
      egg(...knee,.107,.103,.103,p);
      egg(s*.487,1.441,.1,.117,.057,.142,recess);
      rod([s*.191-.097,2.516,.003],[s*.11-.078,2.344,.155],.023,edge);
      block(s*.11-.078,2.343,.16,.056,.044,.026,recess);
    }
    rod([0,1.326,0],[0,2.082,-.106],.135,recess,.164);
    rod([-.007,2.102,-.127],[-.128,2.556,.037],.169,p,.209);
    egg(-.114,2.527,.028,.255,.15,.146,p,.089);
    rod([-.139,2.554,.052],[-.117,2.687,.147],.091,p,.067);
    head(-.111,2.714,.186,.899);
    rod([-.269,2.561,.064],[-.398,2.399,.11],.093,p,.07);
    rod([-.398,2.399,.11],[-.287,2.219,.244],.071,p,.048);
    rod([.048,2.516,.043],[.153,2.271,.142],.099,p,.073);
    rod([.153,2.271,.142],[-.114,2.039,.291],.071,p,.048);
    rod([-.269,2.202,.257],[-.044,1.882,.283],.043,recess,.016);
    rod([-.252,2.18,.258],[-.154,2.041,.272],.066,edge,.056);
    for(const [x,y] of [[-.271,2.21],[-.128,2.011]])egg(x,y,.268,.071,.047,.056,p,.59);
    base(2);
    wave(3,.046,Math.PI);
    // Learning. A slim raised zodiac belt over the globe. A free right
    // hand in the 2018 views, the book level with his left forearm.
    oval(0,1.733,0,.366,.366,.366,p,0,0,16);
    const zone=(u,v,r=.373)=>{
      const t=u*Math.PI*2,q=(v-.5)*.348;
      const x=r*Math.sin(t)*Math.cos(q),h=r*Math.sin(q);
      return [x*.977-h*.212,1.733+x*.212+h*.977,r*Math.cos(t)*Math.cos(q)];
    };
    g.grid(32,3,zone,edge);
    for(const v of [0,1])for(let j=0;j<24;j++)rod(zone(j/24,v),zone((j+1)/24,v),.008,recess);
    const sign=(x,y)=>zone(x/2.35,.5+y/.13,.377);
    for(const v of [-.014,.014])for(let j=0;j<5;j++){
      const a=-.14+j*.021;
      rod(sign(a,v+(j%2)*.012),sign(a+.021,v+((j+1)%2)*.012),.0045,recess);
    }
    for(const side of [-1,1]){
      const arc=h=>sign(.108+side*(.02+.019*h*h),.037*h);
      for(let j=-2;j<2;j++)rod(arc(j/2),arc((j+1)/2),.005,recess);
    }
    rod(sign(.071,0),sign(.145,0),.004,recess);
    for(const s of [-1,1]){
      const knee=[s*.343,1.964,.107];
      rod([s*.086,2.171,-.029],knee,.125,p,.103);
      egg(...knee,.101,.107,.098,p);
      rod(knee,[s*.341,1.63,-.171],.091,p,.063);
      egg(s*.347,1.59,-.183,.063,.108,.062,recess,0,-.423);
      rod([s*.083,2.634,.077],[s*.139,2.529,.149],.026,edge,.017);
    }
    rod([0,2.098,-.054],[.012,2.568,.017],.161,p,.181);
    rod([0,2.243,-.031],[0,2.268,-.026],.17,recess);
    egg(0,2.565,.025,.212,.118,.147,p);
    rod([0,2.564,.014],[.037,2.76,.085],.086,p,.064);
    head(.047,2.806,.116,.48);
    for(let j=0;j<4;j++)egg(.014,2.323+j*.068,.154+j*.011,.012,.013,.014,edge);
    rod([-.157,2.552,.027],[-.258,2.337,.136],.087,p,.063);
    rod([-.258,2.337,.136],[-.173,2.18,.279],.067,p,.044);
    egg(-.153,2.154,.297,.049,.072,.031,p,.426);
    for(let j=0;j<4;j++)rod([-.187+j*.019,2.136,.318],[-.15+j*.02,2.064,.324],.009,p,.007);
    rod([.158,2.54,.039],[.28,2.354,.067],.085,p,.062);
    rod([.28,2.354,.067],[.445,2.348,.233],.062,p,.046);
    egg(.439,2.362,.267,.059,.043,.051,edge);
    block(.382,2.396,.264,.222,.053,.282,recess,-.17,0,.363);
    block(.382,2.42,.271,.209,.023,.271,edge,-.17,0,.363);
    for(let j=0;j<3;j++)block(.36,2.334+.012*j,.397,.208,.005,.009,p,-.17,0,.363);
  }else if(id==='boston-phillips-brooks'){
    frame(0,0,-2.826);
    const ivory=0xd7c8b5;
    steps(1.524,2.54,2.078,0xb7a798);
    block(0,3.184,-.69,3.79,3.32,.341,ivory);
    contact(0,-.69,3.79,.41,5.05);
    for(let i=0;i<17;i++){
      const t=(i+.5)*Math.PI/17;
      block(1.976*Math.cos(t),4.546+1.976*Math.sin(t),-.486,.346,.397,.965,ivory,0,t);
      block(.857*Math.cos(t),4.546+.857*Math.sin(t),-.688,1.749,.361,.323,0xbead98,0,t);
    }
    for(const s of [-1,1]){
      const a=s*1.891;
      g.disk(a,0,1.524,.227,.261,ivory,.226,14);
      g.disk(a,0,1.751,2.546,.213,ivory,.179,14);
      g.disk(a,0,4.297,.249,.224,ivory,.291,12);
      block(a,1.42,0,.579,.212,.629,ivory);
      block(a,.749,0,.498,1.172,.572,ivory);
      block(a,.064,0,.667,.27,.777,ivory);
      contact(a,0,.669,.78,4.546);
    }
    block(.345,4.312,-.431,.105,3.736,.103,bronze);
    block(.345,5.256,-.431,1.961,.109,.111,bronze);
    rod([.463,1.523,-.165],[.457,4.117,-.172],.508,dark,.307);
    bust(.457,4.416,-.17,1.118,.133,.266);
    rod([.673,4.052,-.094],[.704,3.449,.22],.148,bronze,.094);
    rod([.704,3.449,.22],[.282,3.117,.479],.112,bronze,.077);
    rod([-.369,1.524,.282],[-.382,3.641,.324],.53,bronze,.362);
    for(let i=-3;i<=3;i++)rod([-.381+i*.094,3.656,.565],[-.37+i*.147,1.54,.682],.042,dark,.073);
    bust(-.364,4.016,.357,1.217,0,.044);
    block(-.371,3.741,.608,.184,.113,.032,light);
    rod([-.677,3.56,.346],[-1.069,3.796,.444],.197,bronze,.148);
    rod([-1.069,3.796,.444],[-1.342,4.22,.487],.154,bronze,.082);
    egg(-1.38,4.296,.486,.079,.119,.061,light,-.41);
    for(let i=0;i<4;i++)rod([-1.436+i*.029,4.351,.49],[-1.493+i*.041,4.476,.489],.014,bronze);
    rod([-.109,3.58,.39],[.157,3.165,.585],.166,bronze,.088);
    rod([.436,1.524,.678],[.436,3.061,.678],.091,bronze,.064);
    g.disk(.436,.678,1.524,.189,.324,bronze,.154,10);
    block(.436,3.076,.678,.803,.107,.559,dark,0,0,.231);
    for(const s of [-1,1])block(.437+s*.173,3.169,.691,.342,.072,.467,light,0,.128*s,.231);
  }else if(id==='boston-appeal'){
    const {sweep,head}=gardenCast(g);
    const green=0x557169,high=0x718b7d,low=0x435f58,deep=0x344b46,gloss=0x829c89;
    const granite=0xa79d8d,trim=0xbab09e;
    frame(0,0,.488);
    // The MFA gives 122 inches for the cast including the plate.
    // The Smithsonian recorded 82 inches for the granite. The wide
    // seating ledge under the plate is distinct from both.
    function taper(bottom,top,w,d,a,b,color){
      const ring=(width,depth,y)=>[[-width/2,y,depth/2],[width/2,y,depth/2],[width/2,y,-depth/2],[-width/2,y,-depth/2]];
      const q=ring(w,d,bottom),r=ring(a,b,top);
      for(let j=0;j<4;j++)g.face([q[j],q[(j+1)%4],r[(j+1)%4],r[j]],color);
    }
    const bed=Math.min(-.12,...[-1,1].flatMap(i=>[-1,1].map(j=>grade(i*.92,j*1.59)-.072)));
    course(bed,.113-bed,1.87,3.22,granite);
    course(.113,.064,1.754,3.131,trim);
    taper(.177,.231,1.754,3.131,1.639,3.013,granite);
    taper(.231,.338,1.639,3.013,1.587,2.962,trim);
    course(.338,1.496,1.587,2.962,granite);
    course(1.834,.036,1.555,2.923,0x908676);
    taper(1.87,1.913,1.555,2.923,1.394,2.814,trim);
    taper(1.913,1.987,1.394,2.814,1.251,2.689,granite);
    taper(1.987,2.031,1.251,2.689,1.219,2.654,trim);
    course(2.031,.0518,1.219,2.654,trim);
    course(2.0828,.114,1.1112,2.6035,low);
    contact(0,0,1.87,3.22,.177);
    contact(0,0,1.639,3.013,1.87);
    contact(0,0,1.394,2.814,2.197);
    block(0,1.598,1.493,.537,.235,.025,deep);
    block(0,1.598,1.509,.509,.207,.009,low);
    for(const s of [-1,1]){
      for(const j of [-1,1])rod([s*.225,1.598+j*.075,1.509],[s*.225,1.598+j*.075,1.522],.008,high);
    }
    for(const [j,w] of [.344,.429,.164].entries())block(0,1.647-j*.049,1.516,w,.007,.006,high);
    // Follow the right profile from the dock through the loin, barrel
    // and breast. No sphere seam across the shoulder or saddle region.
    sweep([[0,3.712,-.955,.086,.133],[0,3.721,-.892,.229,.244],[0,3.741,-.763,.312,.333],[0,3.783,-.591,.345,.405],[0,3.784,-.422,.323,.403],[0,3.765,-.266,.31,.342],[0,3.699,-.087,.348,.371],[0,3.658,.125,.382,.391],[0,3.631,.384,.38,.407],[0,3.665,.615,.346,.441],[0,3.681,.789,.302,.423],[0,3.67,.935,.224,.329],[0,3.665,1.024,.115,.207]],green,14);
    // Four separate load paths. Each cannon has a joint above the
    // pastern. The farther hind hoof is planted ahead of the near one.
    for(const s of [-1,1]){
      const x=.198*s,fore=.741-.045*s,rear=-.948+.124*s;
      sweep([[x*.71,3.923,.632,.147,.162],[x*.88,3.73,.739,.187,.194],[x,3.545,.782,.156,.172],[x,3.419,.753,.129,.151],[x,3.282,.725,.114,.131],[x,3.101,fore,.083,.086],[x,2.947,fore-.027,.072],[x,2.881,fore-.032,.083],[x,2.802,fore-.039,.057],[x,2.537,fore-.037,.052,.061],[x,2.443,fore-.023,.069],[x,2.326,fore+.021,.052],[x,2.273,fore+.048,.065]],green,9);
      sweep([[x*.543,3.986,-.629,.157],[x*.884,3.85,-.688,.206,.239],[x*.945,3.682,-.676,.207,.261],[x,3.503,-.658,.183,.236],[x,3.38,-.598,.133,.189],[x,3.204,-.673+.048*s,.116,.132],[x,3.002,rear+.11,.087,.109],[x,2.892,rear+.076,.086,.095],[x,2.789,rear+.049,.063],[x,2.526,rear+.014,.049,.067],[x,2.411,rear,.072],[x,2.343,rear+.016,.056],[x,2.281,rear+.039,.065]],green,10);
      for(const z of [fore,rear]){
        sweep([[x,2.194,z+.089,.091,.113],[x,2.224,z+.083,.089,.109],[x,2.273,z+.056,.074,.084],[x,2.307,z+.047,.059,.061]],low);
        sweep([[x,2.213,z+.186,.008],[x,2.26,z+.145,.013],[x,2.287,z+.127,.006]],high,5);
      }
    }
    sweep([[0,3.997,-.814,.073],[0,3.911,-.949,.095],[.005,3.681,-1.016,.102],[.029,3.384,-1.029,.111],[.011,3.083,-1.038,.098],[-.028,2.795,-1.075,.055],[-.047,2.648,-1.029,.017]],low,10);
    for(let j=-2;j<=2;j++){
      const a=j*.034;
      sweep([[a,3.924,-.945,.016],[a,3.713,-1.097,.025],[a+.035,3.337,-1.119,.031],[a+.021,3.082,-1.107,.024],[a-.019,2.756+.03*Math.abs(j),-1.076,.008]],j%2?deep:green,6);
    }
    // Withers, crest, jaw, rounded muzzle and swept-back ears.
    sweep([[0,3.734,.751,.303,.372],[0,3.912,.91,.295,.337],[0,4.081,1.032,.236,.278],[0,4.193,1.176,.181,.224],[0,4.297,1.342,.142,.167],[0,4.353,1.462,.139,.139]],green,12);
    sweep([[0,4.271,1.394,.104,.137],[0,4.312,1.481,.166,.193],[0,4.29,1.56,.181,.215],[0,4.214,1.689,.143,.161],[0,4.124,1.771,.098,.113],[0,4.063,1.853,.108,.1],[0,4.022,1.908,.114,.091],[0,3.987,1.969,.081,.063],[0,3.98,1.991,.041,.026]],green,12);
    sweep([[0,4.186,1.551,.118],[0,4.08,1.693,.09],[0,3.997,1.793,.073],[0,3.939,1.874,.073],[0,3.935,1.913,.053]],low,9);
    for(const s of [-1,1]){
      sweep([[s*.087,4.428,1.52,.069],[s*.127,4.489,1.486,.057,.075],[s*.174,4.552,1.446,.047,.051],[s*.197,4.618,1.42,.009]],green,8);
      sweep([[s*.133,4.48,1.537,.023],[s*.172,4.537,1.488,.026],[s*.189,4.589,1.446,.003]],deep,6);
      sweep([[s*.126,4.381,1.613,.025],[s*.147,4.355,1.66,.038],[s*.135,4.32,1.697,.014]],high,7);
      oval(s*.141,4.332,1.667,.019,.018,.029,deep,0,0,6);
      sweep([[s*.143,4.311,1.67,.008],[s*.162,4.238,1.61,.019],[s*.142,4.184,1.54,.008]],high,6);
      oval(s*.083,4.036,1.931,.022,.021,.037,deep,0,.46,6);
      sweep([[s*.104,4.01,1.917,.009],[s*.106,4.052,1.934,.014],[s*.08,4.07,1.954,.013],[s*.047,4.062,1.958,.008]],high,6);
      sweep([[s*.095,4.02,1.788,.006],[s*.104,3.98,1.85,.01],[s*.082,3.945,1.919,.007]],deep,5);
      // A slack chain passes around the neck and meets the bit below
      // the lip. Leave the open space between it and the throat.
      const chain=[[0,4.199,.783],[s*.164,4.145,.801],[s*.283,3.976,.922],[s*.305,3.872,1.095],[s*.265,3.817,1.361],[s*.191,3.816,1.601],[s*.115,3.861,1.753],[s*.055,3.94,1.852]];
      sweep(chain.map(q=>[...q,.009]),deep,6);
      for(let j=1;j<chain.length;j++){
        const q=chain[j-1],p=chain[j],at=t=>p.map((v,i)=>q[i]+(v-q[i])*t);
        for(let i=0;i<3;i++)beam(at((i+.2)/3),at((i+.63)/3),.012,high,.011,4);
      }
    }
    for(let i=0;i<7;i++){
      const f=i/6;
      sweep([[-.015,4.16+.305*f,.765+.641*f,.021],[.069,4.197+.25*f,.796+.529*f,.057],[.187-.075*f,4.106+.254*f,.813+.488*f,.047],[.246-.095*f,3.951+.297*f,.84+.43*f,.035],[.278-.103*f,3.856+.285*f,.866+.415*f,.006]],i%2?low:green,6);
    }
    for(let j=-2;j<=2;j++){
      const a=j*.027;
      sweep([[a,4.462,1.451,.017],[a+.007,4.486,1.539,.022],[a-.021,4.429,1.631,.02],[a-.009,4.373,1.682,.006]],j%2?low:high,6);
    }
    // The rider leans back from the pelvis. The neck grows directly
    // out of the shoulder section and supports the upturned head.
    sweep([[0,4.006,.285,.136,.129],[0,4.092,.31,.207,.147],[0,4.189,.321,.205,.159],[0,4.293,.303,.171,.127],[0,4.391,.272,.159,.121],[0,4.503,.244,.176,.127],[0,4.639,.213,.211,.142],[0,4.741,.191,.248,.145],[0,4.803,.175,.238,.121],[0,4.858,.16,.129,.097],[0,4.921,.149,.081,.084],[0,4.991,.127,.084,.077]],green,13);
    head(0,5.036,.134,.141,.021,-.737,green,deep,high,low,3);
    sweep([[0,5.003,.06,.127,.089],[0,5.083,.056,.135,.095],[0,5.148,.071,.103,.082],[0,5.1816,.079,.032,.035]],low,10);
    sweep([[0,4.233,.319,.19,.149],[0,4.253,.316,.195,.152],[0,4.273,.308,.189,.144]],low,12);
    g.face([[-.136,4.231,.453],[.133,4.231,.453],[.083,4.119,.536],[0,4.084,.556],[-.082,4.123,.535]],low);
    for(const s of [-1,1]){
      sweep([[s*.109,4.146,.307,.128],[s*.219,4.076,.38,.143],[s*.296,3.997,.49,.127],[s*.361,3.897,.60,.104],[s*.385,3.833,.629,.087],[s*.399,3.739,.597,.073],[s*.412,3.613,.581,.094],[s*.422,3.464,.593,.071],[s*.428,3.313,.621,.051],[s*.43,3.236,.643,.047]],green,10);
      sweep([[s*.433,3.211,.54,.042],[s*.437,3.195,.588,.061],[s*.457,3.164,.678,.065],[s*.48,3.118,.809,.053],[s*.488,3.109,.847,.024]],low);
      sweep([[s*.428,3.229,.626,.063],[s*.428,3.245,.628,.077],[s*.428,3.268,.629,.061]],high);
      sweep([[s*.157,4.766,.174,.092],[s*.247,4.736,.166,.11],[s*.317,4.674,.167,.091],[s*.406,4.619,.179,.081],[s*.5,4.555,.201,.063],[s*.567,4.53,.22,.056],[s*.641,4.505,.253,.068],[s*.734,4.474,.29,.057],[s*.839,4.461,.332,.037],[s*.89,4.456,.35,.034]],green,10);
      sweep([[s*.871,4.452,.34,.036],[s*.929,4.448,.363,.034,.061],[s*.965,4.456,.379,.027,.053]],green);
      for(let j=0;j<4;j++){
        const z=.326+j*.029,x=1.062-.009*Math.abs(2-j);
        sweep([[s*.948,4.451,z,.014],[s*1.001,4.459,z+(j-1)*.009,.012],[s*x,4.487,z+(j-1)*.015,.009]],high,6);
      }
      sweep([[s*.897,4.453,.395,.02],[s*.92,4.482,.439,.016],[s*.961,4.499,.46,.01]],green,6);
      sweep([[s*.079,4.882,.181,.013],[s*.139,4.797,.264,.012],[s*.116,4.739,.327,.011],[0,4.681,.362,.012]],low,6);
      for(const j of [-1,1]){
        const braid=[];
        for(let i=0;i<=13;i++)braid.push([s*(.122+.089*Math.sin(.142*i))+.008*j*Math.cos(1.88*i),5.036-.046*i,.145+.0145*i+.013*j*Math.sin(1.88*i),i===13?.004:.016]);
        sweep(braid,low,5);
      }
    }
    oval(0,4.646,.369,.034,.046,.017,high,0,0,6);
    // Two overlapping fans behind the head, a lower trail following
    // the back and the side drape visible from the rider's left.
    function feather(a,b,w,col){
      const row=(t,f,h)=>{
        const q=a.map((v,i)=>v+(b[i]-v)*t);
        return [q[0]+h,q[1]+w*f,q[2]-.5*w*f];
      };
      for(const s of [-1,1]){
        g.face([row(.63,0,.016),a,row(.62,s,.003),row(.91,.68*s,.002),b],col);
      }
    }
    for(const s of [-1,1])for(let i=0;i<7;i++){
      const t=i/6;
      feather([s*(.031+.089*t),5.153-.113*t,.112],[s*(.091+.109*t),4.868-.366*t,-.285+.128*t],.045,i%2?low:green);
      feather([s*(.045+.073*t),4.92-.294*t,.032],[s*(.171+.024*t),4.431-.309*t,-.29+.119*t],.049,i%2?green:low);
    }
    for(let j=0;j<5;j++)feather([.229,4.105,.259],[.378,3.89-.068*j,-.241+.061*j],.042,j%2?low:green);
  }else if(id==='boston-pratt-art'||id==='boston-pratt-science'){
    const art=id==='boston-pratt-art';
    frame(0,0,1.23);
    course(-.18,1.143,2.31,2.373,0xb7ab9c);
    course(.963,.116,1.897,2.18,dark);
    block(0,1.491,-.466,1.366,.82,1.106,bronze);
    block(0,2.168,-.853,1.721,2.184,.294,dark);
    contact(0,0,2.31,2.373,1.08);
    for(const s of [-1,1]){
      block(s*.957,1.773,-.276,.39,1.716,1.589,0xc8bba7);
      contact(s*.957,-.276,.39,1.589,2.631);
    }
    contact(0,-.132,1.611,1.713,3.67);
    if(art){
      egg(-.073,2.061,-.252,.532,.307,.496,bronze);
      rod([-.066,2.048,-.21],[-.221,3.001,-.301],.367,bronze,.412);
      bust(-.234,3.408,-.217,1.254,0,.191);
      for(const s of [-1,1]){
        const knee=[s*.234-.12,2.045,.463];
        rod([s*.271,2.041,-.273],knee,.274,bronze,.229);
        rod(knee,[s*.203+.307,1.181,.773],.238,bronze,.204);
        egg(s*.203+.307,1.165,.829,.223,.102,.232,light);
        for(let j=-1;j<2;j++)rod([knee[0]+.115*j,2.079,.645],[.291+s*.214+j*.167,1.164,.944],.037,dark,.067);
      }
      rod([-.487,2.958,-.228],[-.829,2.682,-.079],.16,bronze,.112);
      rod([-.829,2.682,-.079],[-.779,2.513,.487],.113,bronze,.071);
      palm([-.779,2.513,.487],[-.801,2.397,.563]);
      rod([-.936,2.832,.526],[-.683,2.177,.597],.016,light,.009);
      rod([.114,2.954,-.278],[.594,2.652,-.098],.145,bronze,.106);
      rod([.594,2.652,-.098],[.709,2.616,.426],.111,bronze,.063);
      egg(.749,2.638,.486,.358,.042,.258,light,-.105,.173);
      egg(.646,2.682,.549,.05,.012,.052,dark);
      for(let j=0;j<4;j++)egg(.724+j*.081,2.701-j*.009,.378,.037,.017,.033,bronze);
    }else{
      rod([0,1.869,-.295],[.056,2.999,-.319],.443,bronze,.413);
      egg(.032,2.131,.114,.53,.291,.561,bronze);
      for(let i=-4;i<=4;i++){
        const a=i*.107;
        rod([a,2.138,.489],[a-.281,1.158,.933-.016*i*i],.119,i%2?bronze:light,.141);
        rod([a,2.131,.587],[a-.213,1.187,.969-.016*i*i],.031,dark,.036);
      }
      bust(.041,3.418,-.334,1.19,0,0);
      egg(.037,3.562,-.419,.263,.204,.248,dark);
      for(const s of [-1,1]){
        rod([s*.172,3.602,-.343],[s*.367,2.872,-.162],.114,dark,.168);
        rod([s*.317,2.975,-.28],[s*.724,2.716,-.174],.178,bronze,.127);
      }
      rod([-.724,2.716,-.174],[-.81,2.564,.474],.139,bronze,.081);
      palm([-.81,2.564,.474],[-.843,2.43,.561]);
      rod([.724,2.716,-.174],[.847,2.738,.394],.125,bronze,.073);
      egg(.89,2.753,.412,.172,.05,.097,light);
      egg(.911,3.018,.391,.238,.238,.238,bronze);
      for(let j=0;j<12;j++){
        const t=j*Math.PI/6,u=t+Math.PI/6;
        rod([.911+.239*Math.cos(t),3.018+.237*Math.sin(t),.391],[.911+.239*Math.cos(u),3.018+.237*Math.sin(u),.391],.011,light);
      }
    }
  }else if(id==='boston-massacre-victory'){
    // Facing along the east-southeast walk. Scale inferred from the full elevation.
    frame(0,0,1.2);
    const stone=0xbcb5a6, rim=0xd3cdbf;
    const foot=Math.min(-.16,grade(0,-1.72)-.05);
    g.disk(0,-.32,foot,.21-foot,1.42,stone,1.42,28);
    block(0,.034,.84,2.14,.36,1.73,stone);
    g.post(0,-.32,1.42,.21);
    contact(0,.84,2.14,1.73,.22);
    for(const [y,h,r,t] of [[.17,.33,1.13,1.07],[.50,.14,1.07,.98],[.64,2.18,.98,.864],[2.82,.19,.94,.94],[3.01,4.23,.76,.55],[7.24,.08,.58,.58],[7.32,.42,.55,.53],[7.74,.75,.53,.012]]){
      g.disk(0,-.32,y,h,r,stone,t,24);
    }
    g.post(0,-.32,1.13,.50);
    g.post(0,-.32,1.07,.64);
    g.post(0,-.32,.98,3.01);
    for(let i=0;i<13;i++){
      const a=i*Math.PI*2/13;
      for(let j=0;j<3;j++)block(.55*Math.sin(a),7.515,.55*Math.cos(a)-.32,.035,.143,.028,rim,a,j*1.047);
    }
    for(const [y,w,h,c] of [[.40,1.68,.39,stone],[.66,1.79,.13,rim],[1.72,1.56,2,stone],[2.78,1.66,.13,rim],[2.94,1.84,.19,stone],[3.10,1.43,.14,dark]]){
      block(0,y,.89,w,h,1.08,c);
    }
    contact(0,.89,1.79,1.08,3.17);
    block(0,1.81,1.445,1.26,1.58,.055,dark);
    for(let i=-2;i<=2;i++){
      const a=i*.215;
      rod([a,1.38,1.486],[a+.075,1.71,1.486],.058,bronze,.042);
      egg(a+.075,1.76,1.49,.049,.061,.024,light);
      rod([a,1.62,1.503],[a-.16,1.94,1.503],.012,light);
    }
    for(const s of [-1,1]){
      rod([0,2.41,1.49],[s*.38,2.17,1.49],.026,light);
      for(let i=1;i<4;i++)block(s*.091*i,2,1.485,.031,.34,.03,bronze);
    }
    // Wind catches the robe behind the advanced knee.
    egg(-.29,3.24,1.25,.125,.082,.226,light);
    egg(.161,3.24,.82,.116,.08,.205);
    rod([-.29,3.28,1.19],[-.22,3.94,1.28],.094,bronze,.16);
    rod([-.22,3.94,1.28],[-.075,4.45,.91],.17,bronze,.23);
    rod([.16,3.29,.76],[.13,4.46,.91],.198,dark,.243);
    egg(.02,4.43,.91,.354,.329,.278);
    rod([.013,4.45,.91],[-.047,5.04,.91],.228,bronze,.34);
    for(let i=-3;i<=3;i++){
      const a=i*.089;
      rod([a,4.48,1.145-Math.abs(a)*.5],[a-.21,4.12,1.29-Math.abs(a)*.41],.039,light,.019);
      rod([a,4.44,.81],[a-.14,3.25,.58+Math.abs(a)],.064,bronze,.082);
      rod([a-.11,5.17,.995],[a+.146,4.61,1.097],.037,light,.014);
    }
    bust(-.06,5.421,.92,1.16,0,.11);
    egg(-.011,5.63,.84,.165,.152,.169,dark);
    for(let i=0;i<4;i++)egg(.081+i*.054,5.47-i*.13,.721,.096,.182,.119,bronze,.33);
    rod([-.301,5.105,.91],[-.723,5.35,.991],.143,bronze,.103);
    rod([-.723,5.35,.991],[-1.043,5.674,1.114],.106,light,.06);
    egg(-1.066,5.71,1.139,.092,.11,.078,light,-.55);
    for(let i=0;i<7;i++){
      const a=-1.145-.017*Math.min(3,i),y=5.662-i*.057;
      for(const s of [-1,1])rod([a+s*.022,y,1.14],[a+s*.022,y-.064,1.14],.009,light);
      rod([a-.022,y,1.14],[a+.022,y,1.14],.009,bronze);
    }
    rod([.23,5.041,.884],[.44,4.666,.942],.121,bronze,.095);
    rod([.44,4.666,.942],[.55,4.41,1.161],.1,bronze,.065);
    palm([.55,4.41,1.161],[.57,4.35,1.16]);
    rod([.38,3.22,1.19],[.868,6.155,1.09],.038,light);
    rod([.868,6.155,1.09],[.903,6.37,1.084],.065,light,.003);
    for(let i=0;i<3;i++)rod([.596,4.88+i*.104,1.11],[.985+.055*i,5.46+i*.19,.934],.102,i===1?light:bronze,.019);
    // Eagle leans out beyond the front edge.
    egg(.681,3.496,1.19,.183,.361,.205,bronze,.57);
    egg(.405,3.682,1.33,.117,.119,.129,light);
    rod([.36,3.695,1.38],[.228,3.647,1.41],.061,light,.012);
    for(let i=0;i<9;i++){
      rod([.674,3.48,1.205-i*.037],[1.02+i*.054,4.56-i*.084,1.25-i*.069],.091,i%2?bronze:dark,.026);
    }
  }else if(id==='boston-charles-eliot'){
    // OSM side vectors give a turn of about 17 degrees east of south.
    frame(0,0,.307);
    const seat=0xbdbdb5, pillar=0xb5b6af, cut=0x535650;
    const low=Math.min(-.12,grade(.91,.91)-.04,grade(-.91,-.91)-.04,grade(.91,-.91)-.04,grade(-.91,.91)-.04);
    course(low,.29-low,1.62,1.62,0x908f87);
    course(.29,.04,1.77,1.77,0x777a74);
    course(.33,.145,1.94,1.94,seat);
    course(.475,.023,.91,.91,0x92938b);
    course(.498,2.002,.86,.86,pillar);
    contact(0,0,1.94,1.94,.475);
    contact(0,0,.86,.86,2.5);
    const alphabet={
      A:['00042420','0121'],B:['00041423221202','12211000'],C:['2404011020'],
      D:['00041423211000'],E:['24040020','0212'],H:['0004','2024','0222'],
      I:['0424','1410','0020'],L:['040020'],O:['10010314232110'],
      R:['0004242202','1220'],S:['240402222000'],T:['0424','1410'],U:['0400112024']
    };
    function engrave(word,h,k){
      for(let i=0;i<word.length;i++){
        const a=(i-(word.length-1)/2)*3.45*k-k;
        for(const path of alphabet[word[i]]||[]){
          const pt=j=>[a+Number(path[j])*k,h+Number(path[j+1])*k,.431];
          for(let j=2;j<path.length;j+=2)rod(pt(j-2),pt(j),.0023,cut);
        }
      }
    }
    engrave('CHARLES ELIOT',2.063,.0137);
    engrave('BLUE HILLS',1.413,.012);
    for(let side=0;side<4;side++){
      frame(0,0,.307+side*Math.PI/2);
      for(const [y,w] of [[2.18,.23],[1.96,.18],[1.86,.51],[1.765,.62],[1.69,.36],[1.35,.38],[1.284,.295],[1.147,.245],[1.092,.42]]){
        for(let j=-1;j<=1;j++)block(j*w*.333,y,.4308,w*.282,.008,.002,0x858781);
      }
      block(.439,.405,.702,.004,.139,.525,0x92928c);
    }
  }else if(id==='boston-embrace'){
    if(store)freedomPlaza(g);
    // Upper sleeve runs across the NW-SE viewing axis in the plaza image.
    frame(0,0,.99);
    const copper=0x714636, burnish=0x966246, shadow=0x4d3128;
    function limb(points,c){
      for(let i=1;i<points.length;i++){
        const [a,h,b,r]=points[i-1],[u,k,v,s]=points[i];
        const n=s<.3?8:16;
        // Subtle swelling along the forearm. Keep the measured elbow and cuff ends.
        if(r>.46&&s>.46&&Math.hypot(u-a,k-h,v-b)>1.42){
          const mid=[(a+u)/2,(h+k)/2,(b+v)/2],bulge=(r+s)*.563;
          beam([a,h,b],mid,r,c,bulge,n);
          beam(mid,[u,k,v],bulge,c,s,n);
        }else beam([a,h,b],[u,k,v],r,c,s,n);
        if(i<points.length-1)oval(u,k,v,s,s,s,c,0,0,s<.3?7:12);
        else if(s<.2)oval(u,k,v,s,s,s,c,0,0,7);
      }
    }
    // Front elbow bears weight. Fingers extend beneath the upper cuff.
    const left=grade(-2.58,1.5),right=grade(2.43,-1.61);
    limb([[-2.38,4.49,.98,.69],[-2.78,3.25,1.17,.73],[-2.58,left+.71,1.5,.79],[-1.58,1.88,1.97,.85],[-.58,3.09,2.26,.54]],copper);
    oval(.08,3.49,2.29,1.12,.82,.315,copper,.42,-.09,14);
    for(let j=0;j<4;j++){
      const h=3.02+j*.355,u=1.9+.37*Math.sin(j*1.27);
      limb([[.48,h,2.341,.204],[1.24,h+.145,2.32,.174],[u,h+.21-j*.059,2.111,.13],[u+.166,h+.19-j*.056,1.943,.086]],j%2?burnish:copper);
    }
    limb([[-.69,3.31,2.35,.241],[-.29,4.04,2.195,.192],[.32,4.32,2.06,.128]],burnish);
    // Jacket sleeve arches over a gap. A separate line marks the cuff.
    limb([[-2.35,4.43,-.48,.77],[-2.69,4.506,.926,.903],[-1.53,4.859,1.51,.923],[.87,5.38,1.65,.708]],copper);
    beam([.71,5.349,1.64],[.87,5.38,1.65],.743,shadow,.744,18);
    beam([.83,5.376,1.648],[.88,5.385,1.65],.749,burnish,.745,18);
    // Dark centres on the three sleeve buttons and a smaller stud
    // beyond the cuff. Follow the rising sleeve and its changing radius.
    for(const [x,y,z,r] of [[-.92,4.69,2.34,.133],[-.446,4.84,2.366,.13],
      [.028,4.99,2.351,.124],[1.195,5.34,2.115,.092]]){
      beam([x,y,z-.125],[x,y,z+.045],r,shadow,r,12);
      beam([x,y,z+.045],[x,y,z+.073],r,0xb17a4d,r*.84,12);
      beam([x,y,z+.073],[x,y,z+.078],r*.58,copper,r*.58,12);
    }
    limb([[.84,5.39,1.65,.61],[1.69,5.387,1.362,.63],[2.501,4.97,.955,.496],[2.796,4.419,.746,.44]],copper);
    for(let i=0;i<4;i++){
      const z=.041+i*.308;
      limb([[2.59,4.7,z,.18],[2.963,4.14,z+.18,.163],[3.042,3.48+.091*i,z+.265,.104]],burnish);
    }
    limb([[2.08,5.11,1.54,.244],[2.4,4.83,1.94,.202],[2.48,4.368,1.99,.11]],burnish);
    // Reverse: bare forearm crosses diagonally over the opposite sleeve.
    limb([[2.86,4.22,.662,.72],[2.97,3.089,-.29,.81],[2.43,right+.791,-1.61,.865],[1.61,1.59,-2.107,.826],[-.55,3.35,-2.446,.49]],copper);
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9;
      egg(-.388+.353*Math.cos(a),3.217+.412*Math.cos(a),-2.42+.55*Math.sin(a),.105,.104,.105,0xd19756);
    }
    oval(-1.365,3.998,-2.329,1.183,.74,.313,copper,-.784,0,13);
    for(let i=0;i<4;i++){
      const u=-2.201+i*.28,h=3.862+i*.234;
      limb([[u,h,-2.295,.195],[u-.439,h+.599,-2.14,.168],[u-.621,h+1.005,-1.741,.138],[u-.61,h+1.197,-1.472,.08]],burnish);
    }
    limb([[-.931,4.019,-2.471,.224],[-.822,4.512,-2.533,.195],[-.924,4.83,-2.361,.153],[-1.182,5.001,-2.168,.113]],burnish);
    limb([[-2.414,4.56,.011,.679],[-2.288,4.668,-1.334,.76],[-.985,5.047,-1.54,.862],[1.723,4.85,-1.535,.824],[2.481,4.285,-.965,.717],[2.835,3.418,.517,.639]],copper);
    beam([2.77,3.562,.263],[2.835,3.418,.517],.689,shadow,.679,16);
    oval(2.543,2.958,1.022,.442,.599,.877,copper,0,.58,12);
    for(let i=0;i<4;i++)limb([[2.61,2.48+i*.275,1.283,.164],[2.154,2.317+i*.254,1.72,.139],[1.42+i*.112,2.16+i*.23,1.79,.101]],copper);
    limb([[2.674,2.797,-.92,.757],[.348,1.659,-1.41,.644],[-1.797,1.035,-.26,.599],[-2.58,1.42,1.287,.67]],shadow);
    contact(-2.55,1.51,1.65,1.88,3.9);
    contact(2.43,-1.61,1.91,1.93,3.52);
    contact(-1.01,-.34,2.81,1.4,2.28,.49);
    contact(1.18,-1.77,1.79,1.81,2.67);
    contact(-1.49,1.931,1.33,1.63,2.54);
  }else if(id==='boston-angell'){
    frame(0,0,.272);
    const granite=0xa89c8d, trim=0xbdb3a5, gold=0xc59733;
    const foot=Math.min(-.16,grade(0,1.98)-.08,grade(0,-1.98)-.08);
    for(const [y,h,r,q,c] of [
      [foot,1.08-foot,2.01,1.92,0x594d45],[1.08,.08,1.92,1.89,trim],
      [1.16,.69,1.217,1.217,granite],[1.85,.119,1.23,1.19,trim],
      [1.969,.331,1.021,1.021,granite],[2.3,.21,1.156,1.156,trim],
      [2.51,.27,.995,.976,granite],[2.78,.098,1.039,1.019,trim],
      [2.878,2.57,.96,.859,granite],[5.448,.109,.915,.915,trim],
      [5.557,.317,.862,.91,granite],[5.874,.161,.91,1.093,trim],
      [6.035,.57,1.093,1.093,granite],[6.605,.092,1.118,1.118,trim],
      [6.697,10.489,.361,.161,0x908a80],[17.186,.104,.2,.2,gold]
    ])g.disk(0,0,y,h,r,c,q,24);
    g.post(0,0,2.01,1.16);
    g.post(0,0,1.25,6.7);
    for(let i=0;i<24;i++){
      frame(0,0,.272+i*Math.PI/12);
      for(const s of [-1,1])egg(s*.082,6.293,1.091,.064,.235,.06,trim,s*.431);
      egg(0,6.241,1.141,.064,.11,.042,0x817568);
      if(i%6===0){
        egg(0,1.553,1.325,.261,.312,.211,trim);
        for(let j=-2;j<=2;j++)egg(.119*j,1.738-.034*j*j,1.361,.082,.159,.131,granite,-j*.339);
        for(const s of [-1,1]){
          egg(s*.097,1.615,1.491,.042,.029,.023,dark);
          egg(s*.081,1.482,1.531,.093,.074,.08,trim);
        }
        egg(0,1.379,1.521,.083,.073,.041,seam);
      }else if(i%6!==1&&i%6!==5){
        block(0,1.512,1.221,.311,.49,.035,0x393a36);
        for(let j=0;j<5;j++)block(0,1.362+j*.071,1.242,.261,.009,.006,0x817668);
      }
    }
    frame(0,0,.272);
    egg(0,17.405,0,.157,.157,.157,gold);
    egg(0,17.703,0,.132,.261,.136,gold);
    egg(.021,17.921,.081,.091,.093,.121,0xe3bc61);
    rod([.027,17.92,.161],[.124,17.88,.233],.041,gold,.004);
    for(const s of [-1,1])for(let i=0;i<6;i++){
      rod([s*.081,17.635,.004],[s*(.332+.037*i),18.267-.075*i,-.059],.063,gold,.009);
    }
  }else if(id==='boston-cy-young'){
    frame(0,0,-1.14);
    const foot=Math.min(-.11,grade(-.73,0)-.04,grade(.73,0)-.04);
    course(foot,.205-foot,1.51,.713,0x77746d);
    course(.205,.04,1.38,.625,dark);
    contact(0,0,1.51,.713,1.88);
    // Rear heel sits back, left knee flexed beneath the glove.
    for(const s of [-1,1]){
      const a=s*.41,z=.094*s;
      egg(a,.291,z,.086,.061,.179,dark);
      for(let i=0;i<4;i++)block(a,.349,z+i*.018,.094,.011,.011,light,.21*s);
      rod([a,.328,z],[a*.947,.86,z+.071],.064,bronze,.095);
      egg(a*.955,.797,z+.061,.099,.139,.096);
      rod([a*.947,.83,z+.071],[s*.19,1.274,-.202],.121,bronze,.17);
      for(let i=0;i<3;i++)egg(a*.922,.893+.041*i,z+.061,.136,.038,.131,dark,s*.089*i);
      rod([a+.083*s,.402,z],[a*.947+.094*s,.78,z+.071],.01,light);
    }
    egg(.006,1.236,-.182,.334,.21,.234,bronze,-.095);
    egg(.017,1.344,-.062,.313,.069,.224,dark,0,.72);
    rod([.001,1.32,-.119],[.068,1.565,.354],.261,bronze,.292);
    egg(.076,1.578,.287,.422,.207,.237,bronze,-.23,.677);
    for(let i=-2;i<=2;i++)rod([i*.095,1.265,.072],[.064+i*.111,1.447,.443],.024,i%2?light:dark,.012);
    bust(.159,1.663,.632,.823,0,0);
    egg(.149,1.774,.632,.154,.089,.165,dark);
    egg(.15,1.772,.799,.151,.018,.112,light,0,.149);
    egg(.146,1.863,.625,.021,.017,.022,light);
    for(const s of [-1,1])rod([.15,1.854,.63],[.148+.115*s,1.787,.722],.007,light);
    rod([.384,1.495,.305],[.54,1.248,.385],.134,bronze,.107);
    rod([.54,1.248,.385],[.372,.995,.286],.089,light,.054);
    egg(.348,.957,.263,.138,.091,.111,dark,-.399);
    for(let i=0;i<4;i++)rod([.279+.043*i,.981,.326],[.222+.044*i,.874+.015*i,.275],.026,bronze,.018);
    rod([-.278,1.643,.268],[-.478,1.624,-.118],.137,bronze,.088);
    rod([-.478,1.624,-.118],[-.231,1.36,-.422],.088,bronze,.057);
    egg(-.174,1.34,-.43,.069,.065,.059,light);
    for(let i=0;i<4;i++)rod([-.226,1.379-i*.023,-.44],[-.145,1.394-i*.027,-.476],.013,dark);
  }else if(id==='boston-brewer'){
    const patina=0x49473d, edge=0x70644e, rock=0xc5b99f;
    // The upper dish is ribbed radially. Eight small pendant bosses hang
    // under the larger dish, on the axes between the seated figures.
    for(let i=0;i<32;i++){
      frame(0,0,i*Math.PI/16);
      rod([0,5.687,.562],[0,6.016,1.223],.032,edge,.058);
      if(i%4===0){
        rod([0,3.261,1.106],[0,3.689,2.094],.043,edge,.071);
        egg(0,3.593,1.982,.077,.123,.077,patina);
      }
    }
    frame();
    // Octagonal coping with open centre. No solid cylinder across the bowls.
    g.disk(0,0,-.16,.39,4.15,rock,4.15,8);
    g.disk(0,0,.23,.067,3.85,0x526465,3.85,8);
    for(let i=0;i<8;i++){
      frame(0,0,Math.PI*(i+.5)/4);
      block(0,.371,3.746,3.12,.387,.331,rock);
      contact(0,3.746,3.12,.34,.565);
      block(0,3.933,1.995,1.702,.134,.149,edge);
      egg(0,3.673,1.846,.154,.186,.136,light);
      rod([0,3.68,1.87],[0,3.614,2.04],.077,dark,.043);
      for(const s of [-1,1])rod([s*.036,4.02,1.994],[s*.339,4.155,1.967],.065,patina,.009);
    }
    frame();
    g.post(0,0,3.69,.57);
    g.post(0,0,1.96,3.98);
    for(const [y,h,r,t,c,n] of [
      [.28,.653,1.58,1.58,rock,8],[.933,.087,1.61,1.61,edge,8],
      [1.02,1.16,1.083,.868,patina,12],[2.18,.69,.733,.658,patina,12],
      [2.87,.143,.819,.819,edge,16],[3.013,.286,.719,1.153,patina,16],
      [3.299,.426,1.153,2.114,patina,8],[3.725,.249,2.114,2.163,patina,8],
      [3.974,.112,.723,.66,edge,16],[4.086,1.419,.342,.249,patina,14],
      [5.505,.21,.238,.589,edge,16],[5.715,.318,.589,1.251,patina,24],
      [6.033,.116,1.251,1.298,edge,24],[6.149,.214,.221,.102,patina,12],
      [6.363,.337,.124,.011,edge,12]
    ])g.disk(0,0,y,h,r,c,t,n);
    // Moreau's group. Separate seated gestures below and four standing
    // children above. Keep the original pool, plumbing and dish elevations.
    const {sin,cos,PI}=Math, skin=0x675947, glint=0x84735b,shade=0x39342c;
    // Horizontal rings with centre, radii, and optional fluted or scalloped edge.
    const rings=(rows,c,n=9,ripple=0)=>{
      g.grid(n,rows.length-1,(u,v)=>{
        const [x,y,z,w,d]=rows[Math.round(v*(rows.length-1))],a=2*PI*u;
        const k=1+ripple*(cos(5*a+2*v)+.4*sin(3*a-2*v));
        return [x+w*sin(a)*k,y+ripple*.079*sin(3*a+v*4),z+d*cos(a)*k];
      },c);
    };
    // Sweep a varying profile through the elbow, wrist and fingertips or
    // down the calf to a flattened, forward-pointing foot.
    const model=(rows,col=skin,n=7)=>{
      const last=rows.length-1;
      const axes=rows.map((p,i)=>{
        const a=rows[Math.max(i-1,0)],b=rows[Math.min(i+1,last)];
        const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
        const r=new T.Vector3(1,0,0).cross(d).normalize();
        return [d.clone().cross(r),r];
      });
      g.grid(n,last,(u,v)=>{
        const i=Math.round(v*last),[x,y,z,w,h=w]=rows[i],[a,b]=axes[i];
        const f=cos(u*2*PI)*w,k=-sin(u*2*PI)*h;
        return [x+a.x*f+b.x*k,y+a.y*f+b.y*k,z+a.z*f+b.z*k];
      },col);
    };
    function head(x,y,z,k,turn,tilt,hair,beard=false){
      const pt=(a,h,b)=>{
        const X=a*cos(tilt)-h*sin(tilt),Y=a*sin(tilt)+h*cos(tilt);
        return [x+k*(X*cos(turn)+b*sin(turn)),y+k*Y,z+k*(b*cos(turn)-X*sin(turn))];
      };
      const profile=[[-.17,.035,.05,.061],[-.132,.089,.104,.032],[-.038,.133,.133,.012],
        [.056,.135,.144,0],[.125,.113,.117,-.013],[.17,.014,.016,-.018]];
      g.grid(10,5,(u,v)=>{
        const [h,w,d,b]=profile[Math.round(v*5)],a=u*PI*2;
        return pt(w*sin(a),h,b+d*cos(a));
      },skin);
      for(const s of [-1,1]){
        g.face([pt(s*.015,.032,.15),pt(s*.103,.047,.102),pt(s*.074,.01,.137),pt(s*.023,.011,.149)],shade);
        g.face([pt(s*.015,.032,.15),pt(s*.103,.047,.102),pt(s*.064,.068,.138)],glint);
        g.face([pt(s*.026,-.049,.139),pt(0,-.043,.193),pt(0,.041,.147)],s>0?edge:glint);
      }
      g.face([pt(-.049,-.079,.139),pt(.002,-.071,.154),pt(.048,-.077,.139),pt(.002,-.095,.151)],shade);
      // Swept waves with a changing hairline at the temples.
      g.grid(15,4,(u,v)=>{
        const a=2*PI*u+.64*v,h=.116*cos(a)+.016*sin(5*a)-.028;
        const r=(.167+.013*sin(7*a-6*v))*cos(PI*.5*v);
        return pt(r*sin(a),h+(.211-h)*sin(v*PI*.5),r*cos(a)-.02);
      },hair);
      if(beard)g.grid(14,4,(u,v)=>{
        const a=(u-.5)*PI;
        return pt(.136*sin(a)*(1-.83*v),-.042-.267*v+.017*sin(7*a)*v,.031+.118*cos(a)+.09*v+.02*sin(7*a+v));
      },shade);
    }
    for(let i=0;i<4;i++){
      frame(0,0,i*PI/2+.39);
      const s=i%2?1:-1, a=[.046,-.085,-.095,.123][i], w=i%2?.318:.273;
      // Projecting seat carries the full foot, not just the heel.
      block(0,.914,1.534,.979,.218,.826,patina);
      // Each bronze seat projects over a granite pier with a battered
      // shoulder. Carry the projection down through the water plane.
      block(0,.406,1.524,.97,.25,.834,rock);
      const foot=[[-.485,1.107],[.485,1.107],[.485,1.941],[-.485,1.941]];
      const neck=foot.map(([x,z])=>[x*.91,1.524+(z-1.524)*.87]);
      for(let j=0;j<4;j++){
        const k=(j+1)%4;
        const at=([x,z],y)=>[x,y,z];
        g.face([at(foot[j],.531),at(neck[j],.625),
          at(neck[k],.625),at(foot[k],.531)],0xd6cbb3);
      }
      block(0,.715,1.524,.883,.18,.726,rock);
      block(0,.804,1.524,.959,.027,.794,shade);
      contact(0,1.524,.98,.84,1.024);
      rings([[0,1.021,1.16,.26,.285],[0,1.155,1.179,.33,.312],[0,1.31,1.144,.283,.283],
        [a*.45,1.55,1.088,.223,.214],[a*.61,1.704,1.064,.219,.206],[a*.83,1.881,1.03,w*.87,.238],
        [a,2.024,1.014,w,.23],[a,2.116,1.028,w*.83,.171],[a,2.192,1.044,.105,.093],
        [a,2.327,1.059,.091,.098]],skin,11);
      const tx=a+[.067,-.061,-.055,.056][i];
      head(tx,2.426,1.088,1.07,[-.73,.48,-.65,.54][i],[.135,.21,.21,-.148][i],i===3?edge:shade,i===1);
      if(i!==1){
        rings([[tx,2.386,.98,.087,.08],[tx,2.506,.943,.123,.112],[tx,2.597,.957,.079,.088],
          [tx,2.632,.968,.012,.014]],dark,10,.128);
        g.face([[tx-.16,2.524,1.12],[tx-.015,2.669,1.106],[tx+.163,2.55,1.113],[tx,2.593,1.192]],edge);
      }
      const left=[
        [[-.394,1.783,1.163],[-.419,1.382,1.287],[-.433,1.205,1.331]],
        [[-.482,1.736,1.195],[-.366,1.64,1.495],[-.202,1.618,1.581]],
        [[-.456,1.826,1.211],[-.319,2.172,1.318],[-.251,2.343,1.263]],
        [[-.438,1.783,1.265],[-.334,1.596,1.477],[-.196,1.544,1.585]]
      ][i],right=[
        [[.412,1.821,1.207],[.316,1.646,1.509],[.169,1.612,1.598]],
        [[.423,1.785,1.136],[.43,1.423,1.261],[.404,1.254,1.325]],
        [[.392,1.731,1.219],[.269,1.644,1.531],[.106,1.61,1.611]],
        [[.536,1.724,1.237],[.347,2.089,1.257],[.227,2.214,1.171]]
      ][i];
      for(const j of [-1,1]){
        const [el,wr,tip]=j<0?left:right, shoulder=[a+j*w*.78,2.024,1.037];
        const mix=(p,q,t)=>p.map((b,k)=>b+(q[k]-b)*t);
        model([[a+j*w*.5,2.088,1.024,.08],[...shoulder,.124],
          [...mix(shoulder,el,.36),.11],[...el,.085],[...mix(el,wr,.28),.089],
          [...wr,.048],[...mix(wr,tip,.55),.063,.036],[...tip,.047,.018],
          [...mix(wr,tip,1.09),.008,.008]]);
        const lift=j===s, k=lift?1.534:1.391, b=lift?1.52:1.583;
        const knee=j*(i===3?.217:.157),fx=lift?-.126*s:-.303*s;
        model([[j*.149,1.276,1.12,.177],[j*.179,k-.069,1.369,.16],[knee,k,b,.141],
          [knee*.72+fx*.28,k-.118,b+.083,.114],[(knee+fx)/2,1.247,1.691,.112],
          [fx,1.112,1.798,.063],[fx,1.077,1.862,.083,.055],
          [fx-.029*s,1.063,1.978,.084,.038],[fx-.049*s,1.061,2.022,.011,.011]],skin);
      }
      // A single folded surface from the hip, across the lap, down the
      // shins and back onto the seat. One knee parts the cloth on the youth.
      const cloth=[[.004,1.421,1.003,.316,.006],[.018,1.485,1.224,.342,.048],
        [.021,1.602,1.477,.329,.068],[.046,1.538,1.627,.324,.059],
        [.116,1.351,1.738,.301,.102],[.157,1.164,1.849,.289,.104],
        [.166,1.057,1.906,.278,.053],[.171,1.028,1.917,.268,.019]];
      g.grid(21,7,(u,v)=>{
        const [dx,y,z,b,d]=cloth[Math.round(v*7)],r=2*u-1;
        const fold=.026*sin(34*u+v*4+.5*sin(19*u+v*3))+.011*cos(14*u-v*6);
        const pull=i===3?.178*Math.sin(v*PI)*Math.max(0,r+.18):0;
        return [s*(b*r-dx-pull),y+(1-v)*(.079*r-.237*r*r+fold)+d*sin(r*PI),
          z-.136*r*r+v*(fold-.036*cos(r*PI*1.54))-pull*.61];
      },i%2?bronze:patina);
      for(const j of [-1,1])g.grid(8,4,(u,v)=>{
        const a=u*PI*.56;
        return [j*(.344-.058*v+.028*sin(u*17+2*v))*cos(a*.37),
          1.05+v*(.374+.134*u)+.021*sin(3*a),1.007+u*.539+.071*sin(v*PI)];
      },bronze);
      // Standing children on the upper pedestal. A gathered tunic on one
      // pair, a tied short wrap on the other, with alternating weight.
      const t=i%2?1:-1;
      for(const j of [-1,1]){
        const bend=j===s;
        model([[j*.102,4.548,.439,.086],[j*.099,4.381,bend?.603:.449,.081],
          [j*.083,4.277,bend?.572:.444,.066],[j*.079,4.156,.472,.042],
          [j*.082,4.116,.533,.057,.036],[j*.105,4.113,.61,.011,.012]],bronze,6);
        const e=j*.258;
        model([[j*.124,4.853,.457,.074],[j*.194,4.796,.469,.068],[e,4.654,.494,.052],
          [e+j*.063,4.551,.523,.045],[e+j*.084,4.517,.54,.028],[e+j*.084,4.481,.536,.009]],skin,6);
      }
      rings([[0,4.442,.441,.153,.127],[0,4.558,.459,.185,.158],[.026*t,4.685,.49,.173,.183],
        [.036*t,4.813,.451,.198,.147],[.048*t,4.884,.441,.154,.121],[.063*t,4.953,.443,.082,.096]],skin,9);
      rings([[0,i%2?4.362:4.45,.455,.226,.205],[.014*t,4.542,.472,.204,.19],
        [.022*t,4.593,.481,.213,.183],[.028*t,4.638,.489,.18,.19]],edge,14,.114);
      if(i%2)g.grid(9,3,(u,v)=>[(u-.5)*.326+.072*v*t,4.56+.326*v+.032*sin(7*u),
        .674-.107*(2*u-1)**2-.102*v+.017*cos(13*u+v)],bronze);
      head(.084*t,5.054,.471,.879,t*.364,-.154*t,dark);
    }
  }else if(id==='boston-westland'){
    // The piers face each other across Westland Avenue. All eight
    // masks survive in reproduction, but only the outer faces have troughs.
    const marble=0xd6bfb3,pink=0xc1a59a,ash=0xa78e84,high=0xe3cfc1;
    const metal=0x446859,green=0x718d76,deep=0x26483f;
    const {sin,cos,PI}=Math;
    for(const s of [-1,1]){
      const u=-1.447*s,v=7.296*s;
      frame();
      const base=grade(u,v);
      frame(u,v,-.196);
      const low=Math.min(-.18,...[-1.21,1.21].flatMap(a=>[-1.21,1.21].map(b=>grade(a,b)-base-.055)));
      let last=low;
      for(const [h,w,c] of [
        [.14,2.44,ash],[.245,2.38,pink],[.32,2.23,marble],[.39,2.12,pink],
        [.9,2.04,marble],[.914,2.035,ash],[1.41,2.04,marble],[1.46,2.15,pink],
        [1.59,2.27,high],[1.68,2.21,marble],[1.76,1.95,ash],[2.41,1.87,marble],
        [2.5,2.01,pink],[2.58,2.11,high],[2.685,1.95,marble],
        [5.715,1.51,marble],[5.79,2.08,ash],[5.94,2.22,marble],[6,2.27,high],
        [6.078,2.08,ash],[6.476,2.045,deep],[6.565,2.16,pink],[6.685,2.28,marble],
        [6.78,2.48,high],[6.84,2.37,pink],[6.92,2.19,marble],[6.99,1.89,pink],[7.05,1.64,marble]
      ]){
        course(base+last,h-last,w,w,c);last=h;
      }
      contact(0,0,2.44,2.44,base+7.05);
      // Broad stone lid above the projecting water bowl.
      const lip=[[.12,.627],[.23,.689],[.65,.605],[.91,.72],[1.08,.77],[1.16,.78],[1.19,.705],[1.205,0]];
      const trough=(t,j)=>{
        const [h,r]=lip[j];
        return [sin(t)*r,base+h,s*(.99+cos(t)*r*1.08)];
      };
      block(0,base+.06,1.23*s,1.28,.31,.49,pink);
      for(let j=1;j<lip.length;j++)
        g.grid(12,1,(a,b)=>trough(PI*(a-.5),j-1+b),[0,pink,ash,pink,marble,high,ash,pink][j]);
      contact(0,1.37*s,1.41,.84,base+1.205);
      for(let side=0;side<4;side++){
        frame(u,v,-.196+side*PI/2);
        // One Ionic corner per quarter turn, two volutes on each face.
        const ring=(y,h,r,top,c)=>g.disk(.772,.772,base+y,h,r,c,top,10);
        ring(2.68,.09,.243,.243,pink);
        ring(2.77,.108,.233,.178,high);
        for(let i=0;i<5;i++){
          const h=2.878+.489*i,r=.178-.004*i;
          ring(h,.479,r,r-.004,i%2?0xd3bbae:marble);
          ring(h+.479,.01,r-.004,r-.004,ash);
        }
        ring(5.323,.083,.159,.228,pink);
        ring(5.406,.19,.231,.245,marble);
        block(.772,base+5.656,.772,.526,.12,.526,high);
        const relief=(pts,col)=>g.face(pts.map(([x,y,z])=>[x,base+y,z]),col);
        const boss=(x,y,z,w,h,d,col,n=9)=>{
          const p=i=>[x+w*cos(2*PI*i/n),y+h*sin(2*PI*i/n),z];
          for(let i=0;i<n;i++)relief([p(i),p(i+1),[x,y,z+d]],col);
        };
        for(const sign of [-1,1]){
          boss(.772+sign*.127,5.513,1.006,.109,.104,.052,pink);
          boss(.772+sign*.127,5.513,1.04,.072,.069,.04,high);
          boss(sign*.487,2.325,.937,.088,.089,.061,pink,8);
          boss(sign*.487,2.325,.974,.052,.053,.054,high,8);
        }
        // Wreath, ribbon tails and the open scrolls of the frieze.
        for(let j=0;j<18;j++){
          const leaf=(i,r,z)=>[r*sin(i*PI/9),4.81+1.21*r*cos(i*PI/9),z];
          relief([leaf(j-.92,.30,.758),leaf(j,.36,.767),leaf(j+.86,.317,.759),leaf(j,.27,.818)],j%2?pink:0xbfa192);
        }
        for(const sign of [-1,1])
          relief([[0,4.45,.81],[sign*.116,4.46,.796],[sign*.205,4.146,.792],[sign*.093,4.224,.787]],pink);
        for(let j=-5;j<=5;j++){
          const a=j*.183;
          block(a,base+6.61,1.156,.095,.099,.097,high);
          for(const sign of [-1,1])
            relief([[a,6.11,1.03],[a+.083*sign,6.307,1.064],[a+.066*sign,6.43,1.034],[a,6.314,1.074]],j%2?green:metal);
        }
        // Backlit mane, paired ears, eye sockets, cheek pads and spout.
        for(let j=0;j<16;j++){
          const p=(i,r,z)=>[r*sin(i*PI/8),2.076+r*1.15*cos(i*PI/8),z];
          relief([p(j-.9,.188,.938),p(j,.251,1.008),p(j+.85,.189,.94),p(j,.11,1.16)],j%2?metal:deep);
        }
        egg(0,base+2.094,1.071,.161,.187,.117,metal);
        for(const sign of [-1,1]){
          boss(sign*.143,2.215,1.095,.051,.069,.056,green);
          boss(sign*.074,2.133,1.177,.055,.024,.021,deep);
          boss(sign*.063,2.004,1.166,.078,.068,.074,green);
          relief([[0,2.139,1.189],[.138*sign,2.177,1.12],[.127*sign,2.207,1.14],[0,2.183,1.218]],green);
        }
        boss(0,2.064,1.213,.063,.049,.049,deep);
        boss(0,1.938,1.183,.065,.067,.053,metal);
        boss(0,1.938,1.221,.037,.036,.029,0x1f302a);
      }
    }
  }else if(id==='boston-storrow'){
    const pink=0xb29a8b, incised=0x5c514e;
    const low=Math.min(-.12,grade(3.23,0)-.06,grade(-3.23,0)-.06,grade(0,-3.23)-.06,grade(0,3.23)-.06);
    g.disk(0,0,low,.343-low,3.258,pink,3.258,48);
    g.disk(0,0,.343,.032,3.258,0xc1a99c,3.226,48);
    g.post(0,0,3.258,.375);
    // Stone joints, inset edge and engraved river banks.
    for(let i=0;i<48;i++){
      const a=i*Math.PI/24,b=a+Math.PI/24;
      const p=(r,t)=>[r*Math.cos(t),.377,r*Math.sin(t)];
      rod(p(2.73,a),p(2.73,b),.009,incised);
      if(i%6===0)rod(p(.77,a),p(3.216,a),.009,incised);
    }
    const bank=[[-2.51,1.02],[-2.05,.91],[-1.89,.727],[-1.23,.59],[-.81,.48],[-.43,.091],[.13,-.234],[.84,-.626],[1.32,-.83],[1.51,-1.105],[1.85,-1.143],[2.164,-1.55]];
    for(let j=1;j<bank.length;j++){
      const [a,b]=bank[j-1],[u,v]=bank[j];
      for(const z of [-.189,-.152,0,.042])rod([a,.379,b+z],[u,.379,v+z],.009,incised);
      for(let k=0;k<7;k++){
        const x=a+(u-a)*k/7,z=b+(v-b)*k/7;
        rod([x,.38,z],[x-.06,.38,z-.153],.005,incised);
      }
    }
    g.disk(0,0,.379,.074,.893,bronze,.865,32);
    for(let i=0;i<38;i++){
      const t=i*Math.PI/19;
      frame(0,0,t);
      for(const s of [-1,1])block(.022,.481,.888+s*.065,.187,.054,.088,i%2?light:bronze,s*.57,.152);
    }
    frame();
    for(let j=-4;j<=4;j++)block(0,.456,j*.091,1.052-Math.abs(j)*.095,.009,.014,dark);
    block(0,.495,.902,.243,.102,.271,light);
    for(const s of [-1,1]){
      egg(.231*s,.507,.927,.171,.064,.102,bronze);
      rod([.074*s,.492,.937],[.281*s,.452,1.13],.052,bronze,.073);
    }
  }else if(id==='boston-patton'){
    frame(0,0,-1.39626);
    const {seam:cloth,boot,face,arm,glint}=esplanadeKit();
    const {sin,cos,PI}=Math,pink=0xbb9681;
    const low=Math.min(-.17,grade(0,1.37)-.08,grade(1.45,-.8)-.07,grade(-1.45,-.8)-.07);
    course(low,.268-low,3.048,1.72,0xa78979);
    g.disk(0,.376,low,.267-low,1.043,0xb49681,1.043,32);
    contact(0,0,3.048,1.72,.268);
    g.post(0,.376,1.043,.267);
    course(.268,.273,1.677,1.334,pink);
    course(.541,.045,1.25,1.039,0x9e7f6e);
    course(.586,.058,1.205,.993,pink);
    course(.644,.757,1.143,.914,pink);
    course(1.401,.024,1.14,.914,0xa48071);
    course(1.425,.099,1.143,.914,pink);
    contact(0,0,1.677,1.334,.541);
    contact(0,0,1.205,.99,1.524);
    // Two shoulder patches inside the carved wreath, below the 1945 date.
    for(const s of [-1,1]){
      for(let j=0;j<14;j++){
        const t=(j+.5)*PI/7;
        block(s*.153+.117*sin(t),.272,1.042+.101*cos(t),.039,.014,.026,0x775f51,t);
      }
      g.disk(s*.153,1.042,.268,.008,.069,0x866c5d,.069,12);
    }
    const digits=['011012','2220000121','0001212022','200001212202'];
    for(let i=0;i<4;i++){
      const p=j=>[(i-1.5)*.088+.023*(+digits[i][j]-1),.276,.824+.044*(+digits[i][j+1])];
      for(let j=2;j<digits[i].length;j+=2)rod(p(j-2),p(j),.006,0x624e46);
    }
    for(let i=0;i<5;i++)block(0,.898+.077*i,.459,.65-.106*cos(i),.009,.006,0x896e63);
    for(let i=0;i<4;i++)for(let j=0;j<5;j++){
      const t=j*1.256637;
      g.face([[(i-1.5)*.103,.809,.461],[(i-1.5)*.103+.04*sin(t),.809+.04*cos(t),.461],
        [(i-1.5)*.103+.019*sin(t+.56),.809+.019*cos(t+.56),.461]],0x806351);
    }
    cloth([[1.522,0,0,.526,.421],[1.574,0,0,.498,.379],[1.659,.034,-.049,.372,.304],
      [1.683,.04,-.03,.313,.223]],dark,18,.069);
    for(const s of [-1,1]){
      const x=.146*s,z=.059*s;
      boot(x,1.646,z,s);
      cloth([[1.73,x,z,.067,.081],[1.832,x,z-.02,.077,.086],[1.965,x,z-.027,.09,.094],
        [2.037,x,z-.012,.093,.088]],dark,12);
      for(let j=0;j<3;j++)block(x,1.819+j*.063,z+.064,.115,.019,.022,light,0,.101*s);
      cloth([[1.978,x,z,.11,.094],[2.026,x,z,.123,.127],[2.098,x-.009,z-.015,.108,.112],
        [2.151,x,z,.119,.128],[2.202,x,z+.019,.095,.112],[2.272,x,z+.023,.112,.137],
        [2.318,x,z+.026,.101,.121],[2.421,x,z+.013,.12,.135],[2.678,.125*s,.026*s,.147,.158],
        [2.868,.115*s,0,.147,.169],[3.086,.106*s,0,.152,.156]],bronze,15,.071);
      block(s*.275,2.965,-.039,.089,.22,.138,dark,0,.146*s);
      if(s>0)rod([.264,2.97,.01],[.371,2.738,.052],.062,bronze,.042);
      else block(-.274,2.928,.027,.098,.154,.099,bronze);
    }
    cloth([[3.002,0,0,.269,.201],[3.113,0,0,.259,.204]],dark,15);
    block(0,3.052,.209,.093,.064,.026,light);
    cloth([[3.09,0,0,.284,.21],[3.149,0,.003,.301,.236],[3.227,0,0,.263,.216],
      [3.465,0,0,.317,.223],[3.584,0,-.019,.361,.19],[3.652,0,-.013,.236,.151],
      [3.708,0,0,.156,.137]],bronze,15,.036);
    for(const s of [-1,1]){
      arm([s*.277,3.547,.008],[s*.443,3.303,.16],[s*.193,3.474,.314],.139);
      egg(s*.314,3.544,.013,.115,.122,.117);
      block(s*.155,3.64,.106,.224,.061,.174,bronze,0,.297*s);
      rod([s*.128,3.629,.186],[s*.071,3.421,.28],.017,dark);
      beam([s*.084,3.496,.277],[s*.084,3.29,.346],.044,dark,.062,12);
      beam([s*.084,3.33,.339],[s*.084,3.291,.348],.06,light,.066,12);
      egg(s*.122,3.477,.313,.092,.066,.059);
      for(let i=0;i<4;i++)rod([s*.137,3.439+i*.022,.358],[s*.013,3.422+i*.025,.371],.012,light,.009);
    }
    block(0,3.425,.295,.123,.042,.054,dark);
    face(.004,3.846,.059,false);
    cloth([[3.904,.004,.025,.173,.203],[3.946,.004,.017,.174,.18],
      [4.031,0,.012,.147,.164],[4.082,0,.009,.092,.112],[4.115,0,0,.026,.038]],glint,18);
    for(const s of [-1,1])rod([.151*s,3.919,.019],[.072*s,3.698,.151],.012,light);
    contact(0,0,.958,.798,4.115,0,1.52);

  }else if(id==='boston-walsh'){
    frame(0,0,2.967);
    const {seam:cloth,boot,leg,face,arm,lapels,relief,glint}=esplanadeKit();
    const granite=0xb9b1a2,grey=0xa59e93;
    // Three courses, continuous concave face with the bronze roll on the rear.
    const floor=Math.min(-.165,grade(-1.39,-.27)-.065,grade(1.39,-.27)-.065,grade(0,.94)-.085);
    const wall=(u,y,r)=>[r*Math.sin(u),y,2.658-r*Math.cos(u)];
    for(const [lo,hi,c] of [[floor,1.582,grey],[1.59,3.188,granite],[3.196,4.68,0xbcb3a3]]){
      for(const r of [3.06,3.32])g.grid(24,1,(u,v)=>wall((u-.5)*.924,v?hi:lo,r),c);
      for(const y of [lo,hi])g.grid(24,1,(u,v)=>wall((u-.5)*.924,y,3.06+.26*v),y===4.68?granite:0x81776f);
      for(const t of [-.462,.462])g.face([wall(t,lo,3.06),wall(t,hi,3.06),wall(t,hi,3.32),wall(t,lo,3.32)],grey);
    }
    for(let i=-5;i<=5;i++){
      const t=i*.084;
      contact(3.19*Math.sin(t),2.658-3.19*Math.cos(t),.274,.26,4.68,-t);
    }
    // Letter spacing on the crown follows the four groups of the motto.
    for(const [start,n] of [[-.278,3],[-.157,4],[.001,3],[.12,7]]){
      for(let i=0;i<n;i++){
        const t=start+i*.026;
        g.face([wall(t,4.445,3.056),wall(t+.014,4.445,3.056),wall(t+.014,4.511,3.056),wall(t,4.511,3.056)],0x71685f);
      }
    }
    // The 39 × 33 inch plate is narrower than the inscribed projecting pier.
    block(0,(1.575+floor)/2,.244,1.262,1.575-floor,1.405,grey);
    block(0,1.6256,.346,.9906,.1016,.8382,0x605951);
    contact(0,.244,1.262,1.405,1.6764);
    for(const [y,w] of [[1.385,.346],[1.264,.53],[1.143,.369]])relief(0,y,.951,w,.014,0x786f63);
    // Eagle appliqué, wings swept upward and a separate long neck.
    egg(-.031,.702,.975,.157,.082,.04);
    rod([-.093,.701,.997],[-.151,.886,1.008],.059,bronze,.029);
    egg(-.163,.895,1.013,.055,.033,.027,light);
    rod([-.192,.903,1.025],[-.236,.885,1.025],.015,glint,.004);
    for(const s of [-1,1]){
      g.face([[s*.028,.707,.962],[s*.134,.85,.974],[s*.367,.868,.957],
        [s*.354,.621,.958],[s*.222,.55,.978],[s*.118,.583,.978]],dark);
      for(let j=0;j<7;j++){
        const p=[s*.317,.574+j*.045,.983],q=[s*.067,.64+j*.023,1.004];
        rod(q,p,.024,bronze,.011);
      }
      rod([.039*s,.666,.998],[.102*s,.538,.985],.019,light,.011);
    }
    block(0,2.593,-.67,.566,.904,.032,dark);
    egg(0,2.811,-.689,.079,.109,.021);
    egg(0,2.59,-.686,.151,.101,.029);
    for(const s of [-1,1]){
      const a=.126*s;
      boot(a,1.6764,.37,s);
      leg(a,1.6764,.37,.116*s,2.897,.016);
      rod([a,1.842,.462],[s*.117,2.54,.521],.009,light,.013);
    }
    // Two parted skirts reveal parallel pressed trouser legs.
    for(const s of [-1,1]){
      g.grid(18,8,(u,v)=>{
        const t=.14+(Math.PI-.14)*u;
        const f=(1-v)*Math.max(0,Math.cos(t)),k=.026*Math.sin(16*t+v)*(.99-.5*v);
        return [s*((.319-.08*v+k)*Math.sin(t)+f*(s>0?.183:.035)),
          2.407+.92*v+.041*Math.sin(t*4)*(1-v),.337+(.26-.073*v+k)*Math.cos(t)+.058*f];
      },bronze);
      rod([s*(s>0?.219:.077),2.406,.643],[s*.044,3.295,.535],.011,light);
    }
    cloth([[2.866,0,.336,.271,.181],[3.264,0,.333,.242,.191],[3.505,0,.336,.305,.204],
      [3.683,0,.327,.319,.168],[3.765,0,.33,.132,.104]],bronze,16,.009);
    lapels(0,3.735,.528);
    for(const s of [-1,1])for(let i=0;i<3;i++)egg(s*.136,3.18+i*.09,.509,.012,.012,.008,glint);
    arm([-.273,3.645,.327],[-.337,3.318,.341],[-.331,2.923,.41],.098);
    palm([-.331,2.923,.41],[-.287,2.843,.47]);
    arm([.262,3.618,.325],[.354,3.355,.461],[.103,3.378,.59],.111);
    palm([.101,3.377,.591],[-.048,3.416,.62]);
    for(let i=0;i<6;i++){
      g.grid(10,1,(u,v)=>[-.262+.426*u,3.428+i*.015+.03*Math.sin(5.72*u)+.058*u*u,.543+v*.168],i%2?light:bronze);
      g.grid(10,1,(u,v)=>[-.262+.426*u,3.428+i*.015-.014*v+.03*Math.sin(5.72*u)+.058*u*u,.711],i%2?glint:dark);
    }
    face(-.007,3.923,.391,false);
    contact(0,.356,.91,.835,4.115,0,1.676);

  }else if(id==='boston-tobin'){
    frame(0,0,Math.PI/2);
    const {seam:cloth,boot,leg,arm,face,lapels,relief,glint}=esplanadeKit();
    const salt=0xa3a39f;
    const low=Math.min(-.124,grade(-1,.58)-.07,grade(1,-.58)-.07);
    course(low,.048-low,2.26,1.232,salt);
    course(.048,.158,1.535,.706,0x95938f);
    course(.206,.704,1.3716,.5588,salt);
    block(.262,.9375,0,.683,.055,.524,dark);
    block(-.397,1.422,0,.571,1.224,.563,0xaaa9a4);
    contact(0,0,2.26,1.232,.048);
    contact(0,0,1.53,.707,.965);
    contact(-.397,0,.571,.563,2.034);
    for(let i=0;i<5;i++)relief(0,.32+i*.092,.282,1.121-.051*Math.cos(i),.012,0x6e6a63);
    // Shielded eagle, state arms and round seal in a tied wreath.
    for(const s of [-1,1]){
      for(let j=0;j<5;j++)rod([-.397+s*.079,1.785+j*.018,.301],
        [-.397+s*(.147-.007*j),1.585+.043*j,.313],.019,bronze,.008);
      rod([-.397+s*.104,1.475,.311],[-.397+s*.093,1.292,.305],.019,bronze,.012);
    }
    egg(-.397,1.836,.314,.044,.05,.028);
    rod([-.414,1.849,.328],[-.47,1.829,.337],.013,light,.007);
    for(const y of [1.739,1.388]){
      g.face([[-.485,y+.083,.32],[-.31,y+.083,.32],[-.313,y-.029,.32],[-.397,y-.124,.32],[-.478,y-.032,.32]],dark);
      for(let i=-2;i<3;i++)block(-.397+i*.027,y,.327,.009,.122,.009,light);
    }
    beam([-.397,1.039,.277],[-.397,1.039,.331],.102,bronze,.103,16);
    for(let i=0;i<14;i++){
      const t=i*Math.PI/7;
      egg(-.397+.119*Math.sin(t),1.039+.121*Math.cos(t),.308,.022,.038,.017,light,-t+.49);
    }
    for(const s of [-1,1]){
      boot(.257+.127*s,.965,.012*s,s);
      leg(.257+.127*s,.965,.012*s,.257+.124*s,2.467,.011);
    }
    cloth([[2.044,.258,-.042,.306,.173],[2.291,.259,-.014,.277,.192],
      [2.532,.266,.007,.264,.182],[2.831,.282,.002,.293,.193],
      [3.021,.282,-.023,.31,.157],[3.133,.288,.009,.121,.103]],bronze,15,.011);
    lapels(.28,3.122,.188);
    for(const s of [-1,1]){
      const a=.27+s*.19;
      g.face([[.266+s*.022,2.75,.204],[a,2.874,.155],[a+s*.077,2.102,.111],[.267+s*.08,2.48,.19]],0x574639);
      rod([.266+s*.022,2.75,.208],[a+s*.077,2.102,.114],.008,light);
    }
    for(let i=0;i<6;i++)egg(.266,2.48+i*.065,.199,.01,.011,.008,light);
    arm([.007,2.973,0],[-.069,2.55,.029],[-.174,2.138,.144],.098);
    egg(-.211,2.09,.173,.089,.056,.111);
    for(let j=0;j<4;j++){
      const x=-.29+j*.031;
      rod([-.205,2.116,.19],[x,2.055,.273],.017,light,.016);
      rod([x,2.055,.273],[x-.018,1.985,.287],.016,bronze,.011);
    }
    rod([-.166,2.111,.172],[-.114,2.037,.166],.019,light,.014);
    arm([.538,2.965,0],[.626,2.588,-.027],[.639,2.207,.129],.094);
    palm([.639,2.207,.129],[.56,2.094,.125]);
    block(.547,2.334,.111,.094,.427,.241,dark,.04,.042);
    for(let j=0;j<3;j++)block(.523+j*.027,2.337,.236,.007,.391,.017,light,.04,.042);
    face(.289,3.362,.054,true);
    contact(.189,0,1.097,.564,3.572,0,.96);

  }else return;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geo.setIndex(g.indices);
  geo.computeVertexNormals();
  const material=reliefFinish(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.61,metalness:.17}));
  if(id==='boston-embrace'){
    material.roughness=.43;
    material.metalness=.33;
  }
  const mesh=new T.Mesh(geo,material);
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>material.dispose());
  parent.add(mesh);
}

// A single run of cross-sections carries the surface over elbows, knees
// and shoulders. The two radii can differ. Transport the first axis along
// the path so bends do not roll the rings about the direction of travel.
function gardenCast(g){
  const {vertex,indices,vertices}=g;
  const t=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3();
  function sweep(path,col,n=8){
    const base=vertices.length/3;
    g.ink(col);
    for(let j=0;j<path.length;j++){
      const [x,y,z,a,b=a]=path[j];
      const prev=path[Math.max(0,j-1)],next=path[Math.min(path.length-1,j+1)];
      t.set(next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]).normalize();
      if(!j||Math.abs(u.dot(t))>.987){
        if(Math.abs(t.x)<.86)u.set(1,0,0);
        else u.set(0,1,0);
      }
      u.addScaledVector(t,-u.dot(t)).normalize();
      v.crossVectors(t,u);
      for(let i=0;i<n;i++){
        const angle=Math.PI*2*i/n,c=a*Math.cos(angle),s=b*Math.sin(angle);
        vertex(x+c*u.x+s*v.x,y+c*u.y+s*v.y,z+c*u.z+s*v.z);
        const r=base+j*n+i,q=base+j*n+(i+1)%n;
        if(j)indices.push(r-n,q-n,r,q-n,q,r);
      }
    }
    const last=base+(path.length-1)*n;
    for(let i=2;i<n;i++)indices.push(base,base+i,base+i-1,last,last+i-1,last+i);
  }
  // Keep all facial features in the same pitched, turned head space.
  function head(x,y,z,k,yaw,pitch,body,shade,glint,hair,style){
    const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch);
    const at=([a,h,b,r,d=r])=>{
      const w=b*cb+h*sb;
      return [x+k*(a*ca+w*sa),y+k*(h*cb-b*sb),z+k*(w*ca-a*sa),k*r,k*d];
    };
    const line=(path,c,n=6)=>sweep(path.map(at),c,n);
    const adult=style>1;
    line([[0,-.96,.36,.18,.19],[0,-.83,.238,.43,.48],[0,-.545,.112,.65,.685],[0,-.271,.051,.769,.801],[0,.051,0,.804,.853],[0,.403,-.027,.752,.795],[0,.702,-.048,.588,.639],[0,.865,-.057,.31,.362],[0,.918,-.06,.07]],body,adult?10:14);
    for(const s of [-1,1]){
      line([[s*.126,.083,.808,.016],[s*.239,.133,.79,.044],[s*.38,.121,.734,.036],[s*.496,.057,.65,.012]],glint,5);
      line([[s*.133,-.021,.827,.019],[s*.283,-.008,.806,.033],[s*.424,-.02,.709,.016]],shade,5);
      line([[s*.71,.024,.01,.064],[s*.787,-.074,.049,.103],[s*.763,-.24,.057,.079],[s*.696,-.301,.045,.047]],body,5);
    }
    line([[0,.061,.77,.068],[0,-.17,.862,.09],[0,-.293,.869,.128],[0,-.345,.797,.069]],glint);
    line([[-.203,-.493,.763,.014],[0,-.554,.795,.033],[.198,-.49,.768,.012]],shade,5);
    line([[0,-.344,-.413,.556,.418],[0,.051,-.359,.81,.599],[0,.455,-.213,.81,.755],[0,.759,-.146,.631,.629],[0,.936,-.111,.354,.44],[0,.986,-.077,.086]],hair,10);
    if(style!==3){
      for(const s of [-1,1])for(let j=0;j<3;j++){
        const q=.197*j;
        line([[s*.016,.825+q*.22,.339-q,.078],[s*.307,.745+q*.36,.491-q,.121],[s*.577,.612+q*.41,.419-q,.141],[s*(.719-q*.17),.387+q*.41,.266-q,.111],[s*(.788-q*.21),.282+q*.43,.113-q,.048]],j===1?hair:body,6);
      }
    }
    if(style===1)for(const s of [-1,1])for(let j=0;j<3;j++){
      const a=.728-.13*j,b=-.238-.17*j;
      line([[s*a,.108,b,.126],[s*(a+.06),-.127,b,.173],[s*a,-.374,b,.141],[s*(a-.09),-.497,b+.058,.093],[s*(a-.14),-.367,b+.111,.051]],j===1?hair:body);
    }
    return line;
  }
  return {sweep,head};
}

// Local masonry for the Boston portraits. A rectangular section with
// clipped corners. A slight bow to the front is optional.
function portraitStone(g){
  const {face,grade,contact}=g;
  function ring([y,w,d,c,,bow=0]){
    const a=w-c,b=d-c;
    const pts=[[w,y,b],[w,y,-b],[a,y,-d],[-a,y,-d],[-w,y,-b],[-w,y,b]];
    for(let i=-5;i<=5;i++)pts.push([a*i/5,y,d-bow*i*i/25]);
    return pts;
  }
  function stone(rows){
    let lower=ring(rows[0]);
    for(let j=1;j<rows.length;j++){
      const upper=ring(rows[j]);
      for(let i=0;i<lower.length;i++){
        const n=(i+1)%lower.length;
        face([lower[i],lower[n],upper[n],upper[i]],rows[j][4]);
      }
      lower=upper;
    }
    face(lower,rows[rows.length-1][4]);
  }
  function footing(w,d,c){
    let lo=-.12;
    const r=ring([0,w,d,c]);
    r.forEach(([x,,z],i)=>{
      const [a,,b]=r[(i+1)%r.length];
      lo=Math.min(lo,grade(x,z)-.05,grade((x+a)/2,(z+b)/2)-.05);
    });
    return lo;
  }
  // Two bars and four diamonds tile the clipped footprint. Avoid an
  // invisible square of collision sticking out over a missing corner.
  function octContact(w,d,c,y,lo=-Infinity){
    contact(0,0,2*w,2*(d-c),y,0,lo);
    contact(0,0,2*(w-c),2*d,y,0,lo);
    for(const a of [-1,1])for(const b of [-1,1])
      contact(a*(w-c),b*(d-c),Math.SQRT2*c,Math.SQRT2*c,y,Math.PI/4,lo);
  }
  // Simplified single-stroke block capitals on the stone, in the same
  // indexed batch as the sculpture. No font atlas or texture requests.
  const glyph={
    A:'00 38 60/12 52',B:'00 08 48 66 44 04/44 62 40 00',C:'67 48 18 06 02 20 50 61',
    D:'00 08 38 66 62 30 00',E:'68 08 00 60/04 54',F:'00 08 68/04 54',
    G:'67 48 18 06 02 20 40 61 63 33',H:'00 08/60 68/04 64',I:'18 58/38 30/10 50',
    J:'18 68/58 52 40 10 01',K:'00 08/68 03/24 60',L:'08 00 60',
    M:'00 08 33 68 60',N:'00 08 60 68',O:'18 48 66 62 40 10 02 06 18',
    P:'00 08 48 66 44 04',Q:'18 48 66 62 40 10 02 06 18/32 60',
    R:'00 08 48 66 44 04/34 60',S:'67 48 18 06 14 54 62 40 10 01',
    T:'08 68/38 30',U:'08 02 20 40 62 68',V:'08 30 68',W:'08 10 34 50 68',
    X:'08 60/00 68',Y:'08 34 68/34 30',Z:'08 68 00 60',
    0:'28 48 66 62 40 20 02 06 28',1:'16 38 30/10 50',2:'06 28 48 66 00 60',
    3:'08 58 66 44 24/44 62 40 00',4:'50 58 02 62',5:'68 08 04 44 62 40 00',
    6:'68 38 06 02 20 40 62 44 04',7:'08 68 10',8:'18 58 66 44 14 06 18/14 02 10 50 62 44',
    9:'00 30 64 66 48 18 06 24 64','-':'04 64'
  };
  function letters(str,x,y,w,h,at,ink){
    const step=w/str.length,k=h*.052;
    for(let i=0;i<str.length;i++){
      if(str[i]===' ')continue;
      const left=x+step*(i-str.length/2+.152);
      for(const path of glyph[str[i]].split('/')){
        const points=path.split(' ');
        for(let j=1;j<points.length;j++){
          const p=points[j-1],q=points[j];
          const a=left+step*.116*p[0],b=y+h*.125*p[1];
          const c=left+step*.116*q[0],d=y+h*.125*q[1];
          const r=k/Math.hypot(c-a,d-b),u=(b-d)*r,v=(c-a)*r;
          face([at(a-u,b-v),at(c-u,d-v),at(c+u,d+v),at(a+u,b+v)],ink);
        }
      }
    }
  }
  return {stone,footing,octContact,letters};
}
