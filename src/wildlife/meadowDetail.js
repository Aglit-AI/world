// California meadow studies. All measurements below in mm. Y up, monarch faces +Z.
// Render the thin petals, divided leaves and wing membranes on both sides.
// Morphology refs: USFWS monarch account and USDA California poppy plant guide.
const {PI,sin,cos,hypot}=Math,T=PI*2;
const plus=(p,q,f=1)=>[p[0]+q[0]*f,p[1]+q[1]*f,p[2]+q[2]*f];
const along=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const polar=(p,a,r,y=0)=>[p[0]+r*cos(a),p[1]+y,p[2]+r*sin(a)];
const metres=p=>[p[0]*.001,p[1]*.001,p[2]*.001];
const tint=(c,k)=>[16,8,0].reduce((v,s)=>v|(Math.min(255,Math.round((c>>s&255)*k))<<s),0);

export function meadowDetail(row,tri,compact=false){
  const monarch=row[1]==='Danaus plexippus';
  if(!monarch&&row[1]!=='Eschscholzia californica')return;
  const face=(a,b,c,k)=>tri(metres(a),metres(b),metres(c),k);
  function rod(a,b,r,t,c,n=compact?3:5){
    const [x,y,z]=b.map((v,i)=>v-a[i]),l=hypot(x,y,z),h=hypot(x,y);
    const u=h?[-y/h,x/h,0]:[1,0,0],w=[-z*u[1]/l,z*u[0]/l,h/l];
    const p=(pos,i,r)=>plus(plus(pos,u,r*cos(i*T/n)),w,r*sin(i*T/n));
    for(let i=0;i<n;i++){
      const m=p(a,i,r),d=p(a,i+1,r);
      face(m,d,p(b,i,t),c);
      if(t)face(d,p(b,i+1,t),p(b,i,t),c);
    }
  }
  function oval(p,w,h,l,c,n=compact?4:8){
    const top=plus(p,[0,h,0]),bot=plus(p,[0,-h,0]);
    const edge=i=>plus(p,[w*cos(T*i/n),0,l*sin(T*i/n)]);
    for(let i=0;i<n;i++){
      const a=edge(i),b=edge(i+1);
      face(a,top,b,c);face(b,bot,a,tint(c,.88));
    }
  }
  if(monarch){
    const ink=0x19171f,ivory=0xfff1d1,peach=0xffc17a;
    // Each orange panel lies between neighboring veins, with a shallow raised center.
    // Independent forewing and hindwing planes let the shoulders overlap.
    const front=[
      [1,6],[9,13.1],[18,19.9],[28,25],[36,27.9],[42,29.2],[46,29.2],[48.35,28.4],[49,26.4],
      [48.6,22],[47,16.7],[45,11.5],[42.7,7],[39.5,2.2],[36.1,-1.8],[32.6,-5.15],
      [29,-7.8],[25.6,-8.7],[21,-7.75],[14,-5.6],[1,.5]
    ];
    const rear=[
      [1,2.4],[14,1.6],[26,-2],[32,-5.1],[34,-9],[33.7,-13],[32.2,-17.6],[29.6,-21.8],
      [26.6,-25],[22.3,-27.5],[17.7,-29],[13.2,-29.5],[9.7,-29],[6.9,-27.2],[5,-23.6],[3.4,-19],[1,-7]
    ];
    const foreCells=[
      [[2,5],[10,11],[19,16.7],[26,18.3],[28.5,15.1],[27,11.6],[20,8.9],[10,6.2]],
      [[7,10],[15,16.5],[24,21.6],[30.6,23],[26.4,19.2],[18,17.25]],
      [[26.4,18.7],[31.5,23.1],[35.5,22.8],[32,19.6],[29.1,15.4]],
      [[29.3,14.7],[32.8,18.9],[35.3,17],[37.2,14.3],[33,12.9],[28,11.2]],
      [[27.5,10.6],[39.2,13.1],[40.2,10],[38.5,7.2],[30.5,8.1],[24.8,9.7]],
      [[18,7.5],[23,8.8],[31.3,7.2],[38.25,6.1],[36,2.8],[32.5,2.3],[26,4.5]],
      [[8,4.8],[17.2,6.5],[26,3.5],[34.9,1.3],[33,-1],[30.5,-2.9],[18,1.8]],
      [[3,3.7],[9,3.9],[16.8,1.6],[29.6,-3.8],[26,-5.8],[22,-5.3],[12,-.8]],
      [[2,1.6],[9,-.45],[18.8,-4.7],[13,-4.1],[7,-1.8],[2.2,.1]]
    ];
    const hindCells=[
      [[2,1],[13,-6],[17,-10],[16,-13],[12,-16.2],[8,-14.2],[5,-8.4]],
      [[8,-3.2],[23,-5],[29.6,-6.7],[30.8,-10.9],[27.3,-11.3],[18,-9.4]],
      [[18,-10.3],[30.6,-12.3],[29.4,-16.7],[27.6,-17.8],[23,-16.3],[17,-13.3]],
      [[16.4,-14],[27.9,-18.8],[25.4,-21.9],[23.3,-22.4],[18.4,-19.5],[14.3,-15.4]],
      [[13.5,-16],[21.9,-23.1],[18.3,-25],[16.1,-24.5],[12.2,-16.9]],
      [[11.3,-17.2],[14.8,-25.2],[10.7,-25.7],[9.1,-24.2],[8.25,-15.3]],
      [[3.2,-6.5],[7.2,-15.2],[7.7,-23.2],[5.9,-20.6],[4.5,-14.7]]
    ];
    for(const side of [-1,1]){
      for(const fore of [false,true]){
        const rim=fore?front:rear;
        const point=([x,z],h=0)=>[side*x,8+(fore?.27:.215)*x+.047*z+h,z];
        const mean=poly=>poly.reduce((p,v)=>[p[0]+v[0]/poly.length,p[1]+v[1]/poly.length],[0,0]);
        const center=mean(rim);
        for(let j=0;j<rim.length;j++)face(point(center),point(rim[j]),point(rim[(j+1)%rim.length]),ink);
        for(const [index,cell] of (fore?foreCells:hindCells).entries()){
          const middle=mean(cell);
          const pigment=fore?[0xfa6616,0xff8d18,0xff9525,0xff9022,0xff801c,0xff7114,0xfa6112,0xfc6c17,0xe95614]:
            [0xfe7d16,0xff811c,0xff901e,0xff8119,0xfa7016,0xfc781b,0xed6518];
          for(const surface of [1,-1]){
            const base=tint(pigment[index],surface===1?1:1.14);
            const mid=point(middle,.32*surface);
            for(let j=0;j<cell.length;j++){
              const a=point(cell[j],.07*surface),b=point(cell[(j+1)%cell.length],.07*surface);
              face(mid,a,b,tint(base,.96+.047*cos(j*1.79)));
            }
          }
        }
        function spot(p,w,h,color=ivory){
          const n=compact?4:7;
          for(const surface of [1,-1]){
            const edge=i=>point([p[0]+w*cos(i*T/n),p[1]+h*sin(i*T/n)],.10*surface);
            for(let i=1;i<n-1;i++)face(edge(0),edge(i),edge(i+1),color);
          }
        }
        for(let j=fore?5:4;j<(fore?18:15);j++){
          const mid=along(rim[j],rim[j+1],.5);
          spot(along(mid,center,.073),.67,.54);
          if(!compact)spot(along(mid,center,.139),.43,.44);
        }
        if(fore){
          for(const [x,z,w,h] of [[29,24.1,1,.46],[33,25,1.45,.83],[37.3,25.55,1.48,1.12],
            [40.1,24.9,1.22,1.43],[42.4,22.4,1.02,1.3],[43.4,19.9,.96,1.35],
            [43.1,16.8,.73,1.08],[42.8,14,.55,.86]])spot([x,z],w,h,z>23?peach:ivory);
        }
      }
    }
    const abdomen=[[0,7,-.6],[0,6.6,-8.9],[0,6.4,-14.3],[0,7,-17]];
    rod(abdomen[0],abdomen[1],1.9,1.7,ink);rod(abdomen[1],abdomen[2],1.7,1.14,ink);
    rod(abdomen[2],abdomen[3],1.14,0,ink);
    oval([0,8,2.4],3.25,3.05,6.31,ink);
    oval([0,8.7,8.7],2.33,2.1,2.42,ink);
    for(const s of [-1,1]){
      oval([s*1.47,9.12,9.6],1.1,1.16,1.46,0x302731);
      const joint=[3.6*s,11.6,15],end=[7.2*s,13,20.6];
      rod([.9*s,9,9.7],joint,.19,.125,ink);rod(joint,end,.125,.24,ink);
      rod(end,[8.2*s,13.18,21.5],.38,0,ink);
      for(let i=0;i<3;i++){
        const a=[1.4*s,7,5-3*i],b=[5*s,3.95,7-5*i],d=[(7+.64*i)*s,.3,11-10.8*i];
        rod(a,b,.31,.19,ink);rod(b,d,.19,0,ink);
      }
      for(const [x,y,z] of [[1.2,9.54,1.24],[.91,9.49,4.63],[.8,10.05,8.3]])
        oval([s*x,y,z],.48,.36,.64,ivory,5);
      if(!compact)for(let i=0;i<5;i++)oval([s*(1.42-i*.13),7.23-.08*i,-4-i*2.35],.32,.32,.52,ivory,5);
    }
    return 'Monarch · open wings';
  }
  // California poppy. A basal rosette supports forked flower stalks.
  const green=0x559170,stemColor=0x6d9762;
  const origin=[0,0,0];
  // Thin, palmately divided blue-green leaflets. Every division curls toward its tip.
  function leaf(p,a,L,rise,c){
    const end=polar(p,a,L,rise);
    const bend=polar(p,a+.034,L*.58,rise*.72+L*.085);
    const width=compact?2.75:1.75;
    function blade(start,b,r,y,w,col){
      const tip=polar(start,b,r,y),mid=polar(start,b,r*.65,y*.71+r*.1);
      const left=polar(mid,b+PI/2,w,-.5*w),right=polar(mid,b-PI/2,w,-.56*w);
      face(start,left,tip,col);face(tip,right,start,tint(col,.85));
    }
    blade(p,a,L,rise,width,c);
    const n=compact?1:2;
    for(let j=0;j<=n;j++){
      const t=j/n;
      const at=.31+.5*t;
      const center=j===n?end:compact?along(p,end,at):
        at<.58?along(p,bend,at/.58):along(bend,end,(at-.58)/.42);
      const r=L*(.52-.19*t);
      for(const sign of j===n?[0]:[-1,1]){
        const b=a+sign*(.92-.31*t);
        const fork=polar(center,b,r*.47,r*.47*(.48-.33*t));
        blade(center,b,r,r*(.48-.33*t),width*1.3,c);
        for(const s of [-1,1])
          blade(fork,b+s*.57,r*.49,r*(.31-.25*t+.11*s),width*1.08,tint(c,1.05+.07*s));
      }
    }
    if(!compact){
      rod(p,bend,1.01,.78,c,3);
      rod(bend,end,.78,.36,c,3);
    }
  }
  const foliage=[0x468766,0x568972,0x538e79,0x58957a,0x377755,0x639b86];
  const leaves=compact?10:19;
  for(let i=0;i<leaves;i++){
    const a=i*2.4,r=(i*13%19)/19;
    leaf([0,3+i*.75,0],a,91+31*r,33+67*(1-r)+12*sin(i*3),foliage[i%6]);
  }
  // Four silken petals. Cupped bases overlap in alternating pairs and flare at the rim.
  function poppy(p,spin,open,size,tilt){
    const axis=[sin(tilt)*cos(spin),cos(tilt),sin(tilt)*sin(spin)];
    const right=[cos(tilt)*cos(spin),-sin(tilt),cos(tilt)*sin(spin)];
    const across=[-sin(spin),0,cos(spin)];
    function local(a,r,h){
      return plus(plus(plus(p,axis,h*size),right,r*size*cos(a)),across,r*size*sin(a));
    }
    rod(local(0,0,-4),p,2.25,5,stemColor);
    oval(p,5.4,1.8,5.4,0xc6764a,compact?4:7);
    const n=compact?4:10,m=compact?3:5;
    for(let k=0;k<4;k++){
      const inner=k%2,angle=k*PI*.5+spin*.43;
      const palette=inner?[0xeb5708,0xff7406,0xff8905,0xffa10a,0xffc537]:[0xd84e06,0xf76a06,0xff8006,0xff9412,0xffb222];
      function petal(i,j){
        const t=i/n*2-1,u=j/m;
        const a=angle+t*(.94+.18*sin(PI*u)-.13*u)+.044*sin(5*t+k)*u;
        const wave=sin(t*10.1+1.8*k);
        const radius=(2+open*(32*u**.56+2.6*sin(T*u))-inner*u*2.7+1.66*wave*u)*(1-.105*t*t*u);
        const height=u*(42-10*open+2.9*inner)-u*u*(5.6*t*t+1.2*wave+1.7*cos(t*4+k));
        return local(a,radius,height);
      }
      for(let j=0;j<m;j++)for(let i=0;i<n;i++){
        const a=petal(i,j),b=petal(i+1,j),d=petal(i,j+1),e=petal(i+1,j+1);
        const color=tint(palette[Math.round(4*j/(m-1))],.989+.055*cos(i*4.3+k*1.3));
        face(a,d,b,color);face(b,d,e,color);
      }
    }
    rod(p,local(0,0,15),1.76,.85,0xf4d343);
    if(!compact){
      for(let i=0;i<11;i++){
        const a=i*T/11,tip=local(a,7.9+1.6*sin(a*7),13+1.6*cos(a*3));
        rod(local(a,2,1),tip,.5,.38,0xffc01c,3);
        oval(tip,.94,1.75,.98,0xffdc47,4);
      }
    }
  }
  const stalks=[
    // X, height, Z, azimuth of face, openness, relative size, inclination
    [-18,326,-9,1.15,.99,1.08,.39],
    [-106,258,48,2.14,.87,1.03,.36],
    [117,276,21,.77,.68,.94,.41],
    [41,212,114,1.09,1.03,.96,.54],
    [8,277,-100,4.7,.91,.89,.35]
  ];
  for(const [i,[x,y,z,spin,open,size,tilt]] of stalks.entries()){
    if(compact&&i===4)break;
    const p=[x,y,z];
    const a=[x*.26,76,z*.31],b=[x*.7+13*sin(i*2),y*.52,z*.74],d=polar(p,spin+PI,16, -54);
    const path=[origin,a,b,d,p];
    for(let j=1;j<path.length;j++)rod(path[j-1],path[j],3.35-j*.31,3.04-j*.31,stemColor);
    leaf(a,spin+.4,70,61,green);
    leaf(b,spin-1.32,58,33,foliage[i]);
    if(!compact){
      leaf(a,spin-2.47,65,80,foliage[i+1]);
      leaf(b,spin+1.93,47,56,green);
    }
    if(i===1||i===2){
      const dir=i===1?3.41:5.3,tip=polar(b,dir,84,66),knee=polar(b,dir,66,35);
      rod(b,knee,2.2,1.82,stemColor);rod(knee,tip,1.82,1.34,stemColor);
      const mid=polar(tip,dir,3,9);
      rod(tip,mid,2.4,5.7,green);rod(mid,polar(mid,dir,6,23),5.7,0,0x89a657);
    }
    poppy(p,spin,open,size,tilt);
  }
  return 'California poppy · four-petal cups';
}
