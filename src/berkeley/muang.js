// Wat Muang, Ang Thong. OSM 1314582895/6 and four flights 1314582897–900.
// Local +z looks out along the forecourt. The gallery dimensions, treads,
// small furnishings and finger clearances are estimates from photographs.
const yaw=Math.PI/2+Math.asin(.475),c=Math.cos(yaw),s=Math.sin(yaw);
const xy=(u,v)=>[2.375+u*c+v*s,4.4+v*c-u*s];
const court=[[-40,-29],[40,-29],[40,34],[22,34],[22,47],[31,47],[31,56],
  [16,56],[16,71],[-16,71],[-16,56],[-31,56],[-31,47],[-22,47],[-22,34],[-40,34]];
export const muangCourt=court.map(([u,v])=>xy(u,v));
export function muangBase(dx,dz){
  const x=dx-2.375,z=dz-4.4,u=Math.abs(x*c-z*s),v=x*s+z*c;
  if(v< -28.6||v>55.7)return false;
  return u<(v< -21?28:v< -12?35.5:v<=33.4?39.5:v<=47.8?21:14.6);
}
export function muang(kit,{parent,x,z,store,outlineOnly}){
  const {frame,point,grade,block:B,contact,post,oval:O,beam:L,tube:C,disk:D,face,grid}=kit;
  const {sin,cos,PI}=Math,tau=2*PI,signs=[-1,1],deck=5.6;
  const gold=0xe6ac32,light=0xffce56,shadow=0xb87617,ivory=0xf0e2c7,
    wine=0xa32820,red=0xbd4024,tile=0xd8c8b8,glass=0x324143,rail=0xd8b462;
  const at=(u=0,v=0,t=0)=>frame(...xy(u,v),yaw+t);
  function solid(u,v,w,d,lo,top,ink){
    B(u,(lo+top)/2,v,w,top-lo,d,ink);
    contact(u,v,w,d,top,0,lo);
  }
  at();
  // Closed, gilded seat under the folded legs.
  function profile(rows,ink,n=40){
    grid(n,rows.length-1,(a,b)=>{
      const [h,w,d,v=0]=rows[Math.round(b*(rows.length-1))];
      return [w*sin(a*tau),h,v+d*cos(a*tau)];
    },ink);
  }
  profile([[deck,27,15.8,1],[6,30,17,1],[7.4,30,17,1],[8.55,29,16,1],[8.65,0,0]],gold);
  for(let i=-7;i<=7;i++){
    const u=i*4,d=17*Math.sqrt(1-(Math.abs(u)/31)**2);
    contact(u,1,4,2*d,13,0,deck);
  }
  for(const a of signs){
    O(a*18.7,14.57,5,12.8,7.17,13.8,gold,0,0,24);
    O(a*23.6,14.61,11,7.65,6.8,8.38,gold,0,0,19);
    post(a*22,10,8.55,19.7,7.8);
    O(a*8,12.6,15,17.9,4.65,6.56,gold,a*.108,0,24);
  }
  contact(0,14,36,14.6,16.4,0,8.2);
  O(0,13.4,0,27.6,8.7,17,gold,0,0,24);
  O(11.5,17.5,13.7,10.7,2.8,4.17,light,.106,0,18);
  for(let i=0;i<5;i++)O(19.61-i*.39,18.59,11.19+i*1.13,2.24,.86,.66,light,0,0,12);
  // Waist, chest and neck rings. Narrow folds follow the left shoulder.
  profile([[13,14,11],[20,14.8,11],[26,13.5,10.4],[33,13.8,10.2],
    [41,15.8,10.6],[46,17.9,11.5],[49,18,10.8],[51.7,16.6,9.7],
    [53.6,12.5,8.1],[55.1,7.1,6.3],[60,6.7,5.9]],gold,52);
  for(let i=0;i<3;i++)D(0,0,55.1+i*.82,.24,7.25-i*.09,light,7.19-i*.09,40);
  for(const j of [0,.88]){
    C([[8+j,54.4,4.23],[7.3+j,51.5,8.92],[6.9+j,46,10.75],[6.4+j,36,9.57],
      [6.3+j,27,9.59],[5.9+j,22,11.8]],.22,light);
  }
  C([[-16,43.5,4],[-10,40,8.5],[-3,40.4,10.64],[3,43,11.24],[7.5,50.3,9.37]],.15,shadow);
  // The left palm faces up in the lap. Only the right hand extends
  // over the knee to the small carpeted platform.
  for(const a of signs){
    const elbow=[a*18.2,31.5,3];
    O(a*15.3,47.1,0,5.46,5.59,6.24,gold,0,0,19);
    L([a*15.64,47.3,0],elbow,5.15,gold,4.12,23);
    O(...elbow,4.17,4.24,4.14,gold);
    const wrist=a<0?[-21,19.4,20]:[7.3,21.9,15.6];
    L(elbow,wrist,4.15,gold,2.88,21);
    O(...wrist,3.09,2.97,3.04,gold);
  }
  O(3.35,21.05,16.47,6.45,1.97,3.35,gold,.14,0,19);
  for(let i=0;i<4;i++)O(-2.5,20.05+i*.12,14.6+i*1.31,4.25,.77,.74,light,.08,0,12);
  O(5.8,22.15,13.18,3.03,1,1.11,light,-.21);
  O(-21.42,16.23,21.33,4.09,5.21,2.97,gold,-.14,0,24);
  L([-18.64,16.32,21],[-16.32,12.58,18.94],1.35,gold,.89);
  for(let i=0;i<4;i++){
    const u=-24.17+i*1.88,end=deck+[4.45,2.82,2.16,2.93][i],v=22.32+.41*sin(i);
    const r=i ? .93 : .83;
    L([u,15.4,21.87],[u,end+r,v],1.01,gold,r,16);
    O(u,end+r,v,r,r,r,gold,0,0,16);
    O(u,end+1.24,v+r-.037,r*.69,.9,.103,light,0,0,15);
    post(u,v,r,16.2,end);
  }
  // Cheeks and chin, elongated earlobes, arched brows, lowered eyelids.
  profile([[56.5,1,2,4],[57.3,4.3,4,3.18],[60,6.68,6.34,1.4],[64.2,8,7.72,.45],
    [69.5,8.53,8.28],[73,8.47,8.14],[77.5,5.87,5.82],[79,0,0]],gold,48);
  for(const a of signs){
    O(a*8.09,64.25,.04,1.22,4.92,1.79,gold,-a*.17,0,15);
    O(a*7.85,60.03,.51,.97,3.13,1.13,light,a*.07);
    C([[a*7.84,66.3,1.56],[a*8.46,67.15,1.21],[a*8.21,64.45,1.6],[a*7.8,62.4,1.49]],.23,shadow);
    C([[a*.85,67.1,8.19],[a*2.41,68.15,7.94],[a*4.06,68.85,7.22],[a*5.84,68.52,5.97]],.27,shadow);
    O(a*3.23,65.55,7.41,2.16,.66,.69,gold,.12*a);
    C([[a*1.45,65.44,8.02],[a*3.07,65.16,8.12],[a*4.46,65.53,7.48],[a*5.33,66.08,6.42]],.139,0x624320);
    O(a*.84,63.14,8.12,.74,.47,.89,gold);
  }
  O(0,65.04,8.19,.92,2.54,.89,light);
  O(0,63.34,8.91,1.1,.81,1.07,gold);
  O(0,60.9,7.9,2.22,.58,.57,light);
  C([[-2.47,61.25,7.72],[-.85,61.04,8.36],[0,61.1,8.43],[.85,61.04,8.36],[2.47,61.25,7.72]],.136,shadow);
  O(0,73.27,-.58,8.66,7.33,8.68,gold,0,0,24);
  for(let j=0;j<9;j++){
    const t=(j-1)*.184,r=8.46*cos(t),n=Math.round(4.7*r);
    for(let k=0;k<n;k++){
      const a=(k+(j%2)*.5)*tau/n;
      O(r*sin(a),73.22+7.12*sin(t)+1.22*cos(a),r*cos(a)-.59,.8,.87,.79,gold,0,0,7);
    }
  }
  profile([[78,3.3,3.3],[80,3.21,3.21],[81,2.19,2.19],[82.3,2.61,2.61],
    [83,1.75,1.75],[85.1,2.37,2.37],[87,1.91,1.91],[92,.01,.01]],gold,24);
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    C([[1.84*sin(a),83.6,1.84*cos(a)],[2.32*sin(a+.4),85.5,2.32*cos(a+.4)],
      [1.21*sin(a+.92),88.5,1.21*cos(a+.92)],[0,91.98,0]],.193,light);
  }
  if(!store&&!outlineOnly)return;
  // The podium follows the straight edges of OSM 1314582896, stepping
  // in at the pair of open halls. Rear corners are chamfered in bands.
  function slab(u,v,w,d){
    solid(u,v,w,d,-.7,deck-.37,ivory);
    solid(u,v,w,d,deck-.37,deck,tile);
  }
  slab(0,10.7,79,45.4);
  slab(0,-16.5,71,9);
  slab(0,-24.8,56,7.6);
  slab(0,40.6,42,14.4);
  slab(0,51.75,29.2,7.9);
  function wall(u,v,w,t){
    at(u,v,t);
    const n=Math.max(1,Math.round(w/3.67));
    B(0,4.97,0,w,.22,.26,rail);
    for(let i=0;i<n;i++){
      const a=w*((i+.5)/n-.5);
      B(a,2.61,.035,w/n-.72,3.13,.11,glass);
      B(a,2.63,.102,.126,3.18,.06,ivory);
      for(const h of [1.04,3.56,4.22])B(a,h,.11,w/n-.62,.129,.09,ivory);
    }
  }
  function fence(u,v,w,t){
    at(u,v,t);
    const n=Math.ceil(w/3.1);
    for(let i=0;i<=n;i++){
      const a=w*(i/n-.5);
      B(a,deck+.53,0,.22,1.09,.22,ivory);
      D(a,0,deck+1.07,.37,.17,gold,.018,7);
    }
    for(const h of [.23,.64,1])B(0,deck+h,0,w,.085,.095,rail);
    contact(0,0,w,.2,deck+1.08,0,deck);
  }
  for(const a of signs){
    wall(a*39.5,10.7,45.4,a*PI/2);
    fence(a*39.23,10.7,45.4,a*PI/2);
    wall(a*30.25,33.4,18.5,0);
    fence(a*30.25,33.16,18.5,0);
    fence(a*20.78,40.6,14.4,a*PI/2);
    fence(a*17.8,47.62,6.4,0);
    fence(a*35.5,-16.5,9,a*PI/2);
    fence(a*28,-24.8,7.6,a*PI/2);
    fence(a*37.5,-12,4,PI);
    fence(a*31.75,-21,7.5,PI);
  }
  wall(0,-28.6,56,PI);
  fence(0,-28.4,56,PI);
  // Tread tops supply both render and walking height. Orient local +z
  // downhill so the four flights terminate flush with the upper slab.
  const flights=[];
  function stairs(u,v,t,run,width){
    at(u,v,t);
    const n=32,d=run/n,low=grade(0,run),rise=(deck-low)/n;
    flights.push({u,v,run,width,d,rise,ct:cos(t),st:sin(t)});
    for(let j=0;j<n;j++){
      const h=deck-j*rise,b=(j+.5)*d;
      solid(0,b,width,d+.004,low-.31,h,j%2?tile:0xe4d7c8);
      B(0,h-.05,b+d*.5,width,.052,.016,0x978476);
      for(const a of signs)solid(a*width/2,b,.41,d+.004,h-.26,h+.66,ivory);
    }
    for(const a of signs){
      const x=a*width/2;
      L([x,deck+.78,0],[x,low+.93,run],.176,gold,.176,10);
      L([x,deck+.49,0],[x,low+.64,run],.114,0x427158);
      // Upturned naga heads at the lower newels.
      C([[x,low+.96,run-.7],[x,low+1.02,run],[x,low+1.93,run+.44],[x,low+2.27,run+.32]],.241,0x437254);
      O(x,low+2.18,run+.49,.32,.41,.52,gold);
      L([x,low+2.28,run+.36],[x,low+2.94,run-.08],.221,light,.008);
      post(x,run+.34,.33,low+2.47);
    }
  }
  stairs(-5.6,55.7,0,13.3,6.1);
  stairs(8,55.7,0,13,6.1);
  stairs(-14.6,51.75,-PI/2,13,5.9);
  stairs(14.6,51.75,PI/2,15.6,5.9);
  for(const [u,w] of [[-11.61,5.72],[1.2,7.35],[12.87,3.42]])fence(u,55.5,w,0);
  for(const a of signs){
    at(a*16.4,40.27);
    for(const side of signs){
      for(let i=-2;i<=2;i++){
        const v=i*2.7;
        solid(side*3.22,v,.42,.42,deck,deck+3.74,ivory);
        B(side*3.22,deck+3.39,v,.73,.56,.73,gold);
      }
      B(side*3.22,deck+3.77,0,.51,.35,11.86,wine);
      for(const z of [-3,3]){
        face([[-4,deck+3.98,z+side*3.24],[4,deck+3.98,z+side*3.24],[0,deck+6.82,z+side*3.24]],wine);
        for(const k of signs){
          const p=[k*4.27,deck+3.91,z+side*3.35],q=[0,deck+6.93,z+side*3.35];
          L(p,q,.126,light);
          L(p,[k*4.63,deck+4.59,z+side*3.35],.127,gold,.01);
        }
      }
      for(let i=0;i<12;i++){
        const t=(i+.5)/12;
        B(side*4.36*t,deck+6.82-2.93*t,0,.43,.26,13.54,i%2?red:wine);
      }
    }
    B(0,deck+6.89,0,.33,.38,13.78,gold);
    contact(0,0,8.8,13.56,deck+6.94,0,deck+3.7,'roof');
    solid(0,-2.1,3.65,1.22,deck,deck+.94,wine);
    for(let j=-2;j<=2;j++)D(j*.62,-2.1,deck+.94,.32,.158,gold,.225,12);
  }
  at();
  // Two carpeted steps and a rail below the lowered middle finger.
  solid(-20.42,23.82,4.24,2.38,deck,deck+.18,wine);
  solid(-20.42,23.52,4.24,1.78,deck+.18,deck+.36,red);
  for(const a of signs){
    const u=-20.42+a*3.42;
    solid(u,24.26,.73,.64,deck,deck+.86,0x76644c);
    B(u,deck+1.13,24.24,.77,.55,.08,ivory);
    B(u,deck+1.13,24.29,.67,.39,.018,0x965d32);
    for(let i=-2;i<=2;i++)B(u+i*.12,deck+.94,24.49,.06,.21,.06,light);
  }
  fence(-20.42,22.28,10.7,0);
  at();
  if(store&&parent){
    // Direct and resumed arrivals also need the mounted floor. Stair
    // contacts alone only lift a player who starts at a lower landing.
    const top=kit.base+deck;
    parent.userData.muangDeck={
      base:kit.base,
      walkAt(X,Z){
        const dx=X-x,dz=Z-z;
        if(Math.abs(dx)>83||Math.abs(dz)>83)return;
        const a=dx-2.375,b=dz-4.4,U=a*c-b*s,V=a*s+b*c;
        if(muangBase(dx,dz)){
          if(Math.abs(U+20.42)<=2.12&&V>=22.63&&V<=25.01)
            return top+(V<=24.41?.36:.18);
          return top;
        }
        for(const f of flights){
          const du=U-f.u,dv=V-f.v,along=du*f.st+dv*f.ct;
          if(along>=0&&along<f.run&&Math.abs(du*f.ct-dv*f.st)<=f.width/2)
            return top-Math.floor(along/f.d)*f.rise;
        }
      },
      outdoorTitleAt(X,Z,feet){
        const surface=this.walkAt(X,Z);
        if(surface!=null&&Math.abs(feet-surface)<.55)return 'Wat Muang';
      }
    };
    // A detail of the original work, not a second catalog entry.
    const [u,,v]=point(-20.42,0,24.16);
    const relative=(a,h,b)=>{const [i,,j]=point(a,0,b);return [i-u,h,j-v]};
    (parent.userData.inspectionStops??={})['siam-muang']=[{
      id:'siam-muang-fingers',x:x+u,z:z+v,viewBase:kit.base+deck,reach:2.4,
      work:{name:'The lowered hand',fact:'The middle finger hangs lowest. Visitors climb the red steps to reach its tip and make a wish.',
        pose:[relative(-18.3,3.28,30.6),relative(-21.41,3.71,22.72),63]}
    }];
  }
}
