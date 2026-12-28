// Café Press, terrace-side service. Local +Z looks out across the queue.
// Library owns the F4 deck, map registration and rotation of this assembly.
export function buildMoffittPress({T,group,parts,seats},{x=-6,y=4.04,z=3.8,floorId='4'}={}){
 const chalk=0xf4f2e9,steel=0x90989a,ink=0x202329,black=0x10151c;
 const revision='press-terrace-1', start=parts.length;
 function part(id,u,h,v,w,b,d,c=chalk,kind='trim',glass=false,shape){
  parts.push(['press/'+id+'/'+(parts.length-start),x+u,y+h,z+v,w,b,d,c,kind,glass,0,0,shape]);
 }
 function drum(id,u,h,v,w,b,c,kind){
  part(id,u,h,v,w,b,w,c,kind,false,'cylinder');
 }
 function texture(w,h,paint){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  paint(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
 }
 function face(id,mat,u,h,v,w,b,turn=0,tilt=0){
  const panel=new T.Mesh(new T.PlaneGeometry(w,b),mat);
  panel.position.set(x+u,y+h,z+v);panel.rotation.set(tilt,turn,0);
  panel.userData={id:'press/'+id,revision,floorId,glass:false,lightSource:!!mat.emissiveMap,detailTier:1};
  panel.receiveShadow=true;group.add(panel);
 }
 // Two bands of variable square apertures per metal panel. One mask
 // defines both the dark metal finish and the LEDs seen through it.
 const mask=texture(512,512,p=>{
  p.fillStyle='#000';p.fillRect(0,0,512,512);p.fillStyle='#fff';
  let seed=73;
  for(let j=3;j<61;j++)for(let i=1;i<64;i++){
   seed=seed*16807%2147483647;
   const density=1-Math.abs(j-31.5)/30;
   if(seed/2147483647>.28+.55*density)continue;
   const s=1+Math.round(density*3);
   p.fillRect(8*i-s/2,8*j-s/2,s,s);
  }
  p.fillRect(0,255,512,2);p.fillRect(0,508,512,4);
 });
 const skin=new T.MeshStandardMaterial({color:0x30323a,metalness:.46,roughness:.48,
  emissive:0xffda96,emissiveMap:mask,emissiveIntensity:.94});
 const cutout=texture(512,512,p=>{
  p.drawImage(mask.image,0,0);
  p.globalCompositeOperation='difference';p.fillStyle='#fff';p.fillRect(0,0,512,512);
 });
 const shade=new T.MeshStandardMaterial({color:steel,alphaMap:cutout,side:T.DoubleSide,roughness:.65,alphaTest:.5});
 // The shared wing releases each mesh material and its diffuse texture.
 // These two secondary maps are shared between several panels.
 function releaseMask(material,map){
  function release(){
   material.removeEventListener('dispose',release);
   map.dispose();
  }
  material.addEventListener('dispose',release);
 }
 releaseMask(skin,mask);
 releaseMask(shade,cutout);
 part('floor',0,.025,-1.8,7.2,.05,3.6,steel);
 part('roof',0,3.12,-1.8,7.2,.16,3.6,ink,'solid');
 part('rear',0,1.54,-3.53,7.2,3.08,.14,ink,'solid');
 for(const side of [-1,1]){
  const span=side<0?3.6:2.44;
  face('skin/end'+side,skin,side*3.603,1.6,-3.6+span/2,span,3.2,side*Math.PI/2);
  face('skin/rear'+side,skin,side*1.8,1.6,-3.604,3.595,3.2,Math.PI);
  part('jamb',side*3.51,1.52,-.12,.18,3.04,.24,steel,'solid');
  part('hinge',side*3.34,2.84,.03,.12,.32,.34,ink);
  part('rail',side*3.48,2.97,.98,.09,.13,2.1,steel);
  face('shade/'+side,shade,side*1.8,2.93,1,3.595,2,0,Math.PI/2);
 }
 part('nose',0,2.97,2,7.06,.12,.08,steel);
 part('spine',0,2.975,1,.06,.09,2,steel);
 part('west',-3.53,1.52,-1.8,.14,3.04,3.6,chalk,'solid');
 // Fixed staff leaf in the east return. The exterior screen stops
 // at this opening, leaving a translucent pane and a clear reveal.
 part('east',3.53,1.52,-2.38,.14,3.04,2.44,ink,'solid');
 part('lintel',3.53,2.66,-.7,.14,.76,.92,ink,'solid');
 part('staff',3.53,1.14,-.7,.044,2.28,.92,0xa1c3c8,'solid',true);
 for(const v of [-1.14,-.26])part('frame',3.53,1.14,v,.12,2.28,.06,ink);
 for(const h of [.09,2.22])part('frame',3.53,h,-.7,.12,.12,.91,ink);
 part('handle',3.45,1,-.7,.05,.045,.64,steel);
 part('fascia',0,2.77,-.18,6.84,.54,.36,chalk);
 const tile=texture(1536,640,p=>{
  p.fillStyle='#929498';p.fillRect(0,0,1536,640);
  for(let i=0;i<1536;i+=64)for(let j=0;j<640;j+=18){
   p.fillStyle=['#24272e','#20242b','#292b33'][(i/64+j/18)%3];
   p.fillRect(i,j,63,17);
  }
  p.fillStyle='#101012';p.fillRect(220,119,340,107);
  p.fillStyle='#eee8d6';p.font='900 100px sans-serif';p.fillText('PRESS',230,211,320);
 });
 face('counter/tile',new T.MeshStandardMaterial({map:tile}),0,1.53,-3.454,6.92,3.04);
 part('prep',-.76,.47,-3.02,5.34,.9,.82,chalk,'solid');
 part('worktop',-.76,.95,-3.02,5.34,.06,.86,steel);
 for(let i=0;i<2;i++){
  const a=2.26+i*.74;
  part('cold',a,1.09,-2.96,.73,2.16,.94,chalk,'solid');
  part('pull',a,1.15,-2.46,.53,.035,.045,steel);
  for(let j=0;j<4;j++)part('vent',a,1.93+j*.048,-2.48,.56,.012,.02,steel);
 }
 part('espresso',-.3,1.32,-2.99,1.03,.58,.52,ink);
 part('chrome',-.3,1.5,-2.7,1.06,.2,.12,steel);
 for(const u of [-.61,-.3,.01]){
  drum('brew',u,1.35,-2.68,.1,.13,steel);
  drum('cup',u,1.07,-2.7,.115,.16,chalk);
  drum('stack',u,1.73,-2.95,.12,.24,chalk);
 }
 for(let j=0;j<4;j++){
  const a=-2.7+j*1.77;
  drum('spot',a,2.67,.048,.16,.2,chalk);
  drum('lens',a,2.562,.048,.125,.02,0xffedca,'emitter');
 }
 // One shared service light for the four adjacent downlights.
 const light=new T.PointLight(0xffe4bd,5.4,4.5,2);
 light.position.set(x-.045,y+2.55,z+.05);
 light.userData={id:'press/task',revision,floorId,glass:false,lightSource:true};
 group.add(light);
 part('counter',-.56,.5,-.4,5.78,1,.8,chalk,'solid');
 part('ledge',-.56,1.015,-.4,5.84,.055,.89,chalk);
 part('riser',.67,1.145,-.38,1.04,.22,.84,0xb4cfcb);
 for(let i=0;i<3;i++){
  const a=-1.78+i*.315;
  drum('base',a,1.139,-.27,.26,.19,steel);
  drum('juice',a,1.395,-.27,.233,.32,[0x8b442f,0xe1c662,0x723727][i]);
  drum('lid',a,1.57,-.27,.27,.045,steel);
  part('tap',a,1.24,-.11,.045,.068,.11,black);
 }
 for(let i=0;i<5;i++)drum('cups',-2.94+i*.17,1.16,-.25,.113,.235,steel);
 part('terminal',1.65,1.205,-.62,.075,.32,.07,ink);
 part('tablet',1.65,1.37,-.61,.39,.265,.05,black);
 part('tray',1.76,1.067,-.18,.73,.045,.37,ink);
 for(let i=0;i<5;i++)for(let j=0;j<2;j++)
  drum('muffin',1.5+i*.128,1.15,-.26+j*.16,.11,.12,[0xb57738,0x754531,0xdba650][(i+j)%3]);
 part('cover',1.76,1.23,-.18,.73,.012,.37,0xd0e5e8,'trim',true);
 part('cover',1.76,1.16,.005,.73,.14,.01,0xd0e5e8,'trim',true);
 part('case/base',2.89,.136,-.42,1.12,.272,.84,steel,'solid');
 part('case/lid',2.89,1.11,-.42,1.12,.06,.84,chalk);
 part('case/pane',2.89,.674,-.01,1.1,.815,.025,0xb7d3de,'solid',true);
 for(const a of [2.36,3.42])part('case/frame',a,.676,-.42,.05,.82,.84,steel);
 for(let i=0;i<2;i++){
  const h=.3+i*.39;
  part('case/shelf',2.89,h,-.42,1.04,.03,.73,chalk);
  for(let j=0;j<7;j++){
   const a=2.48+j*.135;
   drum('bottle',a,h+.14,-.22,.11,.24,[0xd88537,0x749267,0xeed475][(i+j)%3]);
   drum('cap',a,h+.27,-.22,.084,.028,chalk);
  }
 }
 for(let j=0;j<3;j++)part('rack',2.78,1.16+j*.19,-.38-j*.08,.55,.038,.31,ink);
 for(const a of [2.54,3.02])part('rack',a,1.35,-.48,.024,.41,.025,ink);
 for(let j=0;j<4;j++)drum('fruit',2.59+j*.12,1.607,-.54,.112,.105,j%2?0xbb482e:0xd8b950);
 // The queue runs uninterrupted between the tables and the outer rail.
 for(const a of [6,9.6]){
  drum('table',a,.752,-1.8,.9,.055,steel,'solid');
  drum('stand',a,.365,-1.8,.092,.73,ink);
  drum('foot',a,.03,-1.8,.49,.06,ink);
  for(const side of [-1,1]){
   const u=a+side*.86;
   part('stool/pad',u,.43,-1.8,.48,.06,.48,steel,'solid');
   part('chair/back',u+side*.22,.66,-1.8,.04,.46,.48,steel);
   for(const du of [-.18,.18])for(const v of [-2,-1.6])
    part('chair/leg',u+du,.2,v,.03,.4,.03,ink);
   seats.push({x:x+u,y,z:z-1.8,width:.48,height:.46,yaw:-side*Math.PI/2});
  }
 }
}
