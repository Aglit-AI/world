import * as T from 'three';
import {sculpture,reliefFinish} from './artGeometry.js';

// Local +z faces the study camera. Yaws and fine relief are interpretations.
// Dimensions in metres. Keep walkable gaps between separate supports.
export function iberia({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const {base,vertices,rgb,indices,frame,grade,contact:C,post:P,block:B,oval:O,
    beam:L,disk:D,tube:Tub,hoop:H,grid:G,face:F}=sculpture(x,z,ground,store,offset);
  const {PI,sin,cos,sqrt,abs}=Math, tau=2*PI, pair=[-1,1];
  const stone=0xaba59e, pale=0xe2daca, dark=0x313235, steel=0xb5c4ca, edge=0x637886,
    bronze=0x495448, gold=0xc38c42, rust=0x924831, verde=0x568178, water=0x578f99;
  frame(0,0,work.yaw);
  function plinth(w,h,d,c=stone){
    B(0,h/2-.04,0,w,h+.08,d,c);
    B(0,h-.04,0,w+.015,.045,d+.015,c);
    C(0,0,w,d,h);
  }
  function radial(n,fn){for(let j=0;j<n;j++)fn(j*tau/n,j)}
  function strip(points,r,c){
    for(let i=1;i<points.length;i++)L(points[i-1],points[i],r,c,r,6);
  }
  function ball(x,y,z,r,c){O(x,y,z,r,r,r,c,0,0,9)}
  switch(id){
  case 'iberia-muro': {
    // Keep the cap level while burying the downhill edge of the pedestal.
    const foot=Math.min(0,...pair.flatMap(i=>pair.map(j=>grade(i*.775,j*.735))))-.08;
    B(0,(.45+foot)/2,0,1.55,.45-foot,1.47,stone);
    B(0,.41,0,1.565,.045,1.485,stone);
    C(0,0,1.55,1.47,.45);
    const c=cos(work.yaw),sn=sin(work.yaw);
    B(0,1.5,0,1.53,2.1,.33,stone);
    for(let j=0;j<16;j++)B((j-7.5)*.095,2.54,0,.1,.12+.09*sin(j*7),.34,stone,0,.16*sin(j));
    for(let j=0;j<6;j++){
      const a=(j-2.5)*.224,y=.74+.30*j,s=j%2?1:-1;
      ball(a,y,s*.19,.178,pale);
      // Limit each projecting sphere to its own vertical span.
      if(store)store.add({x:x+offset.x+a*c+s*.19*sn,z:z+offset.z+s*.19*c-a*sn,r:.178,
        lo:offset.y+base+y-.178,top:offset.y+base+y+.178,kind:'thing',fixed:true,crossbar:true});
      H(a,y,-s*.167,.17,.008,edge,0,0,22);
    }
    C(0,0,1.54,.38,2.59);
    break;
  }
  case 'iberia-venus': {
    plinth(.5,.46,.41);
    B(0,1.46,0,.46,2,.34,edge);
    for(const s of pair)for(let i=0;i<5;i++){
      const y=.66+i*.4;
      G(10,7,(u,v)=>[(u-.5)*.5,y+(v-.5)*.4,s*(.18+.055*sin(PI*u)*sin(PI*v+i))],i%2?steel:0x99aab1);
      for(let j=-2;j<=2;j++)ball(j*.093,y-.18,s*(.19+.055*cos(j*.56)*sin(i+.16)),.012,dark);
    }
    C(0,0,.5,.46,2.46);
    break;
  }
  case 'iberia-permutacion': {
    D(0,0,-.06,1.06,.49,pale,.49,3);
    const pivot=new T.Vector3(0,1.9,0),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(1,1,1).normalize(),new T.Vector3(0,1,0));
    for(let k=0;k<3;k++)for(let i=-2;i<=2;i++){
      const a=[1.04,1.04,1.04],p=[0,0,0];a[k]=.017;p[k]=i*.25;
      const g=new T.BoxGeometry(...a).translate(...p).applyQuaternion(q).translate(...pivot.toArray());
      // Transform corners once into the shared local frame.
      const v=g.attributes.position;
      for(let j=0;j<24;j+=4)F([0,1,3,2].map(t=>new T.Vector3().fromBufferAttribute(v,j+t).toArray()),[steel,edge,0xdbe7ef][k]);
      g.dispose();
    }
    P(0,0,.73,2.8);
    break;
  }
  case 'iberia-mediterranea': {
    plinth(.8,.6,.8);
    for(const s of pair)for(let k=0;k<4;k++)G(22,1,(u,v)=>{
      const a=(k+v)*PI/2+u*2.3;
      return [s*1.85*u,.81+u*.84+.28*sin(5*u+s*.48)+.22*cos(a),s*.23*sin(a)];
    },[0xe8341c,0xb31116,0xff4231,0xaf1c11][k]);
    C(0,0,3.7,.5,1.9);
    break;
  }
  case 'iberia-ubu': {
    plinth(.83,.75,.83);
    O(0,1.35,0,.55,.62,.46,dark,-.18);
    O(-.1,2,0,.39,.4,.31,bronze,.23);
    for(const s of pair){
      O(.23*s,.91,0,.21,.19,.26,bronze);
      L([s*.22,1.55,.32],[s*.33,1.66,.52],.1,gold,.009);
      ball(s*.15-.09,2.08,.29,.053,gold);
    }
    Tub([[-.32,1.28,.36],[0,1.1,.43],[.33,1.31,.365]],.021,bronze);
    L([-.12,1.95,.23],[-.1,1.93,.48],.09,gold,.014);
    P(0,0,.53,2.4);
    break;
  }
  case 'iberia-movil': {
    for(const s of pair){
      for(const a of pair){
        B(a*1.49,3,s*.1,.024,3,.025,steel);
        B(0,3+a*1.49,s*.1,3,.024,.025,steel);
        L([a*1.2,4.5,s*.1],[a*1.1,5,s*.1],.014,edge);
      }
      for(let i=-24;i<=24;i++)B(i*.055,3,s*.1,.018,2.98,.018,s>0?steel:edge,0,s*.081);
    }
    // The suspended lower rail is above the step probe but within head reach.
    if(store)store.add({x:x+offset.x,z:z+offset.z,hx:1.5,hz:.115,c:cos(work.yaw),s:sin(work.yaw),
      lo:offset.y+base+1.5,top:offset.y+base+4.5,kind:'thing',fixed:true,crossbar:true});
    break;
  }
  case 'iberia-proyecto': {
    for(const s of pair){
      const p=[[-.91*s,0,-.8*s],[.6*s,0,s],[.92*s,1.18,.29*s],[-.34*s,2.1,-s],[-.67*s,.74,.44*s]];
      for(let j=0;j<3;j++)F([p[j],p[j+1],p[4]],j===1?0xab5433:rust);
      strip(p,.012,0x653726);
    }
    // Fit the folded plates parallel to the north footway, clear of its centerline.
    C(0,0,2.34,1.58,2.12,-.4231);
    break;
  }
  case 'iberia-toros': {
    plinth(.87,.87,.87);
    radial(3,a=>L([.32*cos(a),.86,.32*sin(a)],[0,1.55,0],.04,bronze,.16));
    for(const s of pair){
      O(0,1.77,.12*s,.21,.6,.22,bronze,-s*.21);
      O(.17*s,2.27,.12*s,.17,.34,.21,bronze,s*.25);
      for(const t of pair)L([s*.18,2.4,s*.12+t*.1],[s*.33,2.82,s*.12+t*.27],.079,bronze,.005);
      ball(s*.29,2.33,s*.12,.029,dark);
    }
    P(0,0,.38,2.75);
    break;
  }
  case 'iberia-triptico': {
    for(let k=-1;k<=1;k++){
      const p=(u,v)=>[k*3.5+3.5*(u-.5),1.63+k*(u-.5)*1.1+(v-.5)*(k?2.36:3.28),.45*sin(PI*u)*cos(PI*v)];
      for(let i=0;i<=44;i++)strip([p(i/44,0),p(i/44,.5),p(i/44,1)],.012,edge);
      for(let i=0;i<=22;i++)strip([p(0,i/22),p(.5,i/22),p(1,i/22)],.015,steel);
    }
    C(0,0,10.6,.95,3.5);
    break;
  }
  case 'iberia-relieve': {
    for(let i=0;i<24;i++){
      const x=(i-11.5)*9.4/24,d=i<12?.08:-.03;
      // Keep the crest level and seat each fold in the sloping ground.
      const bottom=Math.min(-.04,grade(x,d)-.14);
      B(x,(1.69+bottom)/2,d,.42,1.69-bottom,.09,i%2?stone:0x989797,(i%2?1:-1)*.38);
      B(x,1.65,d,.42,.045,.093,pale,(i%2?1:-1)*.38);
    }
    C(0,0,9.4,.35,1.69);
    break;
  }
  case 'iberia-plaza': {
    plinth(2.7,1,2.7,dark);
    radial(4,a=>{
      for(let i=0;i<22;i++){
        const t=(i+.5)/22,h=1.2-1.1*sqrt(1-t*t);
        B(1.19*t*cos(a),1+h/2,-1.19*t*sin(a),.056,h,.16,i%3?verde:0x507d70,a);
      }
    });
    C(0,0,2.4,2.4,2.2);
    break;
  }
  case 'iberia-cascada': {
    for(let i=-4;i<=4;i++){
      const f=u=>2.5*(1-u)+.31*cos(i*PI)*sin(4*PI*u)*sin(PI*u);
      G(40,1,(u,v)=>[i*.88+(v-.5)*.87,f(u),24*u-12],i%2?pale:0xcbdadb);
      for(const s of pair)G(40,1,(u,v)=>[i*.88+s*.435,f(u)*v,24*u-12],stone);
      F([[i*.88-.435,0,-12],[i*.88-.435,f(0),-12],[i*.88+.435,f(0),-12],[i*.88+.435,0,-12]],stone);
      if(store){
        // Match the forty rendered spans of each wave, including its low toe.
        const heights=Array.from({length:41},(_,k)=>offset.y+base+f(k/40));
        const c=cos(work.yaw),s=sin(work.yaw);
        const cx=x+offset.x+i*.88*c,cz=z+offset.z-i*.88*s;
        const sampleTop=(a,b)=>{
          const t=Math.max(0,Math.min(40,((a-cx)*s+(b-cz)*c+12)/.6));
          const k=Math.min(39,Math.floor(t));
          return heights[k]+(heights[k+1]-heights[k])*(t-k);
        };
        store.add({x:cx,z:cz,hx:.435,hz:12,c,s,lo:-Infinity,top:heights[0],
          kind:'thing',fixed:true,sampleTop});
      }
    }
    break;
  }
  case 'iberia-alas': {
    plinth(.86,.65,.86,dark);
    for(let j=0;j<5;j++)B(0,.11*j+.08,0,.87,.012,.87,edge);
    for(const s of pair){
      F([[0,.65,.3],[s*.34,.65,-.22],[s*.34,1.55,-.22],[0,1.33,.3]],s>0?steel:edge);
      F([[0,1.33,.3],[s*.34,1.55,-.22],[s*.4,2.25,.12],[s*.12,2,.39]],s>0?edge:steel);
      L([0,1.33,.3],[s*.34,1.55,-.22],.016,pale);
    }
    C(0,0,.8,.76,2.2);
    break;
  }
  case 'iberia-pliegue': {
    for(const [a,b] of [[0,1],[-1,-.8],[1,-.8]])O(a,.08,b,.24,.15,.21,stone);
    for(const s of pair){
      const p=[0,.21,1],q=[s,.21,-.8],r=[s*.18,1.42,-1.1],t=[s*1.14,.93,.64];
      F([p,q,r],rust);F([p,q,t],0xb2633a);
      F([r,q,[s*1.12,1.06,-.93]],0x753525);
      strip([t,p,r,q],.017,0x643021);
    }
    C(0,0,2.25,2.12,1.4);
    break;
  }
  case 'iberia-castilla': {
    for(let j=0;j<8;j++){
      const a=(j%4-1.5)*.98,b=j<4?-.7:.7,t=(j%2?1:-1)*.77;
      for(const s of pair){
        B(a+s*1.38*cos(t),1.5,b-s*1.38*sin(t),.22,3,.18,rust,t);
        B(a,1.5+1.39*s,b,2.57,.22,.18,0xa75232,t);
      }
    }
    C(0,0,5,3.65,3);
    break;
  }
  case 'iberia-madrono': {
    plinth(.95,.75,.95);
    B(0,2.42,0,.52,3.4,.52,stone);
    D(0,0,4.12,.18,.37,stone,0,4);
    for(const s of pair){
      Tub(Array.from({length:25},(_,j)=>{
        const a=j*PI/12,r=1.34+.39*cos(5*a);
        return [r*cos(a),3.84+1.32*sin(a)+.19*cos(4*a),s*(.52+.45*sin(3*a))];
      }).slice(0,-1),.082,0x236348,true);
      for(let j=0;j<4;j++)L([0,3+j*.25,0],[.94*s,3.25+j*.26,s*.37],.052,verde);
    }
    C(0,0,.55,.55,4.3);
    break;
  }
  case 'iberia-manolona': {
    const c=0x735047;
    O(-3.58,2.02,-.36,2.31,1.99,2.43,c,-.28);
    O(-1.21,1.61,.23,2.79,1.57,2.36,0x874e36,.14);
    O(2.15,2.67,-.28,2.41,1.76,1.97,c,.43);
    O(4.65,3.71,-.18,1.32,1.23,1.48,0x945940,.45);
    Tub([[-4,2,1],[-2.5,3.7,1],[.6,1.07,2],[3.6,2.29,1],[4.4,3.8,0]],.85,c);
    Tub([[.1,1,-.8],[1,3.85,-1],[3.4,4.1,-1.4],[5.21,1,-.66]],.68,0x8f5c47);
    C(0,0,11,5,4.3);
    break;
  }
  case 'iberia-paz': {
    plinth(3.1,.66,2.9);
    for(const s of pair){
      B(.49*s,2.18,0,.72,3.4,.88,rust,0,s*.22);
      Tub([[0,2,.1],[s*1.76,2.45,.56],[s*1.92,4.32,-.28],[0,5.36,-.54],[-s*.92,4.35,.48],[0,3,.64]],.235,steel,true);
    }
    G(44,1,(u,v)=>[(.52+v*.75)*cos(10*u),3+u*5.4,(.52+v*.75)*sin(10*u)],rust);
    P(0,0,1.72,5.5);
    break;
  }
  case 'iberia-lissitzky': {
    plinth(1.68,.15,1.68);
    B(0,.2,0,1.35,.12,1.35,dark);
    for(const s of pair){
     B(.39*s,3.26,.36*s,.22,6,.28,stone);
     for(let i=0;i<5;i++){
       B(0,2.86+i*.72+s*.17,0,1.15,.19,.2,pale,-.74);
       B(-.36*s,2.86+i*.72+s*.17,-.36*s,.18,.19,.23,stone);
     }
    }
    C(0,0,1,1,6.26);
    break;
  }
  case 'iberia-carretero': {
    plinth(2.7,.38,1);
    for(const s of pair){
      const h=2.8+s*.4;
      G(1,1,(u,v)=>[s*.7+u-.5,.38+v*(h-.45*u),s*.22*u],rust);
      B(.7*s,.42,0,1,.08,.58,dark);
      for(let j=0;j<3;j++){
        ball(.7*s,.93+.51*j,.12*s,.11+.032*j,dark);
        H(.7*s,.93+.51*j,.12*s,.12+.032*j,.017,gold,0,0,18);
      }
    }
    for(const y of [1.44,1.95])L([-1.3,y,-.21],[1.3,y,.21],.079,steel);
    C(0,0,2.46,.55,3.5);
    break;
  }
  case 'iberia-paloma': {
    D(0,0,-.08,3.23,.09,edge,.23);
    for(const s of pair){
      F([[-1.74,3.78,0],[1.6,4.32,s*.61],[.29,2.72,s*.14]],s>0?pale:steel);
      G(10,1,(u,v)=>[.13+u*.62+v*(1-u),3.21+u*(1+s*.24)+.34*sin(PI*u),s*(.13+u*1.55)],steel);
      H(-.91,3.85,s*.23,.24,.04,dark);
    }
    L([-.91,3.85,-.23],[-.91,3.85,.23],.063,edge);
    L([-1.88,3.49,0],[-1.42,4.18,0],.018,bronze);
    for(let i=0;i<4;i++)O(-1.86+i*.1,3.65+i*.14,0,.12,.036,.045,verde,i%2?1.5:.2);
    P(0,0,.2,3.15);
    break;
  }
  case 'iberia-encuentros': {
    B(-.82,.75,0,.58,1.57,.65,rust);
    B(0,1,0,2.74,.45,.49,rust);
    for(let j=0;j<3;j++){
     const a=j*PI/2;
     for(const s of pair)G(12,3,(u,v)=>{
       const t=(u-.22)*2.05,r=.77+.19*cos(v*tau),w=s*(.21+r*sin(t)),b=.73+.2*sin(v*tau);
       return [w*cos(a)+b*sin(a),1.21+r*cos(t),b*cos(a)-w*sin(a)];
     },j===1?0x7c3d28:rust);
    }
    C(0,0,2.8,2.25,2.25);
    break;
  }
  case 'iberia-piramides': {
    for(const s of pair){
      for(let j=0;j<18;j++){
        const ring=u=>pair.flatMap(t=>[[-t*1.9*(1-u),u*3.5,t*3.1*(1-u)],[t*1.9*(1-u),u*3.5,t*3.1*(1-u)]]).map(([x,y,z])=>[x+4*s,y,z]);
        const a=ring(j/18),b=ring((j+1)/18);
        for(let k=0;k<4;k++)F([a[k],a[(k+1)%4],b[(k+1)%4],b[k]],j===17?steel:[dark,stone,pale,edge][j%4]);
      }
      C(4*s,0,3.8,6.2,3.5);
    }
    break;
  }
  case 'iberia-poliedros': {
    D(0,0,-.07,.55,2.19,pale,2.75);
    D(0,0,.48,.02,2.58,water);
    H(0,.5,0,2.65,.085,pale,PI/2);
    radial(30,a=>{
      const p=(r,h)=>[r*cos(a),h,r*sin(a)];
      Tub([p(2.45,.48),p(2,1.25),p(1.42,1.5),p(.8,1.24)],.019,0xaddfe8,false,5,7);
    });
    for(const s of pair){
     B(s*.8,1.5,.8*s,.43,2,.43,rust);
     B(0,1.5+s*.78,.8*s,2.05,.44,.44,rust);
    }
    B(.8,2.28,0,.43,.44,2.05,rust);
    B(-.8,.72,0,.43,.44,2.05,rust);
    P(0,0,2.75,.51);C(0,0,2,2,2.5);
    break;
  }
  case 'iberia-mamut': {
    const fur=0x77503a;
    O(.53,2.08,0,1.88,1.34,1.01,fur,.14);
    O(-.68,2.44,0,1.1,1.3,1,0x694535);
    O(-1.55,2.51,0,.87,.96,.75,fur);
    for(const s of pair){
     for(const a of [-.72,1.58]){
       L([a+.12*s,.06,s*.57],[a,2,s*.52],.33,fur,.49);
       O(a+.12*s,.13,s*.57,.38,.2,.37,0x55372a);
       P(a+.12*s,s*.57,.38,1.7);
     }
     O(-1.12,2.51,s*.77,.45,.54,.14,0x603924,-.2);
     ball(-1.97,2.65,s*.64,.071,dark);
     Tub([[-1.86,2.23,s*.46],[-2.51,1.37,s*.75],[-3.33,1.28,s*.95],[-3.65,1.76,s*.71]],.099,pale);
     L([-3.65,1.76,s*.71],[-3.6,2.08,s*.53],.097,pale,.004);
    }
    Tub([[-2.06,2.55,0],[-2.34,1.61,0],[-2.38,.46,0],[-2.79,.31,0]],.217,fur);
    // The low trunk projects beyond the raised body contact.
    P(-2.38,0,.217,1.61,.24);
    P(-2.585,0,.217,.60,.17);
    P(-2.79,0,.217,.53,.09);
    Tub([[2,2.53,0],[2.42,1.7,0],[2.34,1.18,.18]],.067,fur);
    C(-.07,0,4.9,1.85,3.52,0,.76);
    break;
  }
  case 'iberia-topos': {
    function support(x,z,w,h,d){
      let bottom=0;
      for(const i of pair)for(const j of pair)
        bottom=Math.min(bottom,grade(x+i*w/2,z+j*d/2)-.03);
      B(x,(h+bottom)/2,z,w,h-bottom,d,rust);
    }
    for(const s of pair){
     const wall=(x,y,z,w,h,d)=>B(x,y,z,w,h,d,rust);
     for(let k=0;k<22;k++){
      const t=(k+.5)/22,a=s*(.09+1.5*t),h=2.2-(.69+.82*sqrt(1-(2*t-1)**2));
      wall(a,2.2-h/2,0,.071,h,.39);
     }
     support(1.52*s,0,.19,1.56,.39);
     support(.65*s,-.55,.24,2.16,1.25);
    }
    support(0,0,.23,2.2,.4);
    C(0,-.44,3.2,1.43,2.2);
    break;
  }
  case 'iberia-cara': {
    const red=0xd72719,blue=0x1056a5;
    const bottom=Math.min(0,grade(-2.35,-.5)-.03,grade(-2.35,.5)-.03,
      grade(2.35,-.5)-.03,grade(2.35,.5)-.03);
    B(0,(12.5+bottom)/2,0,4.7,12.5-bottom,1,pale);
    for(let j=0;j<15;j++)for(let i=-2;i<=2;i++)L([i*.86, .47+j*.83,.48],[i*.86,.47+j*.83,.59],.26,red,.26,9);
    for(const [a,c] of [[[-2,1,-.1,-2.34,-1.39,.21,1.66],blue],[[1.72,-1.05,-1.78,.1,2.25,1.96,.5],0xf2c347]]){
     const path=a.map((u,i)=>[u,.65+i*2.28,.91]);
     Tub(path,.62,dark);Tub(path.map(([x,y,z])=>[x,y,z+.21]),.49,c);
    }
    O(.22,8,1.5,1.46,1.1,.34,pale,.34);
    O(.51,8,1.79,.54,.83,.24,dark,.4);
    Tub([[-1.53,5,1.52],[0,4.21,1.65],[1.84,5.32,1.47]],.33,red);
    C(0,.4,5,2.4,14.8);
    break;
  }
  case 'iberia-pluja': {
    radial(48,a=>{
     const u=2.6*cos(a),v=2.6*sin(a);
     L([u,Math.min(0,grade(u,v)-.03),v],[u,3.9,v],.034,edge);
    });
    for(const h of [.14,3.78])H(0,h,0,2.6,.069,edge,PI/2);
    radial(5,(a,j)=>{
     const x=1.47*cos(a),z=1.47*sin(a);
     O(x,.5,z,.42,.56,.39,bronze);
     O(x,.99,z,.32,.52,.29,bronze,.13);
     O(x,1.55,z,.18,.24,.2,bronze);
     ball(x-.15*cos(a),1.54,z-.15*sin(a),.068,bronze);
     for(const s of pair)L([x+s*.24,1.27,z],[x+s*.32,.77,z+.19],.097,bronze);
    });
    P(0,0,2.6,3.9);
    break;
  }
  case 'iberia-barcino': {
    const letters=[[[0,0],[0,3],[1.6,3],[2,2.38],[1.3,1.6],[0,1.6],[1.6,1.6],[2.2,.84],[1.66,0],[0,0]],[[0,0],[1,3],[2.2,0]],[[0,0],[0,3],[1.6,3],[2,2.2],[1.5,1.45],[0,1.45],[1.14,1.45],[2.31,0]],[[2,2.77],[1.18,3],[.3,2.4],[0,1.35],[.4,.36],[1.2,0],[2,.19]],[[1,0],[1,3]],[[0,0],[0,3],[2,0],[2,3]],[[1,0],[.21,.37],[0,1.5],[.28,2.63],[1,3],[1.77,2.6],[2,1.5],[1.8,.35],[1,0]]];
    letters.forEach((line,j)=>{
     const a=(j-3)*1.62,start=vertices.length;
     strip(line.map(([u,v])=>[a+(u-1)*.55,.1+v*.5,j===2?.09*v:0]),j===4?.21:.13,j===5?steel:bronze);
     if(j===1)B(a,.76,0,.69,.12,.24,bronze);
     // Seat each rigid letter separately on the sloping plaza.
     let foot=Infinity,top=-Infinity;
     for(let i=start;i<vertices.length;i+=3){
       const y=vertices[i+1];
       top=Math.max(top,y);
       if(y<.25)foot=Math.min(foot,y+base-ground(x+vertices[i],z+vertices[i+2]));
     }
     const lift=-foot-.025;
     for(let i=start+1;i<vertices.length;i+=3)vertices[i]+=lift;
     C(a,0,j===4?.45:1.32,.36,top+lift);
    });
    break;
  }
  case 'iberia-esportistes': {
    plinth(1.54,1.75,1.16);
    for(const s of pair){
     G(14,1,(u,v)=>[3*u-1.5,1.79+.32*v+.23*sin(u*7+s),s*.39],edge);
     F([[0,2.19,0],[s*1.55,2.53,.14*s],[s*.18,4.68-.58*(s+1),0]],steel);
    }
    L([0,1.75,0],[0,4.7,0],.053,dark);
    P(0,0,.053,4.7,1.75);
    F([[-1.62,2.33,.21],[1.64,2.63,.21],[.84,1.99,.21],[-.92,2,.21]],bronze);
    C(0,0,3.21,.86,2.65,0,1.65);
    break;
  }
  case 'iberia-pati': {
    for(const s of pair){
     Tub([[-2.63,2.32,s],[-1.3,.62,s*.92],[.1,.16,s*.67],[2.4,.68,s*.47]],.146,steel);
     for(let j=0;j<6;j++)L([j*.6-1.5,.35+abs(j-3)*.17,s*.74],[.74,1+j*.84,0],.051,edge);
    }
    L([.61,.17,0],[.84,5.56,0],.1,steel);
    Tub([[.84,5.56,0],[-1.11,3.65,.28],[-2.31,1.93,0],[.64,.65,0]],.14,steel);
    C(0,0,4.8,1.89,2.15);
    break;
  }
  case 'iberia-barres': {
    for(let j=0;j<4;j++){
     const x=(j-1.5)*2.28;
     for(let k=0;k<4;k++)G(22,1,(u,v)=>{
       const t=(k+.5)*PI/2+u*1.66;
       return [x+.57*cos(t)-(v-.5)*1.14*sin(t),6*u,.57*sin(t)+(v-.5)*1.14*cos(t)];
     },[pale,stone,0xd8cbc0,0xe7dbce][k]);
     B(x,5.98,0,1.14,.04,1.14,pale, -1.66-PI/4);
     C(x,0,1.36,1.36,6);
    }
    break;
  }
  case 'iberia-cigonya': {
    D(0,0,-.04,.31,1.46,stone,1.57);
    D(0,0,.27,.05,1.46,water);
    H(0,.34,0,1.49,.086,pale,PI/2);
    D(0,0,.32,.7,.72,stone,.51);
    O(0,1.31,0,.25,.34,.25,bronze);
    D(0,0,1.5,.31,.13,bronze,.09);
    H(0,1.81,0,.095,.02,bronze,PI/2);
    for(const s of pair)L([-.56,1,s*.12],[-.61,1.92,s*.14],.025,bronze);
    O(-.64,2,0,.41,.22,.24,bronze,.28);
    Tub([[-.49,2.08,0],[-.6,2.59,0],[-.36,2.74,0],[-.18,2.47,0]],.075,bronze);
    L([-.18,2.47,0],[0,1.8,0],.058,bronze,.006);
    O(.53,1.28,0,.26,.38,.22,bronze,.38);
    O(.37,1.62,0,.18,.17,.16,bronze);
    L([.34,1.61,0],[.12,1.73,0],.104,bronze,.022);
    for(const s of pair)L([.43,1.72,s*.09],[.48,1.91,s*.1],.066,bronze,0);
    Tub([[.62,1.15,0],[.94,1.13,.15],[.68,1,.28],[.31,1,.31]],.104,bronze);
    P(0,0,1.55,.35);P(0,0,.79,2.67);
    break;
  }
  case 'iberia-onades': {
    for(let i=0;i<7;i++){
      const r=42-i*4.4,z=(i-3)*3.45;
      Tub(Array.from({length:25},(_,k)=>[r*cos(k*PI/24),r*sin(k*PI/24),z]),.39,steel,false,8,36);
      for(const s of pair){
        D(s*r,z,-.12,.34,.71,edge);
        P(s*r,z,.61,3.8);
      }
    }
    break;
  }
  case 'iberia-estel': {
    for(let j=0;j<4;j++){
     const y=1.25+2.48*j,a=[0,.42,.2,.72][j],t=[.06,-.22,.32,.08][j];
     frame(a,0,work.yaw+t);
     B(0,y,0,2.96,2.45,2.97,0x83452f);
     for(const s of pair){
      B(0,y,s*1.495,2.66,1.46,.03,0x364749);
      B(1.495*s,y,0,.03,1.46,2.66,0x3f5051);
      for(let k=-2;k<=2;k++){
       B(.59*k,y,s*1.53,.063,1.51,.048,rust);
       B(s*1.53,y,.59*k,.048,1.51,.063,rust);
      }
      B(0,y+1.18*s,0,3.11,.095,3.11,0x512e22);
     }
     C(0,0,3,3,y+1.23,0,j?y-1.24:-Infinity);
    }
    break;
  }
  case 'iberia-goliat': {
    for(const [a,b,u,v] of [[-4,2,-5,.2],[3,2,5,.1],[1,-3,-1,-.3]]){
      // Sink the full tilted rim of each leg into the park slope.
      strip([[a,Math.min(0,grade(a,b)-.07),b],[a*.8,5,b*1.17],[u,10,v],[u*.87,14,v]],.23,dark);
      P(a,b,.49,5);
    }
    const mask=new T.Shape();
    mask.moveTo(-6.4,17);mask.lineTo(5.6,18);mask.lineTo(6.2,9);mask.lineTo(-4.6,7.7);mask.closePath();
    for(const [a,y,w,h] of [[-2.6,14.7,1.28,.81],[2.5,15.3,1.47,.73],[0,12.7,.54,1.03],[.6,10.3,2.25,.45]]){
     const hole=new T.Path();hole.absellipse(a,y,w,h,0,tau,true);mask.holes.push(hole);
    }
    const skin=new T.ExtrudeGeometry(mask,{depth:.19,bevelEnabled:false,curveSegments:9});
    const v=skin.attributes.position;
    for(let j=0;j<v.count;j+=3)F([0,1,2].map(k=>[v.getX(j+k),v.getY(j+k),v.getZ(j+k)]),0xfaf7ee);
    skin.dispose();
    break;
  }
  case 'iberia-paviment': {
    // Keep paving flush and traversable.
    for(let i=-16;i<=16;i++)for(let j=-16;j<=16;j++){
     const a=i*.24,b=j*.24;
     if(a*a+b*b>15.4)continue;
     let c=0xe7dfcc;
     if((a+.58)**2+(b+.42)**2<7.6)c=0xe7be28;
     if((a-1.41)**2+(b-.28)**2<2.9)c=0x1762ae;
     if((a+.48)**2+(b-1.27)**2<1.4)c=0xd42c21;
     if(abs(a-.42*sin(b*1.3)+.33)<.17||abs(b+.73-.28*a)<.15||abs(a*a+b*b-13.9)<.89||((a+1.7)**2+(b+1.53)**2<.45))c=dark;
     B(a,.002,b,.237,.063,.237,c);
    }
    break;
  }
  case 'iberia-picasso': {
    plinth(4.4,.19,4.4,edge);
    for(const s of pair)for(const t of pair){
     B(s*2,2.19,t*2,.05,4,.05,steel);
     B(s*2,2.19+2*t,0,.05,.05,4,steel);
     B(0,2.19+2*t,s*2,4,.05,.05,steel);
    }
    B(0,1.6925,-.68,2.7,3.005,.56,0x674025);
    B(0,2,-.38,1.2,1.8,.058,steel);
    B(0,.78,.31,2.6,.68,1.15,0x9c5739);
    for(const s of pair){
     B(s*1.17,1,.31,.26,.86,1.19,0x75402b);
     B(s,1.99,-.34,.6,2.21,.11,0x83573c);
     ball(s*.79,2,-.24,.05,gold);
    }
    for(let j=0;j<9;j++)B(0,1.72,.36,3.64,.061,.064,dark,.28*sin(j),j*.34);
    for(let j=-9;j<=9;j++)L([j*.2,.2,2],[j*.2,4.18,2],.007,0xadcdd1);
    C(0,0,4.05,4.05,4.215);
    break;
  }
  case 'iberia-peix': {
    const curve=(u,v)=>[55*u-27.5,8+27*sin(PI*u)**.73*(1-.48*v*v)+5*u*v,13*v*(.14+.86*sin(PI*u)**.7)];
    for(let j=0;j<=26;j++)Tub(Array.from({length:15},(_,i)=>curve(i/14,j/13-1)),.089,j%3?gold:0xedbd64,false,4,17);
    for(let i=0;i<=33;i++)Tub(Array.from({length:9},(_,j)=>curve(i/33,j/4-1)),.095,0xb97d38,false,4,10);
    for(const s of pair)for(const t of pair){
     const p=curve(.5+s*.37,t);
     // Extend the downhill posts to the promenade without moving the lattice.
     const foot=Math.min(0,grade(p[0],p[2])-.12);
     L([p[0],foot,p[2]],p,.29,edge);P(p[0],p[2],.33,p[1]);
    }
    break;
  }
  case 'iberia-maman': {
    // Individual bronze rods bound around a hollow core. The last knuckle
    // stays above the local promenade even where the riverbank slopes down.
    const iron=0x392f2a,polish=0x887059,oxide=0x56463c;
    // Low wound bronze collar under the leg roots, above the open sling.
    O(0,7.19,-.38,.87,.71,.98,iron,-.14);
    O(.06,7.37,.62,.49,.35,.46,iron);
    for(let k=0;k<5;k++){
      const loop=Array.from({length:18},(_,i)=>{
        const a=i*tau/18,r=.84+.047*sin(3*a+k)+.025*k;
        return [r*cos(a),6.66+.157*k+.09*sin(a+k*.73),1.09*r*sin(a)-.38];
      });
      Tub(loop,.099,k%2?iron:oxide,true,6,24);
    }
    radial(8,(a,j)=>{
      const t=a+.21*sin(13*j),h=8.79+.31*cos(3*a);
      const pt=(r,y,b=t)=>[4.475*r*cos(b),y,5.135*r*sin(b)];
      const foot=pt(1,0);
      const level=grade(foot[0],foot[2]);
      foot[1]=level-.052;
      const leg=[pt(.14,7.39),pt(.37,h-.68),pt(.55,h),pt(.7,h-.27),
        pt(.87,6.34,t+.07),pt(.96,3.81+level*.28,t+.09),pt(.92,2.38+level*.68),foot];
      const widths=[.155,.19,.145,.128,.117,.086,.072,.035];
      for(let k=1;k<8;k++){
        L(leg[k-1],leg[k],widths[k-1],iron,widths[k],8);
        if(k<7)O(...leg[k],widths[k]+.023,widths[k]*1.22,widths[k]+.018,oxide,0,0,7);
      }
      // Weathered seams on the long, slightly twisted castings.
      for(const s of pair){
        const seam=leg.map(([u,y,v],k)=>{
          const w=widths[k]*s;
          return [u-w*sin(t+k*.41),y,v+w*cos(t+k*.41)];
        });
        for(let k=1;k<8;k++)L(seam[k-1],seam[k],.038-k*.0029,s<0?polish:oxide,.034-k*.003,4);
      }
      P(foot[0],foot[2],.23,3.8);
    });
    // Opposed strands cross between the rings. Leave the marble visible.
    radial(12,a=>{
      for(const s of pair){
        const wire=(r,y,t)=>[r*cos(t),y,r*sin(t)-.43];
        Tub([wire(.84,6.74,a),wire(.82,6.15,a+s*.53),
          wire(.64,5.77,a+s*.94),wire(.26,5.54,a+s*1.26)],.018,edge,false,4,7);
      }
    });
    for(const [r,y] of [[.27,5.54],[.64,5.77],[.82,6.15],[.85,6.47]])
      H(0,y,-.43,r,.022,edge,PI/2,0,24);
    radial(4,a=>{
      const rib=(r,y,t)=>[r*cos(t),y,r*sin(t)-.43];
      Tub([rib(.86,6.73,a),rib(.86,6.15,a+.42),rib(.65,5.73,a+.74),
        [0,5.48,-.43]],.054,oxide,false,5,9);
    });
    radial(9,a=>O(.54*cos(a),6.03+.16*cos(3*a),.54*sin(a)-.43,.17,.23,.17,pale,0,0,7));
    radial(5,a=>O(.28*cos(a),5.78+.06*cos(3*a),.28*sin(a)-.43,.16,.205,.16,pale,0,0,7));
    break;
  }
  case 'iberia-tree': {
    radial(3,a=>L([.72*cos(a),0,.72*sin(a)],[.22*cos(a),11.98,.22*sin(a)],.13,edge));
    for(let i=0;i<73;i++){
     const t=i/72,a=i*tau/3+i*.254,r=1.51-.94*t**3;
     O(r*cos(a),.69+11.61*t,r*sin(a),.68,.68,.68,[0xb6c6ce,0x91a6b1,0xd9e1e3][i%3],0,0,8);
    }
    P(0,0,2.18,12.9);
    break;
  }
  case 'iberia-fire': {
    for(let j=-2;j<=2;j++){
     const a=j*2.57,h=2.92+.61*cos(4*j);
     D(a,0,-.1,.21,.32,dark);
     H(a,.12,0,.26,.039,edge,PI/2);
     radial(6,(t,k)=>{
       const l=h*(k===0?1:.56+.23*sin(4*t+j));
       G(7,7,(u,v)=>{
         const d=(1-u)*(.13+.13*sin(u*PI));
         return [a+.16*cos(t)+d*cos(v*tau)+u*.24*sin(6*u+j),.13+u*l,.15*sin(t)+d*sin(v*tau)];
       },k%2?0xffb134:0xff6524);
     });
     P(a,0,.44,h);
    }
    break;
  }
  case 'iberia-puppy': {
    // Tangent rosettes sit on the planted surface. Vary petal rotation,
    // size and colour in broad beds instead of axis-aligned floating spikes.
    const leaf=0x41632a;
    const flowers=[0xad2041,0xffbe26,0xd94c78,0xffefd2,0x64822e,0x554689];
    const bed=(a,b,c)=>flowers[Math.floor(3+2.94*sin(a*1.8+sin(c*2.4)+b))];
    function clump(x,y,z,w,h,d,n,tint){
      // Colour the planting beneath the petals so distant beds stay legible.
      const skin=(i,j)=>{
        const t=tau*i/16,u=PI*(j/10-.5);
        return [x+w*cos(u)*cos(t),y+h*sin(u),z+d*cos(u)*sin(t)];
      };
      for(let i=0;i<16;i++)for(let j=0;j<10;j++){
        const mid=skin(i+.5,j+.5);
        const ink=tint??bed(...mid);
        const q=[skin(i,j),skin(i,j+1),skin(i+1,j+1),skin(i+1,j)];
        if(j===0)q.pop();
        if(j===9)q.splice(2,1);
        F(q,ink);
      }
      for(let k=0;k<n;k++){
        const u=2*(k+.5)/n-1,t=2.399963*k,l=sqrt(1-u*u);
        const a=x+w*l*cos(t),b=y+h*u,c=z+d*l*sin(t);
        if(b<.32)continue;
        const ink=tint??bed(a,b,c);
        const r=Math.min(.19+.058*sin(k*73.71),d*.34);
        const v=new T.Vector3(l*cos(t)/w,u/h,l*sin(t)/d).normalize();
        const right=new T.Vector3(-v.z,0,v.x).normalize();
        const up=new T.Vector3().crossVectors(v,right);
        const bud=(p,s,y)=>[a+p*right.x+s*up.x+y*v.x,b+s*up.y+y*v.y,c+p*right.z+s*up.z+y*v.z];
        const core=bud(0,0,.035);
        const leafTip=j=>bud(r*cos(j),r*sin(j),.098);
        for(let i=0;i<5;i++){
          const f=t+i*tau/5;
          F([core,leafTip(f-.53),leafTip(f+.53)],ink);
        }
        if(k%3===0)F([bud(0,-.065,.086),bud(.067,.052,.086),bud(-.067,.052,.086)],0xfadb72);
      }
    }
    // Jointed stone edge around the planted bed. Keep its cap level
    // and sample the plaza at each lower corner in the artwork frame.
    const rim=(i,r)=>{
      const a=tau*i/32;
      const round=v=>Math.sign(v)*abs(v)**.71;
      const u=3.54*r*round(cos(a)),v=-.74+4.54*r*round(sin(a));
      return [u,r===1?Math.min(.26,grade(u,v)-.06):.32,v];
    };
    for(let i=0;i<32;i++){
      const a=rim(i,1),b=rim(i+1,1),c=[a[0],.32,a[2]],d=[b[0],.32,b[2]];
      const e=rim(i,.94),f=rim(i+1,.94);
      F([a,c,d,b],i%3?0xd3c3a8:0xc5b599);
      F([c,e,f,d],0xe6dcc7);
      F([e,[0,.32,-.74],f],leaf);
    }
    // Museum Square's low tubular rail stands just outside the stonework.
    // Follow the local paving without extending the solid planting box.
    const rail=Array.from({length:32},(_,i)=>{
      const [u,,v]=rim(i,1.08);
      const y=grade(u,v),top=[u,y+.91,v];
      if(i%2===0){
        L([u,y-.04,v],top,.022,0xb4afa1,.022,7);
        D(u,v,y-.012,.045,.074,0x85847f,.063,8);
      }
      return top;
    });
    Tub(rail,.031,0xc9c5b8,true,7,64);
    clump(0,4.51,-1,3.63,4.41,4.91,285);
    clump(0,8.41,1.24,3.26,2.94,2.93,206);
    clump(0,7.94,3.67,2.61,1.71,2.42,116);
    for(const s of pair){
      clump(s*1.65,2.83,2.14,1.18,2.73,1.29,67);
      clump(s*1.59,.77,2.53,1.03,.65,1.09,32);
      clump(s*2.13,1.98,-2.3,1.52,1.87,2.36,72);
      L([s*1.8,9.8,.89],[s*2.73,12.32,.32],1.49,leaf,.18);
      clump(s*2.14,10.9,.6,.96,1.22,.99,48);
      clump(s*1.29,9.34,3.79,.31,.24,.27,14,0x523646);
    }
    clump(0,8.33,5.97,.61,.46,.3,36,0x51457e);
    C(0,-.74,7.1,9.1,9.1);C(0,4.18,4.8,3.73,9.6,0,6.32);
    break;
  }
  case 'iberia-begirari': {
    const shell=(lo,hi,w,d,o)=>{
     const ring=(y,k)=>[[-1,-.81],[-.68,-1],[.89,-1],[1,-.55],[.93,.91],[.23,1],[-1,.87]].map(([a,b])=>[a*w*k+o*y,y,b*d*k]);
     const a=ring(lo,.73),b=ring(hi,1);
     for(let j=0;j<7;j++)F([a[j],b[j],b[(j+1)%7],a[(j+1)%7]],j%2?rust:0x7a3b26);
     F(b,rust);
    };
    shell(-.12,5.87,.88,.72,-.024);
    for(const s of pair)B(-.14+.54*s,6.12,0,.62,.5,1.36,rust);
    B(-.14,6.77,0,1.69,.8,1.34,0x86452c);
    B(-.14,6.34,0,.46,.04,1.37,dark);
    C(-.08,0,1.68,1.4,7.1);
    break;
  }
  case 'iberia-sitios': {
    D(-2,0,0,3.31,1.22,edge,1.86);
    L([1.11,1.63,1.46],[3.32,1.51,-1.44],1.61,0xca6842,1.39,38);
    for(let j=0;j<17;j++){
     const u=j/16;
     H(-2,.09+3.19*u,0,1.24+.62*u,.018,dark,PI/2,0,22);
     H(1.11+2.21*u,1.63-.12*u,1.46-2.9*u,1.61-.22*u,.018,0x934534,0,-.651,22);
    }
    radial(32,a=>L([-2+1.23*cos(a),0,1.23*sin(a)],[-2+1.87*cos(a+.12),3.3,1.87*sin(a+.12)],.016,stone,.016,4));
    P(-2,0,1.84,3.3);C(2.2,0,3.21,3.65,3.23,-.651);
    break;
  }
  case 'iberia-deriva': {
    for(let j=0;j<19;j++){
     const u=j/18,a=5.8*u-2.96,h=.37+1.93*u,r=.69+1.31*u;
     Tub(Array.from({length:17},(_,k)=>{
       const t=tau*k/17,w=.83+.24*sin(j+t*2);
       return [a+w*r*cos(t)+u*sin(t),h*(1+sin(t)),.76*r*sin(t+j*2.7)+.21*sin(j*4)];
     }),j%3?.036:.052,j%2?dark:edge,true,5,24);
    }
    for(const s of pair)strip([[-3.34,.05,.32*s],[1,.09,1.4*s],[3.6,.34,1.4*s],[3.44,4.73,s],[1,4.23,.7*s]],.045,dark);
    C(.23,0,7.6,3.16,4.72);
    break;
  }
  case 'iberia-maia': {
    const layers=[[0,0,1.18,1],[-.31,.64,1.12,1.08],[-.47,1.32,.97,1.12],[-.24,2.03,1.08,.93],[.17,2.42,1.14,1.03],[.51,3,1.13,1.04],[.73,3.61,.84,.69],[.67,3.91,.06,.05]];
    G(36,28,(u,v)=>{
     const t=tau*u,k=Math.min(6,Math.floor(v*7)),f=v*7-k;
     const [a,y,w,d]=layers[k].map((n,i)=>n*(1-f)+layers[k+1][i]*f);
     const lump=1+.095*sin(6*t+v*17)+.058*cos(11*t-22*v)+.05*sin(t*19+v*52);
     return [a+w*cos(t)*lump,y+.053*sin(5*t+v*33),d*sin(t)*lump];
    },0x46504c);
    C(-.22,0,2.18,2.19,2.38);C(.49,0,2.24,1.9,3.85,0,2.04);
    break;
  }
  case 'iberia-explorer': {
    B(0,1.14,-.25,2.54,2.28,.52,stone);
    B(-1.02,1.15,.11,.39,2.3,1.14,pale);
    B(.27,1.13,-.59,1.09,1.46,.24,rust);
    L([-.18,1.34,-.73],[.79,1.34,-.73],.12,0x713620);
    B(.24,1.18,.48,1.94,.22,.64,rust);
    for(const s of pair){
     const a=.22+s*.68;
     L([a-.16,1.57,.56],[a+.16,1.57,.56],.21,rust);
     L([a-.17,1.57,.56],[a+.17,1.57,.56],.081,dark);
     G(1,14,(u,v)=>[a+(u-.5)*.27,1.84-1.79*v,.46+.43*v-.18*sin(tau*v)],rust);
    }
    C(0,.05,2.56,1.81,2.3);
    break;
  }
  case 'iberia-chaos': {
    // Novatt stacks three open frames against one another, on edge.
    for(const [x,y,z,a,b] of [[-.15,1.68,0,.44,-.32],[.18,3.62,.12,-.34,.53],[-.03,5.58,-.07,.66,-.21]]){
     const p=(u,v,w)=>new T.Vector3(u*1.06,v*1.194,w*1.066).applyEuler(new T.Euler(.17,b,a)).add(new T.Vector3(x,y,z)).toArray();
     for(const s of pair)for(const t of pair){
       for(const [i,j] of [[p(-1,s,t),p(1,s,t)],[p(s,-1,t),p(s,1,t)],[p(s,t,-1),p(s,t,1)]])L(i,j,.151,dark,.151,4);
     }
    }
    C(0,0,3.66,3.52,7.4);
    break;
  }
  case 'iberia-zirgariak': {
    const rope=[];
    for(let j=0;j<4;j++){
     const a=(j-1.5)*2.48,z=.22*cos(j*2),c=j%2?0x675545:bronze;
     const bend=.34+.13*sin(j*2);
     for(const s of pair){
      const u=a+s*(.53+.09*sin(j)),v=z+.17*s;
      L([u,.09,v],[a+.22*s,.73,v],.089,c,.14);
      O(u+.07,.084,v,.21,.085,.102,c,0,0,8);
      L([a+.22*s,.73,v],[a,1.16,z+.14*s],.143,c,.17);
      L([a+bend,1.68,v],[a+.1+s*.21,1.26,z+s*.33],.092,c,.078);
      L([a+.1+s*.21,1.26,z+s*.33],[a+.64,1.49,z+s*.24],.075,c,.052);
     }
     L([a-.12,.56,z],[a+.12,1.19,z],.44,c,.24,14);
     O(a+.23,1.42,z,.31,.54,.28,c,-bend);
     O(a+bend+.14,1.99,z,.19,.25,.18,c,-.47);
     O(a+bend,2.09,z,.17,.18,.19,dark);
     L([a+bend+.27,2.02,z],[a+bend+.37,1.96,z],.059,c,.015);
     rope.push([a+bend-.17,1.87,z+.19],[a+.67,1.51,z+.25]);
     C(a+.04,z,1.42,.86,2.49);
    }
    Tub([[-5.23,.25,.49],...rope],.043,0x997756,false,6,38);
    for(let i=1;i<vertices.length;i+=3)vertices[i]*=2.5/2.27;
    break;
  }
  default:return;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  const metal=id!=='iberia-puppy'&&/steel|bronze|copper|iron|aluminium/i.test(work.material);
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
    roughness:metal?.43:.78,metalness:metal?.43:.04});
  if(id==='iberia-puppy'||id==='iberia-maman')reliefFinish(mat);
  const mesh=new T.Mesh(g,mat);
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  g.addEventListener('dispose',()=>mat.dispose());
  parent.add(mesh);
}
