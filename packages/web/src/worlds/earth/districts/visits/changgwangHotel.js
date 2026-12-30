// Changgwangsan Hotel, Pyongyang. Northeast frontage. OSM 63353710,
// 131615630 and both 63 m building parts; KKF Changgwangsan Hotel
// brochure pp.1–2, Koryo Tours entrance photographs and aerial roof study.
// Exact mullion divisions and service elevations estimated.
export const anchor=[-1740.5,1357.3];
const yaw=Math.atan2(.609,-.793),C=Math.cos(yaw),S=Math.sin(yaw);
function world(x,z){return [anchor[0]+C*x+S*z,anchor[1]+C*z-S*x]}
function mask(e,n,pad){
  const a=e-anchor[0],b=n-anchor[1],x=C*a-S*b,z=S*a+C*b;
  if(pad&&x> -64&&x<104&&z>31&&z<57.8)return true;
  return (x> -34.25&&x<45.05&&z> -52.9&&z<35)||
    (x> -61.55&&x<102&&z>18.4&&z<35)||
    (x> -61.55&&x< -49.65&&z> -55.95&&z<19.5)||
    (x> -61.55&&x< -41.1&&z> -75&&z< -55.3)||
    (x> -50.55&&x< -45.2&&z> -55.95&&z< -52.1)||
    (x>44&&x<125.8&&z>7.3&&z<23.9)||
    (x> -5.55&&x<18.9&&z>34&&z<39.7);
}
export function covers(e,n){return mask(e,n,false)}
export function hardscape(e,n){return mask(e,n,true)}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[];
  root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  root.name='Changgwangsan Hotel';
  const white=0xe5e3da,porcelain=0xf3eee3,wall=0xc6c7c3,shadow=0x716961,
    slab=0xaaa59d,rust=0x975c54,deep=0x283945,steel=0x758185,
    bronze=0x9b7d5b,azure=0x31668a,blue=0x29405a,light=0x547889;
  const sides=[-1,1];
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

  function mass(l,r,a,b,bottom,top,col,roof=true){
    const x=(l+r)/2,z=(a+b)/2,w=r-l,d=b-a;
    box(x,(top+bottom)/2,z,w,top-bottom,d,col);
    solid(x,z,w,d,bottom<0?-Infinity:bottom,top);
    rings.push([[l,a],[r,a],[r,b],[l,b]].map(([u,v])=>world(u,v)));
    if(roof){
      box(x,top-.204,z,w+.26,.36,d+.26,white);
      box(x,top+.016,z,w-.62,.03,d-.62,rust);
    }
  }
  mass(-33.85,44.53,-52.4,34.48,-2,8,wall);
  mass(-61.12,-33.85,18.85,34.48,-2,8,white);
  mass(-61.12,-50,-55.64,18.85,-2,8,wall);
  mass(-61.12,-41.58,-74.4,-55.64,-2,8,wall);
  mass(-50,-45.72,-55.64,-52.72,-2,8,wall);
  mass(44.53,89.75,7.8,34.48,-2,8,wall);
  mass(89.75,101.37,23.28,34.48,-2,8,white);
  mass(89.75,125.12,7.8,23.28,-2,5,wall);
  // Recessed side loggias between full-height blades. Room glass sits
  // behind the pale balcony parapets, distinct from the glazed narrow ends.
  function tower(x,z,w,d,west){
    const h=53.44,rise=h/16;
    mass(x-w/2,x+w/2,z-d/2,z+d/2,8,63,wall);
    for(const k of sides){
      const f=z+k*d/2,side=x+k*w/2;
      box(x,35.41,f+k*.13,w-.9,54.73,.28,deep);
      for(let j=0;j<16;j++){
        const y=8.23+rise*j;
        const gain=.69+.022*j;
        box(x,y+rise/2,f+k*.31,w-1.15,rise-.08,.12,blue,gain);
        for(let i=0;i<10;i++){
          box(x+(i-4.5)*(w-1.6)/10,y+1.67,f+k*.39,(w-1.6)/10-.055,2.09,.055,
            i===2||i===7?azure:light,gain*(.76+.144*Math.sin(13*i+67*j)));
        }
        box(x,y+.46,f+k*.435,w-1,.085,.104,steel);
      }
      for(let i=0;i<=10;i++){
        const u=x+(i-5)*(w-1.6)/10;
        box(u,35.19,f+k*.449,.074,h+.55,.141,i%5?steel:shadow);
      }
      for(const sign of sides){
        box(x+sign*(w/2-.34),35.38,f+k*.406,.71,54.84,1,white);
        box(x+sign*(w/2-.75),35.43,f+k*.5,.14,54.77,.3,bronze);
      }
      box(x,62.27,f+k*.48,w+.23,.98,1.02,white);
      box(x,61.68,f+k*.57,w+.23,.24,.88,shadow);
      box(x,62.88,f+k*.48,w+.43,.26,1.31,porcelain);
      // Broad faces: blue vertical end strips and three groups of balconies.
      for(const sign of sides){
        const a=z+sign*(d/2-3.03);
        box(side+k*.22,35.07,a,.46,54.03,5.94,white);
        box(side+k*.48,35.02,a,.137,53.69,3.98,blue);
        for(let j=0;j<16;j++){
          box(side+k*.59,9.81+rise*j,a,.111,2.27,3.88,azure,.76+.016*j);
        }
        box(side+k*.62,35.02,a,.08,h,.075,steel);
      }
      const pitch=(d-12.2)/12;
      for(let j=0;j<16;j++){
        const y=8.15+rise*j;
        box(side+k*.05,y+1.48,z,.145,3.17,d-12.2,deep);
        box(side+k*.65,y+.153,z,1.49,.31,d-12.17,slab);
        box(side+k*1.28,y+.602,z,.254,.825,d-12.18,wall);
        box(side+k*1.28,y+.992,z,.324,.137,d-12.18,white);
        box(side+k*1.28,y+1.27,z,.092,.081,d-12.18,steel);
        for(let i=0;i<12;i++){
          const a=z+(i-5.5)*pitch;
          box(side+k*.14,y+1.7,a,.093,2.51,pitch-.24,
            (j*13+i*7)%17===0?0xa4a096:light,.62+.18*Math.cos(7*i+31*j));
          if(!coarse){
            box(side+k*.206,y+1.7,a,.075,2.51,.095,wall);
            box(side+k*1.28,y+1.12,a,.062,.29,.061,steel);
          }
        }
      }
      for(let i=0;i<=12;i++){
        const a=z+(i-6)*pitch;
        box(side+k*.25,34.84,a,.53,h,.223,wall);
        if(i%4===0)box(side+k*.81,35.21,a,1.68,54.45,.5,white);
      }
      box(side+k*.71,62.21,z,1.66,1.45,d+.32,white);
      solid(side+k*.73,z,1.46,d,8,63);
      if(k===-1||west){
        box(side-k*.59,63.69,z,1.22,1.45,d-1.1,wall);
        box(side-k*.59,64.46,z,1.4,.144,d-.86,white);
        solid(side-k*.59,z,1.22,d-1.1,63,64.53);
      }
    }
  }
  tower(-23.96,-3,19.79,48.6,false);
  tower(34.71,-2.32,19.59,48.18,true);

  // Two floors of storefront and meeting-room glazing, under a stepped
  // parapet. Preserve the gap to the long service block on the east.
  function elevation(x,z,w,n,dir,h=8){
    const k=Math.sign(dir),side=Math.abs(dir)===2,p=w/n;
    function strip(a,y,b,span,height,depth,col,gain=1){
      box(x+(side?b*k:a),y,z+(side?a:b*k),side?depth:span,height,side?span:depth,col,gain);
    }
    strip(0,.38,.078,w,.83,.21,slab);
    strip(0,h-.76,.12,w,.96,.291,white);
    strip(0,h-.29,.21,w+.17,.161,.501,porcelain);
    for(let j=0;j<(h===8?2:1);j++){
      const y=2.18+j*3.24;
      strip(0,y,.076,w-.14,2.93,.167,deep);
      for(let i=0;i<n;i++){
        const u=p*(i+.5)-w/2;
        strip(u,y,.177,p-.22,2.657,.089,j?light:blue,.86+.145*Math.sin(5*i+12*j));
        strip(u,y,.259,.069,2.78,.144,wall);
        strip(u,y+.71,.27,p-.12,.091,.12,steel);
      }
      strip(0,y-1.39,.31,w,.157,.54,porcelain);
    }
    for(let i=0;i<=n;i++)strip(i*p-w/2,h/2,.26,.29,h-.85,.597,white);
  }
  elevation(-35.66,34.48,50.9,13,1);
  elevation(62.08,34.48,78.58,20,1);
  elevation(113.25,23.28,23.66,6,1,5);
  elevation(5.34,-52.4,78.32,20,-1);
  elevation(-61.12,-19.96,108.8,27,-2);
  elevation(-33.85,-16.76,70.96,17,-2);
  elevation(44.53,-22.33,60.14,15,2);
  elevation(67.14,7.8,45.12,12,-1);
  elevation(125.12,15.54,15.42,4,2,5);
  elevation(-51.35,-74.4,19.44,5,-1);
  // Bronze-edged central vestibule and broad overhanging canopy.
  const cx=6.59;
  box(cx,4.07,34.67,33.6,7.85,.39,deep);
  for(let j=0;j<24;j++){
    const x=cx+(j-11.5)*1.4,door=j>7&&j<16;
    box(x,5.68,34.911,1.314,3.82,.122,light,.87+.103*Math.cos(j*44));
    box(x,2.04,34.922,1.32,3.125,.114,door?0x493d36:blue);
    box(x+.682,4.03,35.03,.108,7.58,.236,bronze);
    box(x,2.98,35.026,1.328,.096,.19,bronze);
    box(x,1.33,35.026,1.33,.131,.174,bronze);
    if(door){
      box(x,.562,35.023,1.325,.24,.174,bronze);
      box(x+(j%2?-.46:.46),1.57,35.133,.06,.701,.089,porcelain);
    }
  }
  solid(cx,34.825,33.6,.69,-Infinity,8);
  for(const k of sides){
    for(const v of [6.05,11.18,15.22]){
      box(cx+k*v,4.02,35.17,.63,7.93,.734,white);
      solid(cx+k*v,35.17,.63,.734,-Infinity,8);
    }
    box(cx+k*10.62,2.246,38.24,.65,4.32,.58,bronze);
    box(cx+k*10.62,.499,38.24,.82,.72,.741,shadow);
    solid(cx+k*10.62,38.24,.82,.741,-Infinity,4.4);
  }
  box(cx,7.9,35.17,34.1,.68,1.51,white);
  box(cx,4.56,36.975,23.52,.792,4.72,white);
  box(cx,4.83,36.975,23.69,.207,4.82,porcelain);
  box(cx,4.119,36.975,23.52,.137,4.72,bronze);
  box(cx,4.565,39.362,23.53,.45,.07,0x79483a);
  solid(cx,36.975,23.69,4.82,4.05,4.96);
  for(let i=-5;i<=5;i++)box(cx+1.86*i,4.021,37.74,.29,.07,.29,0xffedc7);
  // Short runs of steps match the full width of the entrance.
  for(let i=0;i<3;i++){
    const z=40.28-i*.432,y=.158+i*.155;
    box(cx,y/2,z,19.2,y,.435,slab);
    box(cx,y-.019,z+.196,19.21,.05,.051,white);
    solid(cx,z,19.2,.435,-Infinity,y);
  }
  box(cx,.232,36.85,19.2,.465,4.71,slab);
  solid(cx,36.85,19.2,4.71,-Infinity,.465);
  // Paved apron ends short of the surveyed pedestrian path at local z59.
  box(20,-.14,45.877,167,.347,22.735,0x858481);
  box(cx,.031,48.9,18.58,.046,16.7,0xb5ae9e);
  for(let i=0;i<10;i++)box(cx,.058,41.147+i*1.706,18.58,.008,.029,shadow);
  for(let i=-5;i<=5;i++)box(cx+i*1.738,.059,48.93,.03,.008,16.642,shadow);
  for(let j=0;j<19;j++)box(36.3+2.66*j,.039,52.3,.096,.012,5.04,0xdfd9c9);
  for(const k of sides)for(const u of [12.2,14.45]){
    const x=cx+k*u;
    box(x,.32,38.2,1.57,.59,1.57,slab);
    box(x,.597,38.2,1.76,.126,1.76,white);
    box(x,.671,38.2,1.55,.036,1.55,shadow);
    box(x,.87,38.2,.141,.6,.141,shadow);
    solid(x,38.2,1.76,1.76,-Infinity,2.6);
    const foliage=new T.SphereGeometry(1,10,7).scale(.69,1.09,.69).translate(x,1.85,38.2);
    const p=foliage.attributes.position,N=foliage.attributes.normal;
    const start=pos.length/3;
    for(let j=0;j<p.count;j++){
      tint.set(0x416740).multiplyScalar(.86+.25*N.getY(j));
      pos.push(p.getX(j),p.getY(j),p.getZ(j));norm.push(N.getX(j),N.getY(j),N.getZ(j));
      colors.push(tint.r,tint.g,tint.b);
    }
    for(const index of foliage.index.array)ix.push(start+index);
    foliage.dispose();
  }

  const g=new T.BufferGeometry();
  for(const [key,values] of [['position',pos],['normal',norm],['color',colors]])g.setAttribute(key,new T.Float32BufferAttribute(values,3));
  g.setIndex(ix);
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
  return {root,blocks,rings};
}
