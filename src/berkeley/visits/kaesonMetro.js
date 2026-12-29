// Kaeson. OpenFreeMap 14/13915/6259 entrance 5294884991.
// The rail POI 100208577081 is under woodland, south of the only mapped hall.
// Exterior from the April and May 2019 NK News photos, replacing the older
// ribbed elevation visible in Nicor's 2012 Kaeson station 03.
export const anchor=[90,-1227];
const edge=[[75.1,-1212.5],[96,-1205.6],[99.2,-1208.4],[98.3,-1212.5],
  [108.5,-1221.8],[106.2,-1232.9],[109.4,-1235.7],[108,-1241.8],[87.2,-1248.7],[70.9,-1234.3]];
export const rings=[edge];
export function covers(e,s){
  let inside=false;
  for(let i=0,j=edge.length-1;i<edge.length;j=i++){
    const [x,z]=edge[i],[a,b]=edge[j];
    if((z>s)!==(b>s)&&e<x+(a-x)*(s-z)/(b-z))inside=!inside;
  }
  return inside;
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],p=[],v=[],n=[],idx=[],rgb=new T.Color();
  root.name='개선역';
  const white=0xeceae4,edgeWhite=0xd4d9dc,azure=0x588aca,blue=0x3975bc;
  const glass=0x293e4b,steel=0x737f85,grey=0x958c85,red=0xc2252b;
  const cube=new T.BoxGeometry();
  function stamp(g,x,y,z,w,h,d,col,yaw=0,roll=0){
    const start=p.length/3,c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(roll),b=Math.sin(roll);
    const pos=g.attributes.position,norm=g.attributes.normal;
    rgb.set(col);
    for(let k=0;k<pos.count;k++){
      const u=w*pos.getX(k),r=h*pos.getY(k),t=d*pos.getZ(k),f=a*u-b*r;
      p.push(x+c*f+s*t,y+b*u+a*r,z-s*f+c*t);
      const l=norm.getX(k),m=norm.getY(k),o=norm.getZ(k),q=a*l-b*m;
      n.push(c*q+s*o,b*l+a*m,-s*q+c*o);
      v.push(rgb.r,rgb.g,rgb.b);
      if(!g.index)idx.push(start+k);
    }
    if(g.index)for(const k of g.index.array)idx.push(start+k);
  }
  function box(...a){stamp(cube,...a)}
  function solid(x,z,w,d,yaw,hi,lo=-8){blocks.push([x,z,w,d,yaw,lo,hi])}
  // Keep the two offsets along the park side. Front and side frames follow
  // the surveyed edge bearings rather than snapping to a regular hexagon.
  const contour=new T.Shape(edge.map(([x,z])=>new T.Vector2(x-90,-z-1227)));
  const slab=new T.ExtrudeGeometry(contour,{depth:1,bevelEnabled:false});
  slab.rotateX(-Math.PI/2);
  for(const [y,h,scale,col] of [[-8,8.47,1.013,grey],[.47,8.53,1,azure],
    [8.89,.24,1.018,white],[9.12,.14,1.005,steel]]){
    stamp(slab,90,y,-1227,scale,h,scale,col);
  }
  slab.dispose();
  for(let j=0;j<21;j++){
    const z=-1248+j*2,xs=[];
    for(let i=0;i<edge.length;i++){
      const [x,a]=edge[i],[t,b]=edge[(i+1)%edge.length];
      if((a>z)!==(b>z))xs.push(x+(t-x)*(z-a)/(b-a));
    }
    if(xs.length)solid((Math.min(...xs)+Math.max(...xs))/2,z,Math.max(...xs)-Math.min(...xs),2,0,9.26);
  }
  function face(i){
    const [x,z]=edge[i],[a,b]=edge[(i+1)%edge.length];
    const span=Math.hypot(a-x,b-z),yaw=Math.atan2(z-b,a-x),c=Math.cos(yaw),s=Math.sin(yaw);
    function at(u,r){return [(x+a)*.5+c*u+s*r,(z+b)*.5-s*u+c*r]}
    function panel(u,y,r,w,h,d,col,roll=0){
      const [e,n]=at(u,r);box(e,y,n,w,h,d,col,yaw,roll);
    }
    function line(l,m,k,t,r,w,d,col){
      panel((l+k)/2,(m+t)/2,r,Math.hypot(k-l,t-m)+.02,w,d,col,Math.atan2(t-m,k-l));
    }
    panel(0,7.94,.095,span,1.88,.19,white);
    panel(0,1.03,.056,span,1.12,.11,blue);
    if(!coarse)for(let j=1;j<9;j++)panel(0,j*.9+.33,.117,span,.015,.018,0x497eb5);
    if(span<8)return;
    if(i===9){
      // Five narrow windows with deep white reveals. The continuous sill is
      // flared outward while each upright leans back towards the wall.
      panel(0,4.94,.15,11.976,3.94,.32,glass);
      for(let j=-2;j<=2;j++){
        const u=j*2.26;
        panel(u,4.97,.33,1.4,3.38,.09,0x496677);
        for(const y of [3.98,5.93])panel(u,y,.4,1.45,.09,.11,steel);
      }
      for(let j=0;j<=5;j++){
        const u=(j-2.5)*2.26;
        for(let k=0;k<7;k++)panel(u,3.13+.54*k,.62-k*.037,.87,.55,1.14-k*.1,white);
      }
      panel(0,2.82,.65,12.24,.37,1.21,edgeWhite);
      panel(0,6.97,.34,12.24,.21,.69,white);
      solid(...at(0,.59),12.24,1.26,yaw,7.1,2.63);
      // Red circular metro marker and the two lines visible on the 2019 fascia.
      for(let j=0;j<30;j++){
        const t=j*Math.PI/15;
        panel(1.38*Math.cos(t),11.6+1.38*Math.sin(t),.12,.31,.15,.15,red,t+Math.PI/2);
      }
      for(const sign of [-1,1]){
        line(sign*.99,11.93,sign*.18,12.08,.12,.2,.16,red);
        line(sign*.71,11.97,sign*.08,10.75,.12,.26,.16,red);
        line(sign*.66,10.94,sign*.06,11.55,.12,.19,.16,red);
      }
      if(!coarse){
        const letters={
          지:[[0,.84,.6,.84],[.34,.84,.31,.57],[.31,.57,0,.14],[.28,.54,.59,.16],[.87,.98,.87,.01]],
          하:[[.21,.94,.41,.94],[0,.75,.64,.75],[.82,.99,.82,.01],[.82,.51,1,.51]],
          철:[[.19,.95,.4,.95],[0,.8,.59,.8],[.3,.79,.03,.48],[.27,.74,.56,.49],[.54,.65,.83,.65],[.85,.99,.85,.44],[.17,.38,.85,.38],[.85,.38,.85,.21],[.17,.21,.85,.21],[.17,.21,.17,.04],[.17,.04,.9,.04]],
          도:[[.13,.9,.88,.9],[.13,.9,.13,.48],[.13,.48,.88,.48],[.5,.48,.5,.14],[0,.14,1,.14]],
          개:[[0,.82,.36,.82],[.36,.82,.32,.49],[.32,.49,.02,.2],[.58,.96,.58,.04],[.9,.99,.9,0],[.58,.56,.9,.56]],
          선:[[.31,.94,.24,.65],[.24,.65,.01,.34],[.24,.69,.56,.35],[.51,.69,.85,.69],[.85,.99,.85,.26],[.17,.28,.17,.05],[.17,.05,.89,.05]],
          역:[[.56,.83,.83,.83],[.56,.58,.83,.58],[.85,.99,.85,.41],[.14,.32,.85,.32],[.85,.32,.85,.01]]
        };
        for(const [word,y,size,r] of [['지하철도',9.29,.73,.14],['개선역',7.3,1.3,.36]]){
          [...word].forEach((ch,j)=>{
            const x=(j-(word.length-1)/2)*size*1.27-size*.5;
            const stroke=(a,b,c,d)=>line(x+a*size,y+b*size,x+c*size,y+d*size,r,size*.119,.17,red);
            for(const seg of letters[ch])stroke(...seg);
            if(ch==='하'||ch==='역'){
              const cx=ch==='하'?.31:.27,cy=ch==='하'?.39:.7;
              for(let i=0;i<14;i++){
                const a=i*Math.PI/7,b=a+Math.PI/7;
                stroke(cx+.21*Math.cos(a),cy+.21*Math.sin(a),cx+.21*Math.cos(b),cy+.21*Math.sin(b));
              }
            }
          });
        }
      }
      return;
    }
    if(i===0||i===8){
      // Paired lateral entrances under the high glazed recesses.
      panel(0,3.53,.17,11.82,6.86,.34,glass);
      for(let j=-4;j<=4;j++){
        const u=j*1.27;
        panel(u,4.95,.35,1.18,3.74,.1,j%2?0x355269:0x466475);
        panel(u,1.47,.39,1.2,2.93,.16,steel);
        panel(u,1.51,.5,1.04,2.6,.09,glass);
        if(!coarse)panel(u+.37,1.31,.6,.053,.57,.09,edgeWhite);
      }
      for(let j=-3;j<=3;j++)panel(j*1.91,5.09,.64,.23,3.85,.84,white);
      panel(0,3.04,.92,12.1,.26,1.95,white);
      solid(...at(0,1),12.1,2,yaw,3.17,2.91);
      for(const sign of [-1,1]){
        panel(sign*6.42,3.56,.39,.96,7.12,.83,white);
        solid(...at(sign*6.42,.4),.96,.84,yaw,7.1);
      }
      solid(...at(0,.21),11.88,.5,yaw,7);
    }else{
      for(let j=-1;j<=1;j++)panel(j*1.96,4.67,.17,1.15,3.43,.4,glass);
    }
  }
  for(let i=0;i<edge.length;i++)face(i);
  // West footway is two metres below the park path. Match the terrain
  // transition across the treads with landings on both sides.
  for(const [z,width] of [[-1245.55,5.65],[-1202.8,5.2]]){
    for(let k=0;k<13;k++){
      const x=52+(k+.5)*9/13,h=-2+(k+1)*2/13;
      box(x,h-1,z,9/13,2,width,grey);
      box(x,h-.032,z,9/13+.02,.064,width,edgeWhite);
      solid(x,z,9/13,width,0,h);
      for(const sign of [-1,1]){
        const side=z+sign*width*.5;
        box(x,h-.69,side,9/13,2,.26,steel);
        solid(x,side,9/13,.26,0,h+.31);
      }
    }
  }
  cube.dispose();
  const g=new T.BufferGeometry();
  for(const [key,a] of [['position',p],['normal',n],['color',v]])g.setAttribute(key,new T.Float32BufferAttribute(a,3));
  g.setIndex(idx);
  const mesh=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,specular:0x171919,shininess:16}));
  mesh.castShadow=!coarse;mesh.receiveShadow=true;root.add(mesh);
  return {root,blocks,rings};
}
