// Hwanggumbol. OpenFreeMap 14/13913/{6259,6260}, POI 5290902591.
// The three projecting wings belong to one 5m outline around a 10m hexagon.
// Source photographs: IPA [평양] 지하철 (2022-06-08), 황금벌역 1 & 2;
// 2427junction.com/70a-1hs30.jpg. Roof colour and cap from z19 aerial review.
export const anchor=[-2306.6,501.5];
const edge=[[-19.29,-12.55],[-16.05,-7.91],[-17.9,-3.27],[-17.9,.91],[-17.44,5.08],
  [-13.73,12.04],[-15.58,16.68],[-.74,22.71],[1.12,18.07],[7.15,16.68],[10.86,14.82],
  [14.1,11.58],[16.89,6.01],[22.45,5.54],[20.6,-10.23],[15.03,-9.76],[9.47,-14.87],
  [5.76,-16.72],[1.58,-17.65],[-3.52,-17.65],[-6.77,-22.29]];
const hex=[[12.71,-9.3],[-1.67,-15.79],[-14.66,-6.05],[-12.34,9.72],[2.04,15.75],[14.57,6.01]];
export const rings=[edge.map(([x,z])=>[anchor[0]+x,anchor[1]+z])];
export function covers(e,n){
  const x=e-anchor[0],z=n-anchor[1];
  if(Math.abs(x)>23||Math.abs(z)>23)return false;
  let inside=false;
  for(let i=0,j=edge.length-1;i<edge.length;j=i++){
    const [a,b]=edge[i],[u,v]=edge[j];
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside;
  }
  return inside;
}
export function hardscape(e,n){
  const x=e-anchor[0],z=n-anchor[1];
  return x*x+z*z<625||(x>=-28.8&&x<0&&z>=-14&&z<=12);
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],p=[],v=[],n=[],idx=[],rgb=new T.Color();
  root.name='황금벌역';root.position.set(anchor[0],0,anchor[1]);
  const white=0xe9e6da,ivory=0xd6d3c6,sand=0xc5b894,shade=0x8b877a,metal=0xa9bbb4;
  const windowBlue=0x455963,glass=0x32474b,frame=0x303839,red=0xc12427,steel=0xa7aaa4;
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
  const column=new T.CylinderGeometry(1,1,1,coarse?10:24);
  function solid(x,z,w,d,yaw,hi,lo=-8){
    blocks.push([x+anchor[0],z+anchor[1],w,d,yaw,lo,hi]);
  }
  function tier(points,scale,y,h,col){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    const slab=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false});
    slab.rotateX(-Math.PI/2);
    stamp(slab,0,y,0,scale,h,scale,col);
    slab.dispose();
  }
  tier(hex,.994,-8,17.63,frame);
  tier(edge,.99,4.23,.46,ivory);
  tier(edge,1,4.68,.32,sand);
  tier(edge,.985,5,.06,shade);
  tier(hex,1.026,9.53,.36,white);
  tier(hex,1.055,9.89,.13,metal);
  tier(hex,.4,10.02,.41,shade);
  tier(hex,.426,10.43,.16,metal);
  solid(0,0,10,10,0,10.59,10);
  // Split the hexagon into horizontal collision strips. Keep the lower
  // perimeter open beneath the three eaves for walking between the columns.
  for(let i=0;i<32;i++){
    const z=i-15.5,xs=[];
    for(let j=0;j<6;j++){
      const [a,b]=hex[j],[u,v]=hex[(j+1)%6];
      if((b>z)!==(v>z))xs.push(a+(u-a)*(z-b)/(v-b));
    }
    if(xs.length===2)solid((xs[0]+xs[1])/2,z,Math.abs(xs[0]-xs[1]),1,0,10);
  }
  for(let i=0;i<6;i++){
    const [x,z]=hex[i],[a,b]=hex[(i+1)%6];
    const w=Math.hypot(a-x,b-z),yaw=Math.atan2(z-b,a-x),c=Math.cos(yaw),s=Math.sin(yaw);
    function loc(u,r){return [(x+a)*.5+c*u+s*r,(z+b)*.5-s*u+c*r]}
    function panel(u,y,r,l,h,d,col,roll=0){
      const [e,n]=loc(u,r);
      box(e,y,n,l,h,d,col,yaw,roll);
    }
    function stroke(u,y,v,t,r,width,depth,col){
      panel((u+v)/2,(y+t)/2,r,Math.hypot(v-u,t-y)+width*.42,width,depth,col,Math.atan2(t-y,v-u));
    }
    const portal=i%2===1,reach=portal?7.86:4.11;
    solid(...loc(0,reach/2),w,reach,yaw,5.06,4.23);
    // Grey-blue glazing and shallow fins on the upper lantern.
    for(let j=0;j<12;j++){
      const u=w*((j+.5)/12-.5);
      panel(u,7.3,.02,w/12-.11,4.43,.14,j%3===0?windowBlue:glass);
      panel(u-w/24,7.31,.19,.11,4.43,.44,white);
    }
    for(let j=1;j<=3;j++)panel(0,5.05+j*1.12,.132,w,.072,.085,steel);
    // Glazed door pairs under the deeper wings. Dark vertical dividers
    // continue across the upper lights, above the steel kick plates.
    for(let j=0;j<12;j++){
      const u=w*((j+.5)/12-.5),door=portal&&j>1&&j<10;
      panel(u,2.08,.015,w/12-.056,4.09,.17,door?steel:frame);
      panel(u,1.57,.125,w/12-.16,2.72,.11,door?glass:windowBlue);
      panel(u,3.66,.122,w/12-.15,.94,.09,windowBlue);
      if(!coarse&&door){
        panel(u,1.18,.201,w/12-.17,.072,.07,steel);
        panel(u+(j%2?-.42:.42),1.41,.285,.051,.63,.08,white);
      }
    }
    panel(0,3.12,.23,w,.19,.29,ivory);
    panel(0,.11,.12,w,.22,.12,shade);
    solid(...loc(0,.03),w,.31,yaw,4.23);
    if(portal){
      for(const sign of [-1,1]){
        const [e,n]=loc(sign*6.85,6.75);
        stamp(column,e,2.04,n,.48,4.48,.48,white);
        stamp(column,e,.14,n,.53,.29,.53,shade);
        stamp(column,e,4.11,n,.61,.31,.61,ivory);
        solid(e,n,1,1,yaw,4.28);
      }
      panel(0,4.55,7.75,w,.64,.26,white);
      if(!coarse)for(let j=-6;j<=6;j++)panel(j*1.08,4.215,4.1,.07,.06,6.67,shade);
    }else{
      // The screen bows towards the street. Closely spaced light uprights
      // conceal the glazed wall, leaving darker gaps visible at oblique angles.
      const count=coarse?26:50;
      for(let j=0;j<count;j++){
        const t=(j+.5)/count*2-1,r=4.16-1.56*t*t;
        panel(t*w*.498,4.82,r,w/count*.67,8.77,.49,white);
        panel(t*w*.498,9.28,r,w/count+.04,.34,.65,ivory);
        panel(t*w*.498,.36,r,w/count+.04,.32,.62,sand);
      }
      for(let j=-3;j<=3;j++){
        const t=j/3.5;
        solid(...loc(t*w*.5,4.16-1.56*t*t),w/7,.67,yaw,9.45);
      }
    }
    if(i!==2)continue;
    // Red station identification on the west screen, drawn as solid strokes
    // so the relief does not depend on a device's installed fonts.
    const letters={
          지:[[0,.84,.6,.84],[.34,.84,.31,.57],[.31,.57,0,.14],[.28,.54,.59,.16],[.87,.98,.87,.01]],
          하:[[.21,.94,.41,.94],[0,.75,.64,.75],[.82,.99,.82,.01],[.82,.51,1,.51]],
          철:[[.19,.95,.4,.95],[0,.8,.59,.8],[.3,.79,.03,.48],[.27,.74,.56,.49],[.54,.65,.83,.65],[.85,.99,.85,.44],[.17,.38,.85,.38],[.85,.38,.85,.21],[.17,.21,.85,.21],[.17,.21,.17,.04],[.17,.04,.9,.04]],
          도:[[.13,.9,.88,.9],[.13,.9,.13,.48],[.13,.48,.88,.48],[.5,.48,.5,.14],[0,.14,1,.14]],
          황:[[.11,.96,.38,.96],[0,.84,.52,.84],[.26,.51,.26,.4],[.01,.39,.59,.39],[.73,.99,.73,.35],[.73,.67,.99,.67]],
          금:[[.13,.92,.84,.92],[.84,.92,.8,.56],[0,.52,1,.52],[.15,.36,.84,.36],[.84,.36,.84,.04],[.84,.04,.15,.04],[.15,.04,.15,.36]],
          벌:[[.05,.97,.05,.52],[.48,.97,.48,.52],[.05,.74,.48,.74],[.05,.52,.48,.52],[.56,.73,.86,.73],[.86,.99,.86,.46],[.15,.39,.86,.39],[.86,.39,.86,.22],[.15,.22,.86,.22],[.15,.22,.15,.05],[.15,.05,.9,.05]],
          역:[[.56,.83,.83,.83],[.56,.58,.83,.58],[.85,.99,.85,.41],[.14,.32,.85,.32],[.85,.32,.85,.01]]
    };
    for(const [word,y,size] of [['지하철도',6.58,.89],['황금벌역',4.48,1.62]]){
      [...word].forEach((ch,j)=>{
        const mid=(j-1.5)*size*1.28,r=4.66-1.56*(mid/8)**2;
        const draw=(u,v,a,b)=>stroke(mid+(u-.5)*size,y+v*size,mid+(a-.5)*size,y+b*size,r,size*.096,.18,red);
        for(const seg of letters[ch])draw(...seg);
        const circles=ch==='황'?[[.26,.65,.17,.108],[.48,.158,.28,.122]]:
          ch==='하'?[[.31,.39,.21,.21]]:ch==='역'?[[.27,.7,.21,.21]]:[];
        for(const [cx,cy,rx,ry] of circles)for(let k=0;k<16;k++){
          const a=k*Math.PI/8,b=a+Math.PI/8;
          draw(cx+rx*Math.cos(a),cy+ry*Math.sin(a),cx+rx*Math.cos(b),cy+ry*Math.sin(b));
        }
      });
    }
    for(let k=0;k<32;k++){
      const t=k*Math.PI/16;
      panel(.76*Math.cos(t),8.53+.76*Math.sin(t),4.58,.17,.102,.16,red,t+Math.PI/2);
    }
    for(const d of [-1,1]){
      stroke(d*.54,8.68,d*.12,8.82,4.58,.12,.14,red);
      stroke(d*.41,8.74,d*.05,8.03,4.58,.15,.14,red);
      stroke(d*.35,8.15,d*.05,8.5,4.58,.105,.14,red);
    }
  }
  column.dispose();
  cube.dispose();
  const g=new T.BufferGeometry();
  for(const [key,a] of [['position',p],['normal',n],['color',v]])g.setAttribute(key,new T.Float32BufferAttribute(a,3));
  g.setIndex(idx);
  const mesh=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,specular:0x171919,shininess:16}));
  mesh.castShadow=!coarse;mesh.receiveShadow=true;root.add(mesh);
  return {root,blocks,rings};
}
