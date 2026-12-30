// Juche Tower Street to Saesallim Street, east Taedong Bridge approach.
// OpenFreeMap 14/13915/6260, the two connected 22 m ranges on the bend.
// Nicor, Tongdaewon-guyok, Taedong Bridge (2012) and Christophe95,
// View to the south from Juche Tower (2018). Bay spacing inferred.
export const anchor=[950,2078.6];
const yaw=Math.atan2(-.2202,.9755),C=Math.cos(yaw),S=Math.sin(yaw);
function world(x,z){return [anchor[0]+C*x+S*z,anchor[1]+C*z-S*x]}
// Slightly staggered runs, following the mapped elbow. Keep the separation at
// the western elbow and the interior service court clear.
const plan=[
  [.08,9.81,-.12,68.6],[.4,10.72,68.6,135.76],[-.29,9.61,135.76,204.29],
  [.14,20.29,204.29,213.94],[21.63,32.43,211.53,243.02],
  [22.49,109.71,243.02,252.92],[109.71,160.39,241.14,251.09],
  [160.39,236.51,243.29,252.96],[236.51,246.79,109.57,252.96]
];
function mask(e,n,apron){
  const dx=e-anchor[0],dz=n-anchor[1],x=C*dx-S*dz,z=S*dx+C*dz;
  if(x< -10||x>265||z< -2||z>260)return false;
  if(apron&&((x>9&&x<13.2&&z>=0&&z<204.3)||(x>233&&x<237&&z>109&&z<244)||(x>32&&x<235&&z>239&&z<244)))return true;
  if(apron&&x> -9&&x<18&&z>219&&z<223)return true;
  if(apron&&((x> -8.7&&x<1&&z>0&&z<223)||
    (x>15.4&&x<23&&z>211&&z<256)||(x>20&&x<254&&z>251&&z<259)||
    (x>246&&x<254&&z>110&&z<257)))return true;
  for(const [l,r,a,b] of plan)if(x>=l-.38&&x<=r+.38&&z>=a-.38&&z<=b+.38)return true;
  return false;
}
export function covers(e,n){return mask(e,n,false)}
export function hardscape(e,n){return mask(e,n,true)}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[];
  root.name='Juche Tower Street and Saesallim Street';
  root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  const shell=0xe2d9bc,white=0xf0eddd,concrete=0xb1a899,stone=0x999388,
    shade=0x65625a,cream=0xf4ebd4,roof=0xd7c9aa,edge=0xc1b8a4;
  const pos=[],norm=[],colors=[],ix=[],tint=new T.Color();
  // Direct indexed batches keep the fluting and window grilles inexpensive.
  function face(a,b,c,d,n,col,gain){
    const i=pos.length/3;tint.set(col).multiplyScalar(gain);
    pos.push(...a,...b,...c,...d);ix.push(i,i+1,i+2,i+2,i+3,i);
    for(let k=0;k<4;k++){
      norm.push(...n);colors.push(tint.r,tint.g,tint.b);
    }
  }
  function box(x,y,z,w,h,d,col,gain=1){
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,a=z-d/2;
    face([l,b,f],[r,b,f],[r,t,f],[l,t,f],[0,0,1],col,gain);
    face([r,b,a],[l,b,a],[l,t,a],[r,t,a],[0,0,-1],col,gain);
    face([l,b,a],[l,b,f],[l,t,f],[l,t,a],[-1,0,0],col,gain);
    face([r,b,f],[r,b,a],[r,t,a],[r,t,f],[1,0,0],col,gain);
    face([l,t,f],[r,t,f],[r,t,a],[l,t,a],[0,1,0],col,gain);
    face([l,b,a],[r,b,a],[r,b,f],[l,b,f],[0,-1,0],col,gain);
  }
  function solid(x,z,w,d,lo,hi){blocks.push([...world(x,z),w,d,yaw,lo,hi])}

  for(const [l,r,a,b] of plan){
    const x=(l+r)/2,z=(a+b)/2,w=r-l,d=b-a;
    rings.push([[l,a],[r,a],[r,b],[l,b]].map(([u,v])=>world(u,v)));
    solid(x,z,w,d,-Infinity,22);
    box(x,10.16,z,w,22.92,d,shell);
    box(x,.18,z,w+.23,1.02,d+.23,concrete);
    box(x,3.47,z,w+.46,.249,d+.46,cream);
    box(x,21.49,z,w+.51,.21,d+.51,shade);
    box(x,21.72,z,w+.62,.266,d+.62,white);
    box(x,21.89,z,w-.31,.096,d-.31,roof);
    for(const k of [-1,1]){
      box(x+k*(w/2-.07),21.906,z,.223,.23,d,edge);
      box(x,21.906,z+k*(d/2-.07),w,.23,.223,edge);
    }
  }

  // Paired balcony stacks alternate with narrower window bays. Reveal
  // edges, glazing, sill courses and rail returns share the same module.
  const glazing=[0x4e5e61,0x666e6b,0x585e5f,0x4c585f,0x676863,0x99a19c,0x757975];
  const tintWall=[0xe2d6a9,0xe6dcbb,0xe9dfc3,0xe4d6aa];
  const sides=[-1,1];
  function run(dir,fixed,start,stop,n,street=false){
    const side=Math.abs(dir)===2,k=Math.sign(dir),length=stop-start;
    const u=(start+stop)/2,step=length/n;
    function xyz(t,y,v){return side?[fixed+k*v,y,t]:[t,y,fixed+k*v]}
    function slab(t,y,v,w,h,d,col){
      box(...xyz(t,y,v),side?d:w,h,side?w:d,col);
    }
    function contact(t,v,w,d,lo,hi){
      const [x,,z]=xyz(t,0,v);solid(x,z,side?d:w,side?w:d,lo,hi);
    }
    const N=side?[k,0,0]:[0,0,k];
    function sheet(t,y,v,w,h,col,gain=1){
      const half=(side?-k:k)*w/2,a=t-half,b=t+half,c=y-h/2,d=y+h/2;
      face(xyz(a,c,v),xyz(b,c,v),xyz(b,d,v),xyz(a,d,v),N,col,gain);
    }
    function opening(t,y,w,h,col,wide){
      sheet(t,y,.057,w+.227,h+.21,white);
      sheet(t,y,.074,w+.041,h+.02,shade);
      sheet(t,y,.095,w-.084,h-.092,col);
      if(wide){
        for(const sign of sides)sheet(t+sign*w*.191,y,.112,.067,h,cream);
      }else sheet(t,y,.112,.072,h,cream);
      sheet(t,y+h*.191,.127,w,.061,white);
      if(wide||y<5.4)slab(t,y-h*.5-.066,.14,w+.31,.109,.295,edge);
      else sheet(t,y-h*.5-.06,.139,w+.3,.098,edge);
    }
    slab(u,3.21,.197,length,.158,.236,edge);
    for(let j=0;j<n;j++){
      const t=start+step*(j+.5),m=j%6;
      const seed=Math.round(Math.abs(t*5+fixed));
      const balcony=street&&(m===1||m===2),entry=m===4&&j<n-1;
      const patch=tintWall[Math.floor(j/6)%4];
      sheet(t,12.416,.031,step,17.586,balcony?0xb5afa0:patch);
      if(m===0||m===3){
        sheet(t,12.468,.043,step-.048,17.659,white);
      }
      if(m===0){
        slab(t-step*.5,12.49,.081,.191,17.78,.271,white);
        slab(t-step*.5,1.85,.157,.286,3.01,.362,concrete);
      }
      // The base alternates double casements and closed recessed entries.
      if(entry){
        slab(t,1.73,.108,2.31,3.081,.236,concrete);
        slab(t,1.593,.243,1.954,2.63,.085,shade);
        for(const sign of sides){
          slab(t+sign*.442,1.584,.311,.847,2.453,.085,0x625746);
          sheet(t+sign*.442,1.91,.362,.726,1.318,0x354348);
          slab(t+sign*.128,1.438,.401,.05,.37,.092,edge);
        }
        slab(t,3.049,.64,2.756,.204,1.34,cream);
        slab(t,2.914,1.242,2.727,.08,.081,shade);
        contact(t,.66,2.76,1.33,2.881,3.16);
        contact(t,.194,2.26,.397,-Infinity,2.938);
        for(let q=0;q<2;q++){
          const z=.627+q*.441,h=.338-.153*q;
          slab(t,h/2,z,2.508,h,.454,concrete);
          contact(t,z,2.5,.46,-Infinity,h);
        }
      }else{
        opening(t,1.949,Math.min(2.25,step-.64),1.956,glazing[seed%5],true);
      }
      if(balcony){
        const outside=m===1?-1:1;
        slab(t+outside*(step*.5-.078),12.489,.471,.154,17.817,.979,white);
        contact(t,.503,step,.977,3.449,21.63);
      }
      for(let level=0;level<6;level++){
        const base=3.535+2.978*level;
        const c=glazing[(seed+level*13+j*level)%glazing.length];
        const w=balcony?step-.464:m===0?1.337:1.716;
        opening(t,base+(balcony?1.426:1.532),w,balcony?2.118:1.637,c,balcony);
        if(balcony){
          slab(t,base+.092,.563,step,.207,1.179,white);
          slab(t,base+.552,1.044,step-.023,.785,.132,level%2?cream:white);
          sheet(t,base+.563,1.119,step-.344,.492,patch);
          slab(t,base+.941,1.055,step,.088,.196,edge);
          slab(t,base+1.182,1.078,step,.054,.066,shade);
          for(const a of [-.34,0,.34])sheet(t+step*a,base+1.055,1.087,.041,.221,shade);
        }
      }
    }
  }
  // Juche Tower Street, two small staggered returns, and the cross street.
  for(const [l,r,a,b,n] of [[.08,9.81,-.12,68.6,20],[.4,10.72,68.6,135.76,20],
      [-.29,9.61,135.76,204.29,20],[21.63,32.43,211.53,243.02,9]]){
    run(-2,l,a,b,n,true);run(2,r,a,b,n);
  }
  run(-1,-.12,.08,9.81,3);
  run(-1,204.29,9.61,20.29,3);
  run(1,213.94,.14,20.29,6,true);
  run(-2,.14,204.29,213.94,3);
  run(-1,211.53,21.63,32.43,3);
  run(-2,22.49,243.02,252.92,3);
  run(1,252.92,22.49,109.71,26,true);
  run(-1,243.02,32.43,109.71,23);
  run(1,251.09,109.71,160.39,15,true);
  run(-1,241.14,109.71,160.39,15);
  run(1,252.96,160.39,246.79,26,true);
  run(-1,243.29,160.39,236.51,23);
  run(-1,109.57,236.51,246.79,3);
  run(-2,236.51,109.57,243.29,40);
  run(2,246.79,109.57,252.96,43,true);

  // Short ventilator stacks and rows of low rectangular roof panels,
  // aligned along the two long north–south wings.
  for(const [x,z,count] of [[5,4.48,42],[241.64,113.71,28]]){
    for(let j=0;j<count;j++){
      const a=z+j*4.91;
      box(x-2.81,22.26,a,.835,.74,1.07,shade);
      box(x-2.81,22.684,a,.974,.13,1.21,stone);
      box(x+.531,22.018,a,4.709,.196,3.941,edge);
      for(const sign of sides){
        box(x+.531+sign*1.127,22.156,a,2.12,.097,3.68,0xe0dfd4);
      }
      solid(x-2.81,a,.97,1.21,21.87,22.75);
    }
  }
  for(let i=0;i<10;i++){
    const x=35.26+i*21.61,z=x>110&&x<160?244:245.86;
    box(x,22.42,z,3.24,1.146,2.54,concrete);
    box(x,23.03,z,3.54,.19,2.84,white);
    solid(x,z,3.55,2.84,21.86,23.13);
  }
  // Surveyed footpaths turn twice at the southwest elbow. Slab joints
  // and the narrow longitudinal edging stop before the crossing.
  function pave(x0,x1,z0,z1,top,col){
    box((x0+x1)/2,top-.136,(z0+z1)/2,x1-x0,.272,z1-z0,col);
  }
  const walk=0xb5afa2,strip=0xa49f96;
  pave(-8.57,-5.04,0,221.22,.098,walk);
  pave(-5.04,.45,0,214,.078,strip);
  pave(-5.04,18.47,219.64,222.74,.094,walk);
  pave(15.52,18.47,222.74,252.51,.094,walk);
  pave(18.47,22.6,214,252.51,.078,strip);
  pave(15.52,22.69,252.51,258.47,.092,walk);
  pave(22.69,254.31,255.57,258.47,.091,walk);
  pave(22.69,246.8,251.03,255.57,.074,strip);
  pave(246.8,251.38,109.57,255.57,.072,strip);
  pave(251.38,254.31,109.57,255.57,.096,walk);
  for(const [l,r,a,b] of [[9.59,13,0,204.29],[233.44,236.6,109.57,243.31],
      [32.44,233.44,239.64,243.29]])pave(l,r,a,b,.055,0x938e85);
  for(let j=0;j<74;j++){
    const z=1.38+j*2.98;
    pave(-8.57,-5.04,z,z+.022,.101,stone);
    const x=z+22.19;
    pave(x,x+.025,255.57,258.47,.096,stone);
    if(z<144)pave(251.38,254.31,z+109,z+109.023,.1,stone);
  }
  pave(-8.58,-8.37,0,219.53,.124,edge);
  pave(22.71,254.29,258.26,258.47,.12,edge);
  pave(254.16,254.34,109.71,255.57,.13,edge);

  const g=new T.BufferGeometry();
  for(const [key,values] of [['position',pos],['normal',norm],['color',colors]])g.setAttribute(key,new T.Float32BufferAttribute(values,3));
  g.setIndex(ix);
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
  return {root,blocks,rings};
}
