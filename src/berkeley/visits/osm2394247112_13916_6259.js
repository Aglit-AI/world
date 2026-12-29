// Munsu Street stepped residential complex. OFM 14/13916/6259–6260
// 2394167282, 2394247142, 2394247112 and attached lower sections.
// West facade: Uspn 2014-03-17, Korea Konsult P1000706. Koryo Tours
// documents the split rooftop text. Rear service bays and colours inferred.
export const anchor=[2216.128,526.926];
const yaw=-13*Math.PI/180,c=Math.cos(yaw),s=Math.sin(yaw);
const at=(x,z)=>[2035.8+c*x+s*z,481.4-s*x+c*z];
const wings=[
  [176,192,-127,-86,40,14],[176,192,-86,-66,26,9],
  [176,192,-66,-46,21,7],[177,192,-46,-25,12,4],
  [172,199,-25,33,9,3],[179,195,33,55,12,4],
  [179,195,55,75,21,7],[179.5,196,75,97,26,9],
  [180,196,97,134,40,14]
];
export function covers(e,n){
  if(e<2150||e>2270||n<380||n>675)return false;
  const x=c*(e-2035.8)-s*(n-481.4),z=s*(e-2035.8)+c*(n-481.4);
  return wings.some(([a,b,u,v])=>x>=a-.45&&x<=b+.45&&z>=u-.4&&z<=v+.4);
}
export const hardscape=covers;
export function build(T,coarse){
  const root=new T.Group(),rings=[],blocks=[],rows=[];
  root.name='당창건기념탑 배경살림집';root.position.set(2035.8,0,481.4);root.rotation.y=yaw;
  const red=0x993e38,rose=0xc38374,rail=0xc56250,shadow=0x5a3333;
  const slab=(x,y,z,w,h,d,color)=>rows.push([x,y,z,w,h,d,color]);
  for(const [a,b,u,v,h,levels] of wings){
    const x=(a+b)/2,z=(u+v)/2,d=v-u,w=b-a;
    const bays=Math.max(4,Math.round(d/2.86)),rise=(h-.5)/levels;
    const centre=u===-25;
    rings.push([[a,u],[b,u],[b,v],[a,v]].map(p=>at(...p)));
    blocks.push([...at(x,z),w,d,yaw,-8,h+.5]);
    slab(x,h/2-4,z,w,h+8,d,centre?0xceab93:rose);
    slab(x,h+.15,z,w+.45,.3,d+.52,0x9a8276);
    slab(x,h+.65,z,w*.41,1.1,d*.35,0xc19382);
    for(let l=0;l<levels;l++){
      const y=.5+rise*l;
      slab(a-.035,y+rise*.57,z,.12,rise*.87,d-.74,centre?0x857872:shadow);
      slab(a-.6,y+.13,z,1.32,.26,d,centre?0xc1a48b:red);
      slab(a-1.16,y+.55,z,.14,.78,d,centre?0xcab89f:rail);
      slab(a-1.18,y+.96,z,.19,.083,d,0xead2b4);
      if(!coarse||h>=26)for(let k=0;k<bays;k++){
        const dz=d/bays,t=u+(k+.5)*dz;
        const col=[0x4a434a,0x858284,0x54494a,0x454249,0xb2a393,0x706367,0x534647][(k*11+l*3+Math.round(d))%7];
        slab(a-.116,y+rise*.61,t,.09,rise*.58,dz*.62,col);
        slab(b+.04,y+rise*.5,t,.12,rise*.52,dz*.53,col);
        if(!coarse){
          slab(a-.19,y+rise*.61,t,.08,rise*.58,.069,0xd2b7ac);
          slab(a-.52,y+rise*.57,u+k*dz,.98,rise*.84,.095,red);
          slab(a-.23,y+rise*.29,t,.33,.089,dz*.72,0xa98576);
        }
      }
    }
    for(const t of [u+.26,v-.26])slab(a-.63,h*.5,t,1.37,h,.52,centre?0xf0dfc6:red);
    slab(a-.66,h-.12,z,1.48,.38,d+.2,centre?0xc1ae96:red);
    if(h!==40)continue;
    const chars=u<0?'백전':'백승';
    for(let j=0;j<2;j++){
      const t=z+(j-.5)*d*.51;
      const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
      const g=canvas.getContext('2d');g.font='900 223px sans-serif';g.fillStyle='#79202a';
      g.textAlign='center';g.textBaseline='middle';g.fillText(chars[j],128,133,243);
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
      const letter=new T.Mesh(new T.PlaneGeometry(7.1,7.1),new T.MeshLambertMaterial({map,alphaTest:.4,side:T.DoubleSide}));
      letter.position.set(a+.38,h+4.86,t);letter.rotation.y=-Math.PI/2;root.add(letter);
      for(const off of [-2.5,0,2.5])slab(a+.74,h+3.73,t+off,.14,7.2,.14,0x4d4340);
      for(const y of [1.37,4.21,6.94])slab(a+.66,h+y,t,.14,.13,6.6,0x504b49);
    }
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),rows.length);
  const m=new T.Matrix4(),color=new T.Color();
  rows.forEach(([x,y,z,w,h,d,col],i)=>{
    mesh.setMatrixAt(i,m.makeScale(w,h,d).setPosition(x,y,z));
    mesh.setColorAt(i,color.setHex(col));
  });
  mesh.castShadow=!coarse;mesh.receiveShadow=true;root.add(mesh);
  return {root,rings,blocks};
}
