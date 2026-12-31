import * as T from 'three';
import {carvedStone as sculpture,reliefFinish} from './carvedStone.js';

// San Francisco. Shared figure construction in metres, independent joint poses,
// bases and profiles from the collection photographs recorded in baystepsArt.
const {sin,cos,PI,sqrt}=Math, tau=2*PI, pair=[-1,1];
const mix=(p,q,t)=>p.map((a,j)=>a+t*(q[j]-a));
const add=(p,q)=>p.map((a,j)=>a+q[j]);
const V=p=>new T.Vector3(...p);
const stone=0xc5bfb3,shade=0x938e87,bronze=0x604937,dark=0x372d27,edge=0x987557;
export function baysteps({id,x,z,work},ground,{parent},store,offset){
  const g=sculpture(x,z,ground,store,offset);
  const {frame,grade,contact,post,shape,face,grid,block,beam,disk,oval,tube,hoop,path}=g;
  const yaw=Number.isFinite(work.yaw)?work.yaw:Math.atan2(work.pose[0][0],work.pose[0][2]);
  frame(0,0,yaw);
  const ball=(x,y,z,a,b,c,k,t=0,p=0,n=9)=>oval(x,y,z,a,b,c,k,t,p,n);
  const rod=(p,q,r,c,end=r,n=7)=>beam(p,q,r,c,end,n);
  const wire=(pts,r,c,n=6)=>tube(pts,r,c,false,n,pts.length*2);
  function floor(a,b,w,d,h,k){
    const lo=Math.min(-.06,...pair.flatMap(i=>pair.map(j=>grade(a+i*w*.495,b+j*d*.495)-.08)));
    block(a,(h+lo)/2,b,w,h-lo,d,k);
    contact(a,b,w,d,h);
  }
  // Tapered sweeps, following an XY silhouette with a separate depth radius.
  function sweep(rows,c,n=10,steps=rows.length*2){
    const line=new T.CatmullRomCurve3(rows.map(([x,y,z])=>V([x,y,z])));
    const xs=path(steps+1,(_,j)=>{
      const t=j/steps,u=t*(rows.length-1),i=Math.min(rows.length-2,Math.floor(u));
      const f=line.getTangent(t),norm=Math.hypot(f.x,f.y)||1;
      const [, , ,r,b]=mix(rows[i],rows[i+1],u-i);
      return [line.getPoint(t),-r*f.y/norm,r*f.x/norm,b];
    });
    grid(n,steps,(u,v)=>{
      const [p,dx,dy,b]=xs[Math.round(v*steps)],a=tau*u;
      return [p.x+dx*cos(a),p.y+dy*cos(a),p.z+b*sin(a)];
    },c);
  }
  const lift=(start,y)=>{for(let j=start+1;j<g.vertices.length;j+=3)g.vertices[j]+=y};
  function pedestal(w,d,h,number,roundBase=false){
    const layer=(size,y,t,k)=>{
      if(roundBase)shape(new T.CylinderGeometry(w*size/2,w*size/2,t,28).scale(1,1,d/w).translate(0,y+t/2,0),k);
      else block(0,y+t/2,0,w*size,t,d*size,k);
    };
    floor(0,0,w*.84,d*.84,.1,shade);
    layer(1,-.04,.2,shade);layer(.957,.16,.09,stone);
    layer(.915,.25,h-.4,0xb2aca0);layer(.935,h-.15,.095,stone);layer(.854,h-.055,.055,dark);
    if(roundBase){
      // Follow McCovey’s oval rim above the low rectangular footing.
      post(0,0,.84,h);
      for(const i of pair){
        post(i*.25,0,.807,h);
        post(i*.49,0,.655,h);
      }
    }else contact(0,0,w,d,h);
    const z=d*.46;
    block(0,h*.53,z,.68,.435,.043,dark);
    block(0,h*.53,z+.023,.627,.383,.012,bronze);
    for(const i of pair)for(const j of pair)ball(.284*i,h*.53+.16*j,z+.033,.012,.012,.012,edge);
    // Raised uniform numerals on the memorial plaque.
    const strokes={0:'0123450',2:'012543',3:'0125234',4:'052123',6:'1054325',7:'0123'};
    const points=[[-1,1],[1,1],[1,0],[1,-1],[-1,-1],[-1,0]];
    for(const [i,digit] of [...number].entries()){
      const path=strokes[digit];
      const xy=t=>[(i-.5)*.195+points[t][0]*.067,h*.53+points[t][1]*.113,z+.034];
      for(let j=1;j<path.length;j++)rod(xy(path[j-1]),xy(path[j]),.012,edge);
    }
  }
  function portrait(p,a,r=.181,cap=true){
    const at=(x,y,z)=>add(p,[r*(x*cos(a)+z*sin(a)),r*y,r*(z*cos(a)-x*sin(a))]);
    ball(...p,r*.87,r*1.14,r*.89,bronze,0,0,12);
    ball(...at(0,-.52,.39),r*.69,r*.57,r*.63,bronze);
    ball(...at(0,-.17,.93),r*.176,r*.29,r*.21,edge);
    for(const i of pair){
      ball(...at(i*.86,-.08,0),r*.167,r*.285,r*.152,bronze);
      rod(at(.1*i,.27,.86),at(.59*i,.21,.68),r*.088,bronze);
      ball(...at(.33*i,.1,.831),r*.1,r*.065,r*.096,dark);
    }
    wire([at(-.32,-.53,.919),at(0,-.61,1.013),at(.32,-.53,.919)],.009,dark,4);
    if(cap){
      ball(...at(0,.64,-.06),r*.99,r*.664,r*1.05,dark);
      shape(new T.SphereGeometry(1,12,6).scale(r*.84,r*.09,r*.77).rotateY(a).translate(...at(0,.49,1.08)),bronze);
      ball(...at(0,1.29,0),.02,.016,.02,edge);
    }
  }
  function player(hip,neck,head,look,legs,arms){
    rod(neck,head,.138,bronze);
    portrait(head,look);
    const chest=mix(hip,neck,.73);
    sweep([[...mix(hip,neck,-.18),.22,.16],[...hip,.327,.26],[...mix(hip,neck,.24),.28,.22],
      [...chest,.391,.275],[...neck,.279,.209],[...mix(neck,head,.35),.094,.12]],bronze,14);
    rod(mix(hip,neck,.06),mix(hip,neck,.15),.294,dark,.287,14);
    for(const i of pair)rod(add(mix(hip,neck,.07),[.18*i,0,.218]),add(mix(hip,neck,.18),[.18*i,0,.218]),.021,edge);
    for(let j=0;j<5;j++)ball(...add(mix(hip,neck,.29+j*.119),[0,0,.231+.012*j]),.019,.019,.019,edge,0,0,6);
    for(const [thigh,knee,ankle,toe] of legs){
      rod(thigh,knee,.198,bronze,.146,11);
      ball(...knee,.162,.16,.158,bronze);
      rod(knee,mix(knee,ankle,.235),.152,bronze,.132);
      rod(mix(knee,ankle,.21),mix(knee,ankle,.47),.127,dark,.121);
      rod(mix(knee,ankle,.47),ankle,.121,dark,.071);
      rod(mix(knee,ankle,.28),mix(knee,ankle,.33),.134,edge);
      ball(...ankle,.104,.095,.112,dark);
      rod(ankle,toe,.116,dark,.093);
      ball(...toe,.092,.079,.096,dark);
      if(toe[1]<.09){
        const sole=[toe[0],.026,toe[2]];
        const heel=ankle[1]<.182?[ankle[0],.026,ankle[2]]:mix(sole,[ankle[0],.026,ankle[2]],.29);
        rod(heel,sole,.029,dark,.031,7);
        for(const s of pair)rod(add(heel,[.046*s,0,0]),add(sole,[.046*s,0,0]),.027,dark,.03,7);
      }
      for(let i=1;i<=3;i++){
        const p=mix(ankle,toe,.17*i);
        rod(add(p,[0,.092,.059]),add(p,[0,.106,-.058]),.012,bronze);
      }
    }
    for(const [shoulder,elbow,hand,glove] of arms){
      rod(neck,shoulder,.154,bronze,.18);
      ball(...shoulder,.174,.183,.174,bronze);
      rod(shoulder,elbow,.167,bronze,.115);
      rod(mix(shoulder,elbow,.71),mix(shoulder,elbow,.796),.141,dark);
      ball(...elbow,.123,.126,.127,bronze);
      rod(elbow,hand,.125,bronze,.073);
      if(glove){
        ball(...hand,.187,.227,.148,dark,-.27);
        ball(...add(hand,[0,.05,.07]),.151,.18,.102,bronze,-.27);
        for(let t=-2;t<=2;t++)rod(add(hand,[t*.056,-.047,.091]),add(hand,[t*.074+.04,.21-.019*t*t,.088]),.049,bronze,.04);
        wire([[-.144,.073],[-.08,.183],[.04,.218],[.157,.17]].map(([x,y])=>add(hand,[x,y,.136])),.014,edge);
      }else{
        ball(...hand,.102,.117,.086,bronze);
        for(let i=-1;i<=2;i++)rod(add(hand,[i*.036-.019,.027,.066]),add(hand,[i*.034,-.071,.063]),.021,bronze);
      }
    }
    for(const [a,b] of legs){
      contact((a[0]+b[0])/2,(a[2]+b[2])/2,Math.abs(a[0]-b[0])+.32,Math.abs(a[2]-b[2])+.32,Math.max(a[1],b[1])+plinth+.16,0,plinth+Math.min(a[1],b[1])-.16);
    }
    contact(chest[0],chest[2],.66,.45,plinth+head[1]+.23,0,plinth+hip[1]-.17);
  }
  function bat(p,q){
    rod(p,mix(p,q,.39),.028,bronze,.034);
    rod(mix(p,q,.39),q,.034,bronze,.068,11);
    ball(...p,.054,.045,.054,edge);ball(...q,.068,.065,.068,bronze);
  }
  // Dark cuts in the dressed band, following the actual stone face.
  function inscription(label,cx,y,front,step){
    const cuts={
      A:'61 18 35',C:'20 06 68',D:'60 01 15 57 76',E:'20 06 35 68',
      G:'20 06 68 85 54',H:'06 35 28',I:'02 17 68',J:'02 28 86 63',
      L:'06 68',M:'60 04 42 28',N:'60 08 82',O:'02 28 86 60',
      P:'60 02 25 53',R:'60 02 25 53 48',U:'06 68 82',Y:'04 24 47'
    };
    for(const [i,ch] of [...label].entries()){
      if(ch===' ')continue;
      const pt=n=>{
        const x=cx+step*(i-(label.length-1)/2+.31*(n%3-1));
        return [x,y+.054*(1-Math.floor(n/3)),front(x)+.003];
      };
      for(const [a,b] of cuts[ch].split(' '))rod(pt(+a),pt(+b),.006,0x413d39,.006,5);
    }
  }
  function kingStone(w,d,h,cx,half,depth,label){
    // Preserve both old contacts, including the low footing on sloping tiles.
    contact(0,0,w*.84,d*.84,.1);
    contact(0,0,w,d,h);
    const low=Math.min(-.08,...pair.flatMap(i=>pair.map(j=>grade(cx+i*half,j*depth)-.08)));
    const top=h-.075;
    block(cx,(top+low)/2,0,half*2,top-low,depth*2,0xcac8c4);
    // Split granite above and below the smoother inscription strip.
    for(const [lo,hi] of [[low,.867],[1.098,top]]){
      const rim=path(13,(_,j)=>[cx+half*(j/6-1),lo,depth]);
      for(let j=0;j<12;j++){
        const a=rim[j],b=rim[j+1],c=[b[0],hi,depth],e=[a[0],hi,depth];
        const peak=[(a[0]+b[0])/2,lo+(hi-lo)*(.5+.19*sin(j*4)),depth+.034+.021*cos(j*7)];
        face([a,b,peak],0xb4b2b0);face([b,c,peak],0xc2c0be);
        face([c,e,peak],0xd3d1ce);face([e,a,peak],0xcac8c5);
      }
    }
    block(cx,h-.0375,0,half*1.88,.075,depth*1.83,0x544c42);
    inscription(label,cx,.982,()=>depth,.087);
  }
  let plinth=0,start=0;
  switch(id){
    case 'baysteps-302034119':{
      pedestal(2.22,1.65,plinth=1.524,'44',true);start=g.vertices.length;
      player([-.18,1.33,0],[-.42,2.19,0],[-.337,2.5,.046],1.12,[
        [[-.37,1.33,0],[-.55,.773,.03],[-.84,.174,.058],[-.621,.078,.166]],
        [[-.022,1.31,.08],[.619,1.194,.22],[.703,.464,.29],[.956,.371,.35]]
      ],[
        [[-.642,2.13,-.05],[-.96,1.81,.044],[-.913,2.278,.147]],
        [[-.18,2.092,.072],[-.414,1.97,.436],[-.754,2.296,.178]]
      ]);
      bat([-1.061,2.246,.243],[1.057,2.585,-.415]);
      break;
    }
    case 'baysteps-4908344426':{
      pedestal(3.46,1.78,plinth=1.507,'24');start=g.vertices.length;
      player([-.06,1.212,0],[.032,2.17,.02],[-.094,2.499,.074],-1.11,[
        [[.091,1.196,-.075],[.527,.446,-.14],[1.228,.263,-.119],[1.061,.081,.028]],
        [[-.228,1.19,.078],[-.933,.992,.209],[-1.034,.138,.296],[-1.286,.086,.323]]
      ],[
        [[-.287,2.124,.025],[-.19,1.766,.439],[.318,1.911,.503]],
        [[.299,2.083,-.081],[.532,1.607,-.255],[.744,1.189,-.236]]
      ]);
      bat([.665,1.351,-.274],[1.392,.067,-.367]);
      break;
    }
    case 'baysteps-12453092301':{
      // Chris Stride's front and hand views. A flat-backed granite base
      // with straight flanks, bowed face and a projecting lower course.
      // https://offbeat.group.shef.ac.uk/statues/images/baseball/Marichal_JuanB.jpg
      plinth=1.497;
      const low=Math.min(-.08,...pair.flatMap(i=>pair.map(j=>grade(i*.98,j*.82)-.06)));
      const bow=x=>.79-.471*x*x;
      function course(w,b,h,y,front,finish){
        const arc=path(19,u=>{const x=2*u*19/18-1;return [x*w,y,front-.36*x*x]});
        const pts=[...arc,[w,y,-b],[-w,y,-b]];
        face(pts,finish);
        for(let j=0;j<pts.length;j++){
          const p=pts[j],q=pts[(j+1)%pts.length];
          face([p,q,add(q,[0,h-y,0]),add(p,[0,h-y,0])],finish);
        }
        contact(0,(front-b-.36)/2,2*w,b+front-.36,y,0,h);
        post(0,front-w,w,y,h);
      }
      course(1.075,.92,low,.403,.92,0xada89d);
      course(.906,.774,.403,.432,.823,0x817e77);
      course(.874,.733,.432,1.443,.79,stone);
      course(.821,.691,1.443,plinth,.724,dark);
      block(-.876,.986,-.136,.035,.624,.575,dark);
      for(let j=0;j<9;j++)block(-.895,1.194-j*.05,-.141,.006,.008,j===0?.268:.421-.013*(j%3),edge);
      inscription('JUAN MARICHAL',0,1.003,bow,.101);
      // Broken granite arrises under the dark bronze plate.
      for(let j=0;j<18;j++){
        const a=.874*(j/9-1),b=.874*((j+1)/9-1),x=(a+b)/2;
        const p=[a,.432,bow(a)],q=[b,.432,bow(b)],r=[b,.89,bow(b)],s=[a,.89,bow(a)];
        const chip=[x,.65+.083*sin(5*j),bow(x)+.027+.013*cos(4*j)];
        face([p,q,chip],0xaaa8a5);face([q,r,chip],0xbfbdb8);
        face([r,s,chip],0xd4d1cb);face([s,p,chip],0xc8c6c1);
      }
      start=g.vertices.length;
      player([-.234,1.37,0],[-.486,2.026,.015],[-.467,2.298,.036],1.04,[
        [[-.323,1.362,-.06],[.07,.78,-.013],[-.31,.134,.054],[-.063,.08,.136]],
        [[-.083,1.37,.064],[.435,1.973,.185],[.867,2.39,.19],[.811,2.662,.24]]
      ],[
        [[-.696,1.935,.074],[-.624,1.36,.192],[-.421,.824,.215]],
        [[-.214,1.987,-.075],[.223,2.217,-.099],[.579,2.332,.03],true]
      ]);
      ball(-.348,.771,.286,.063,.063,.063,0x967254,0,0,12);
      for(let j=0;j<3;j++){
        const x=-.381+j*.029;
        wire([[x-.026,.812,.287],[x,.779,.34],[x+.008,.737,.329],[x+.012,.725,.301]],.013,bronze,5);
      }
      for(const i of pair){
        wire([[-.538+i*.148,1.939,.238],[-.462+i*.163,1.751,.224],[-.302+i*.105,1.521,.236]],.013,edge,5);
        for(let j=0;j<3;j++)rod([.936-j*.024,2.439+.081*j,.21+i*.046],[.968-j*.024,2.451+.081*j,.217+i*.046],.019,bronze,.015,6);
      }
      // Warm near-black bronze with brighter rubbed edges.
      for(let j=start;j<g.rgb.length;j+=3){
        g.rgb[j]*=.53;g.rgb[j+1]*=.61;g.rgb[j+2]*=.74;
      }
      break;
    }
    case 'baysteps-13106059073':{
      kingStone(1.9,1.72,plinth=1.524,0,.81,.71,'ORLANDO CEPEDA');
      start=g.vertices.length;
      player([-.026,1.356,0],[.037,2.187,.028],[.03,2.5,.069],-.315,[
        [[-.192,1.31,0],[-.293,.751,.112],[-.378,.127,.023],[-.522,.08,.256]],
        [[.162,1.307,0],[.221,.724,-.013],[.287,.128,-.118],[.411,.08,.125]]
      ],[
        [[-.276,2.078,.035],[-.403,1.557,.174],[-.081,1.421,.384]],
        [[.318,2.08,.055],[.433,1.578,.074],[.091,1.54,.444],true]
      ]);
      break;
    }
    case 'baysteps-13106059074':{
      kingStone(2.49,1.87,plinth=1.524,.38,.819,.74,'GAYLORD PERRY');
      // Low stone return beside the planted foot, inside the original footprint.
      const sill=Math.min(-.08,grade(-1.22,0)-.06);
      block(-.83,(.55+sill)/2,0,.79,.55-sill,.57,0xbdbbb6);
      block(1.209,.984,0,.026,.51,.46,0x655e50);
      start=g.vertices.length;
      player([.116,1.61,0],[.715,2.188,.019],[1.067,2.498,.036],1.276,[
        [[.25,1.59,-.071],[.315,.876,.066],[.517,.123,.06],[.792,.082,.122]],
        [[.019,1.621,.051],[-.466,1.06,.185],[-1.188,1.283,.187],[-1.438,1.089,.197]]
      ],[
        [[.616,2.141,.262],[.688,1.674,.35],[.896,1.161,.395]],
        [[.866,2.122,-.176],[.743,1.67,-.263],[1.043,1.767,-.087],true]
      ]);
      break;
    }
    case 'baysteps-10103442906':{
      const bottom=Math.min(-.08,...path(12,t=>grade(2.17*sin(tau*t),2.17*cos(tau*t))-.08));
      disk(0,0,bottom,.4953-bottom,2.2225,0xbebbb3);
      disk(0,0,.4953,.1016,1.8288,0x26252a);
      post(0,0,2.2225,.5969);
      // Each contour follows one cut aluminum sheet. Round the corners of
      // the drawing before giving it thickness so the wrist ends stay soft.
      function dancer(a,b,t,k,pts){
        const s=new T.Shape(),p=pts.at(-1),first=pts[0];
        s.moveTo((p[0]+first[0])/2,(p[1]+first[1])/2);
        for(let j=0;j<pts.length;j++){
          const [x,y]=pts[j],q=pts[(j+1)%pts.length];
          s.quadraticCurveTo(x,y,(x+q[0])/2,(y+q[1])/2);
        }
        const plate=new T.ExtrudeGeometry(s,{depth:.0836,bevelEnabled:true,bevelThickness:.009,bevelSize:.009,bevelSegments:1,curveSegments:3});
        shape(plate.translate(0,.5969,-.0418).rotateY(t).translate(a,0,b),k);
        contact(a,b,.58,.14,2.71,t,.5969);
      }
      dancer(-.129,-.83,-.395,0xffc914,[
        [-.54,0],[-.16,0],[.23,.643],[.59,.24],[1.14,.49],[1.07,.78],[.64,.61],[.38,1.194],[.35,1.72],
        [.94,1.95],[1.208,2.695],[.881,2.827],[.64,2.242],[.225,2.097],[.483,2.539],[.28,2.92],
        [-.215,2.92],[-.45,2.548],[-.248,2.087],[-.677,2.31],[-.91,2.882],[-1.217,2.741],
        [-.985,2.035],[-.45,1.676],[-.39,1.176],[-.756,.451],[-.947,.206],[-.976,0]
      ]);
      dancer(1.039,.12,1.048,0x1261c8,[
        [-.51,0],[.113,0],[.426,.807],[.956,.626],[1.229,1.218],[.938,1.395],[.73,1.07],[.25,1.343],
        [.257,1.744],[.94,2.047],[1.12,2.784],[.747,2.844],[.622,2.356],[.202,2.108],[.391,2.54],
        [.135,2.901],[-.358,2.847],[-.532,2.437],[-.314,2.057],[-.762,2.081],[-1.192,2.545],[-1.456,2.259],
        [-.936,1.683],[-.48,1.605],[-.539,1.16],[-.92,.845],[-.863,.604],[-.18,.847],[-.273,.339],[-.595,.289]
      ]);
      dancer(-.858,.543,.176,0xe13423,[
        [-.863,0],[-.27,0],[.154,.759],[.627,1.052],[.827,.601],[1.407,.553],[1.402,.869],[1.087,.942],
        [.969,1.53],[.37,1.433],[.482,1.857],[1.435,1.783],[1.613,2.086],[.285,2.315],[.48,2.666],
        [.222,2.918],[-.262,2.916],[-.492,2.535],[-.331,2.143],[-1.263,2.441],[-1.685,1.903],[-1.416,1.622],
        [-1.104,1.991],[-.535,1.675],[-.536,1.232],[-.715,.354],[-1.037,.308],[-1.076,0]
      ]);
      break;
    }
    case 'baysteps-6468818536':{
      floor(0,0,1.1176,1.1176,.144,shade);
      block(0,.217,0,1.041,.146,1.041,stone);
      block(0,.758,0,.907,.95,.907,0xb7aea1);
      block(0,1.261,0,.989,.077,.989,shade);
      block(0,1.348,0,1.067,.098,1.067,stone);
      block(0,.883,.464,.583,.428,.028,0x455046);
      for(let j=0;j<7;j++)block(0,1.017-j*.044,.482,j%3===0?.291:.447,.009,.013,shade);
      contact(0,0,1.067,1.067,1.397);
      plinth=1.397;start=g.vertices.length;
      disk(0,0,0,.054,.407,dark,.383,20);
      sweep([[.118,.735,0,.054,.054],[.09,.884,0,.171,.141],[.038,1.078,0,.139,.11],
        [-.047,1.302,0,.234,.151],[-.079,1.425,0,.193,.126],[-.108,1.531,.02,.084,.083]],bronze,15);
      portrait([-.127,1.635,.047],-1.05,.115,false);
      for(let j=0;j<13;j++)ball(-.123+.098*cos(j*2.4),1.71+.04*sin(j*1.6),.047+.095*sin(j*2.4),.043,.054,.047,dark);
      for(const [hip,knee,foot] of [
        [[-.018,.873,.042],[-.214,.513,.161],[-.334,.109,.243]],
        [[.18,.872,0],[.218,.501,-.03],[.207,.102,-.128]]
      ]){
        rod(hip,knee,.115,bronze,.081);ball(...knee,.083,.094,.086,bronze);
        rod(knee,mix(knee,foot,.44),.079,bronze,.089);
        rod(mix(knee,foot,.44),foot,.089,bronze,.042);
        ball(...add(foot,[-.027,-.01,.054]),.068,.057,.119,bronze);
      }
      for(const [a,b,c] of [
        [[-.249,1.39,0],[-.483,1.573,.024],[-.566,1.853,.11]],
        [[.107,1.367,0],[.392,1.322,.067],[.641,1.294,.153]]
      ]){
        ball(...a,.09,.101,.092,bronze);rod(a,b,.091,bronze,.066);ball(...b,.063,.064,.06,bronze);
        rod(b,c,.067,bronze,.039);ball(...c,.065,.046,.053,bronze);
      }
      // Pleated cloak hanging off the extended arm and gathered over the hip.
      grid(26,10,(u,v)=>[.097+(.16+.245*v)*u+.078*sin(PI*v),1.437-1.363*v-.102*u*(1-v),-.063-.185*v+(.034+.033*v)*sin(31*u)],dark);
      grid(30,5,(u,v)=>[(.157+.056*v)*cos(tau*u)+.075,1.021-.331*v+.066*v*cos(tau*u),(.158+.046*v)*sin(tau*u)+.013*cos(33*u)],bronze);
      rod([-.695,1.778,.073],[-.483,1.897,.131],.021,dark);
      rod([-.54,1.841,.127],[-.597,1.959,.127],.013,edge);
      const tip=[-.219,2.032,.217],heel=[-.542,1.865,.128];
      for(const i of pair)face([tip,add(heel,[-i*.019,i*.041,0]),add(heel,[0,0,.027])],i>0?edge:bronze);
      contact(0,0,.52,.413,3.129,0,1.397);
      break;
    }
    case 'baysteps-6621497633':{
      floor(0,0,.783,.58,.26,shade);
      const n=64,cx=-.026,cy=.949,r=.131;
      // Rays from the bore intersect the outer superellipse. Paired front
      // and rear patches leave the opening truly clear all the way through.
      const polar=(u,v)=>{
        const t=u*tau,dx=cos(t),dy=sin(t);
        let lo=r,hi=2;
        for(let i=0;i<12;i++){
          const d=(lo+hi)/2,rx=(cx+d*dx)/.5842,ry=(cy+d*dy-1.13)/.87;
          if(rx**3*rx+ry**3*ry>1)hi=d;else lo=d;
        }
        const d=r+v*(lo-r);return [cx+d*dx,cy+d*dy];
      };
      const pale=0xd7ccae;
      grid(n,2,(u,v)=>[...polar(u,v),-.1016],pale);
      grid(n,1,(u,v)=>[...polar(u,1),.1016*(1-2*v)],0xb7ab91);

      // Solve each ray against the edge of the painted hollow. A regular
      // colour grid would leave teeth around the curved rim.
      const green=0x358885;
      const profile=Array.from({length:n},(_,i)=>{
        const u=i/n,inner=polar(u,0),outer=polar(u,1);
        const x=(cx+.018)/.318,y=(cy-1.382)/.791;
        const dx=cos(u*tau)/.318,dy=sin(u*tau)/.791;
        const A=dx*dx+dy*dy,B=x*dx+y*dy,C=x*x+y*y-1;
        const edge=(-B+sqrt(B*B-A*C))/A;
        const rim=mix(inner,outer,Math.min(1,(edge-r)/(Math.hypot(outer[0]-cx,outer[1]-cy)-r)));
        const surface=([a,b])=>[a,b,.1016-.081*Math.max(0,1-((a+.018)/.318)**2-((b-1.382)/.791)**2)];
        return {bowl:t=>surface(mix(inner,rim,t)),lip:t=>surface(mix(rim,outer,t)),hole:t=>mix([...inner,-.1016],surface(inner),t)};
      });
      const strip=(key,rows,col)=>grid(n,rows,(u,v)=>profile[Math.round(n*u)%n][key](v),col);
      strip('bowl',7,green);
      strip('lip',1,pale);
      strip('hole',1,0x7e887a);
      contact(0,0,1.14,.204,2,0,.26);
      break;
    }
    case 'baysteps-9828842245':{
      floor(0,0,2.62,1.46,.603,shade);
      block(0,.6315,0,2.476,.057,1.362,0x3f4342);
      const patina=0x394448,lit=0x52615e;
      // The first piece curls under the arm. Preserve both the small
      // opening there and the deeper cut between the two masses.
      sweep([[-.071,.934,.011,.005,.013],[-.227,.93,.036,.214,.307],[-.593,.915,.026,.257,.516],
        [-.899,.917,.026,.233,.559],[-1.103,1.032,.022,.111,.321],[-1.083,1.297,.083,.115,.247],
        [-1.025,1.504,.079,.158,.374],[-.821,1.497,.112,.148,.353],[-.617,1.437,.288,.146,.311],[-.341,1.443,.296,.035,.087]],patina,18,30);
      sweep([[-1.004,1.417,-.061,.142,.278],[-.947,1.696,-.049,.126,.215],
        [-.874,1.882,-.026,.176,.194],[-.786,2.03,-.041,.111,.166],[-.697,2.079,-.053,.018,.029]],lit,16);
      const secondStart=g.vertices.length;
      sweep([[-.181,.953,-.283,.018,.057],[.035,1.078,-.272,.152,.311],[.357,1.236,-.164,.194,.426],
        [.743,1.402,-.016,.209,.511],[.985,1.43,.039,.216,.5],[1.036,1.119,.05,.172,.474],
        [.916,.807,.055,.147,.423],[.839,.692,.051,.043,.187]],patina,18,28);
      sweep([[.211,.979,.228,.019,.062],[.488,1.162,.312,.134,.245],[.708,1.203,.345,.18,.305],
        [.823,.873,.313,.126,.265],[.767,.68,.297,.043,.165]],lit,16);
      lift(secondStart,-.0085);
      contact(0,0,2.46,1.36,.66,0,.603);
      contact(-.651,0,1.01,.88,1.61,0,.66);contact(.708,0,.9,1.071,1.557,0,.66);
      break;
    }
    default:return;
  }
  if(plinth)lift(start,plinth);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geometry.setIndex(g.indices);
  geometry.computeVertexNormals();
  const finish=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x383839,shininess:39});
  reliefFinish(finish);
  const mesh=new T.Mesh(geometry,finish);
  geometry.addEventListener('dispose',()=>finish.dispose());
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
