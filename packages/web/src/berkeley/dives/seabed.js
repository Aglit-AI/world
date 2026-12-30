// Keep the same triangle budget inside the underwater fog. World-locked
// samples overlap exactly when the window moves. Chart soundings stay separate.
export function seabedWindow(T,site,bottom,reef){
  const step=1.75,side=64,stride=side+1,width=side*step;
  const floor=new T.PlaneGeometry(width,width,side,side);
  floor.rotateX(-Math.PI/2);
  const {position:pos,uv}=floor.attributes;
  const colors=new T.BufferAttribute(new Float32Array(pos.count*3),3);
  floor.setAttribute('color',colors);
  const sand=new T.Color(0xaea78e),lime=new T.Color(0xe6d29a);
  const mud=new T.Color(0x78858a),rock=new T.Color(0x374851),tint=new T.Color();
  const carbonate=reef||['keys','ningaloo','redsea','maldives'].includes(site.dive);
  const ledge=['epr','davidson','kelp','lostcity'].includes(site.dive);
  const [lat,lon]=site.loc;
  const east=lon*111195*Math.cos(lat*Math.PI/180),south=-lat*111195;
  let left,top,version;
  function center(x,z){
    const a=Math.round(x/14)*14-width/2,b=Math.round(z/14)*14-width/2;
    if(a===left&&b===top&&version===site.inland?.version)return;
    version=site.inland?.version;
    left=a;top=b;
    for(let j=0;j<=side;j++)for(let i=0;i<=side;i++){
      const px=a+i*step,pz=b+j*step,k=i+j*stride,d=bottom(px,pz);
      const sx=bottom(px+6,pz)-bottom(px-6,pz),sz=bottom(px,pz+6)-bottom(px,pz-6);
      const grade=Math.sqrt(sx*sx+sz*sz)/12;
      const coral=carbonate&&d<48;
      const hard=Math.min(1,(ledge?.55:coral?.48:.02)+grade*2.7);
      const u=east+px,v=south+pz;
      // Illustrative unresolved sediment waves and irregular harder shelves.
      // No vertical exaggeration of the bathymetry or inferred survey points.
      const cross=Math.sin(.29*u+.13*v)+.5*Math.sin(.17*v-.31*u);
      const ridge=Math.sin(.68*v+.21*u+cross);
      const shelf=Math.sin(.47*u-.33*v+ridge*.55);
      const grit=Math.sin(.93*u+.51*v)*Math.cos(.82*v-.38*u);
      // Grain and bedding affect the tint only. Preserve the
      // interpolated chart height at every vertex, including slopes.
      pos.setXYZ(k,px,-d,pz);
      uv.setXY(k,px/12,-pz/12);
      tint.copy(coral?lime:d>80?mud:sand).lerp(rock,hard*.62)
        .multiplyScalar(.92+.13*ridge+.07*cross+.08*grit+.11*shelf);
      colors.setXYZ(k,tint.r,tint.g,tint.b);
    }
    pos.needsUpdate=uv.needsUpdate=colors.needsUpdate=true;
    floor.computeVertexNormals();
    floor.computeBoundingSphere();
  }
  function depth(x,z){
    const u=(x-left)/step,v=(z-top)/step;
    if(!(u>=0&&v>=0&&u<side&&v<side))return bottom(x,z);
    const i=Math.floor(u),j=Math.floor(v),k=i+j*stride,f=u-i,g=v-j;
    return -(f+g<=1?pos.getY(k)*(1-f-g)+pos.getY(k+1)*f+pos.getY(k+stride)*g:
      pos.getY(k+stride+1)*(f+g-1)+pos.getY(k+1)*(1-g)+pos.getY(k+stride)*(1-f));
  }
  return {floor,center,depth};
}
