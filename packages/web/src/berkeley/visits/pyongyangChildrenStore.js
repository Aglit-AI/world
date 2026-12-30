// Pyongyang Children's Department Store, Changjon Street.
// Tile 14/13915/6259, OpenFreeMap 2026-12-20, POI 531455694.
// Pyongyang, Foreign Languages Publishing House, p.129: three retail floors,
// two basements, central glass entrance. Floor heights, bays and dyes estimated.
// Ground reference is the centre of the rounded corner, not the centroid
// of the L (which falls outside the building). Coordinates east/south in m.
export const anchor=[359,236.4];
const yaw=-Math.atan2(14.8,63.1),c=Math.cos(yaw),s=Math.sin(yaw);
const absolute=(x,z)=>[anchor[0]+c*x+s*z,anchor[1]-s*x+c*z];
const perimeter=[
  [14.68,-.37],[14.04,5.02],[12.42,8.26],[9.79,11.26],[6.49,13.46],[2.08,14.97],
  [2.11,21.16],[-.26,21.24],[.05,77.39],[-14.69,77.51],[-14.8,-.13],
  [-14.4,-4.51],[-12.32,-7.86],[-10.14,-10.75],[-6.85,-12.95],[-.18,-14.99],
  [64.63,-14.95],[64.81,-12.13],[66.27,-12],[65.92,-3.34],[64.57,-3.02],[64.65,-.66]
];
export const rings=[perimeter.map(([x,z])=>absolute(x,z))];
export function build(T,coarse){
  const root=new T.Group(),store=new T.Group(),blocks=[];
  root.name='평양아동백화점';
  store.position.set(anchor[0],0,anchor[1]);store.rotation.y=yaw;
  root.add(store);
  // Batch the opaque mullions, tinted shopfronts and stone separately.
  const batches=[0,1].map(()=>({p:[],n:[],i:[],v:[]}));
  const white=0xe4e5df,edge=0xb7c5c7,frame=0x718590,base=0x918b85;
  const glazing=[0x344f60,0x385765,0x3a5766,0x304b5a];
  function add(g,color,gloss=false){
    const b=batches[+gloss],rgb=new T.Color(color),o=b.p.length/3;
    b.p.push(...g.attributes.position.array);b.n.push(...g.attributes.normal.array);
    for(let i=0;i<g.attributes.position.count;i++)b.v.push(rgb.r,rgb.g,rgb.b);
    if(g.index)for(const i of g.index.array)b.i.push(o+i);
    else for(let i=o;i<b.p.length/3;i++)b.i.push(i);
    g.dispose();
  }
  function slab(x,y,z,w,h,d,mat,angle=0,glass=false){
    add(new T.BoxGeometry(w,h,d).rotateY(angle).translate(x,y,z),mat,glass);
  }
  function block(x,z,w,d,a=0,lo=-10,hi=13.35){
    blocks.push([...absolute(x,z),w,d,yaw+a,lo,hi]);
  }
  // Continuous substrate along both returns. The foundation extends below
  // the approach to absorb the sloping grade towards the river.
  const contour=new T.Shape(perimeter.map(([x,z])=>new T.Vector2(x,-z)));
  function shell(y,height,mat){
    const g=new T.ExtrudeGeometry(contour,{depth:height,bevelEnabled:false});
    add(g.rotateX(-Math.PI/2).translate(0,y,0),mat);
  }
  shell(-10,10.03,base);
  shell(.03,12.42,0xb5bfc0);
  shell(12.45,.9,white);
  block(32.3,-7.78,64.6,14.45);block(-7.41,38.74,14.8,77.5);
  block(65.37,-7.68,1.45,8.64);block(1.03,17.84,2.12,6.7);
  for(let i=0;i<8;i++)block(0,0,5.79,29.22,Math.PI*i/8,-10,14.25);

  // Local bay coordinates run along the frontage and outward from the glass.
  function bay(x,z,a,width,i,entry=false,back=false){
    const u=Math.cos(a),v=Math.sin(a);
    const part=(dx,y,dz,w,h,d,col,glass=false)=>
      slab(x+u*dx+v*dz,y,z-v*dx+u*dz,w,h,d,col,a,glass);
    for(let level=0;level<3;level++){
      const floor=level*4.15;
      const door=entry&&!level;
      const sill=door?.04:level?.48:.29;
      const pane=glazing[(i+level*3)%4];
      part(0,floor+sill*.5,.09,width+.03,sill,.22,level?edge:base);
      part(0,floor+(sill+3.84)*.5,.075,width+.025,3.84-sill,.16,door?0x213b49:pane,true);
      part(0,floor+3.995,.13,width+.04,.31,.32,white);
      part(-width/2,floor+1.98,.2,.115,3.96,.145,edge);
      if(!back){
        part(0,floor+2.91,.177,width,.083,.11,frame);
        part(0,floor+3.67,.171,width,.29,.07,0x526f7b,true);
        part(0,floor+1.48,.185,.066,2.93,.088,edge);
      }
      if(door){
        part(0,1.41,.244,.088,2.8,.09,frame);
        part(0,2.78,.23,width,.096,.12,edge);
        for(const sign of [-1,1])part(.14*sign,1.18,.32,.05,.74,.065,white);
      }
    }
    part(0,12.84,.27,width+.035,.74,.71,white);
    part(0,13.27,.23,width+.035,.2,.93,edge);
    part(0,.06,.17,width,.12,.32,base);
  }
  const half=Math.PI/2;
  for(let i=0;i<30;i++)bay(-14.82,(i+.5)*77.46/30,-half,77.46/30,i);
  for(let i=0;i<25;i++)bay((i+.5)*64.66/25,-15,Math.PI,64.66/25,i);
  // Smaller panes on the sheltered courtyard returns, away from the road.
  for(let i=0;i<12;i++)bay(0,21.2+(i+.5)*4.68,half,4.68,i,false,true);
  for(let i=0;i<11;i++)bay(14.7+(i+.5)*4.54,-.42,0,4.54,i,false,true);
  const central=-3*Math.PI/4,step=half/13,r=14.98;
  for(let i=0;i<13;i++){
    const a=central+(i-6)*step;
    bay(r*Math.sin(a),r*Math.cos(a),a,2*r*Math.tan(step/2),i,Math.abs(i-6)<2);
  }
  for(const [y,h,radius,col] of [[13.43,.19,15.38,frame],[13.92,.81,15.65,white],[14.38,.14,15.76,edge]]){
    add(new T.CylinderGeometry(radius,radius,h,coarse?36:72).translate(0,y,0),col);
  }
  // Curve the shallow entrance canopy and the lettering about the same axis.
  const face=(a,r)=>[r*Math.sin(a),r*Math.cos(a)];
  for(let j=-3;j<=3;j++){
    const a=central+step*j;
    const [x,z]=face(a,16.1);
    slab(x,3.62,z,2.15,.28,2.45,white,a);
    const [u,v]=face(a,17.33);
    slab(u,3.54,v,2.13,.22,.13,frame,a);
  }
  const canvas=document.createElement('canvas');
  const letters=[...'평양아동백화점'];
  canvas.width=letters.length*144;canvas.height=144;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#faf7ec';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='700 119px "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
  letters.forEach((ch,i)=>ctx.fillText(ch,144*i+72,74));
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const textGeo=new T.CylinderGeometry(15.34,15.34,1.51,28,1,true,central-.371,.742);
  const label=new T.Mesh(textGeo,new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));
  label.name='평양아동백화점';label.position.y=10.43;store.add(label);
  batches.forEach(({p,n,i,v},k)=>{
    const g=new T.BufferGeometry();
    for(const [key,data] of [['position',p],['normal',n],['color',v]])g.setAttribute(key,new T.Float32BufferAttribute(data,3));
    g.setIndex(i);
    const mesh=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,specular:k?0x617786:0x141414,shininess:k?58:9}));
    mesh.castShadow=!coarse;mesh.receiveShadow=true;store.add(mesh);
  });
  return {root,blocks,rings};
}
