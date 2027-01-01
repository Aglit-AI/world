// HR1 • slot 22. Metres from east sill, +X toward annex north, -Z inward.
// Estimated level 3 datum. Install only with corresponding shell and ceiling.
export function bancroftReadingDetail(parts) {
  // https://guides.lib.berkeley.edu/subject-guide/163-Finding-Historical-Primary-Sources
  // One level up from the east entrance. Rise and stair alignment estimated.
  const floor = 5.4;
  const put=(id,x,y,z,w,h,d,color,kind='solid')=>
    parts.push(['heller/'+id,x,y,z,w,h,d,color,kind,false]);
  const plaster=0xeee5d7,wood=0x845634;
  // Treads, landing and floor are built from the same coordinates in wingPlans.
  put('ceiling',19.2,10.08,-15.25,12.4,.16,17.5,plaster);
  put('stair-ceiling',18.3,10.08,-5.35,14.2,.16,2.3,plaster);
  put('west',19.2,7.7,-24.08,12.72,4.6,.16,plaster);
  put('south',12.92,7.7,-15.25,.16,4.6,17.5,plaster);
  // Four aligned bays, continuous sill collision and divided clear lights.
  put('sill-wall',25.48,5.9,-14.1,.16,1,19.8,plaster);
  put('lintel',25.48,9.6,-14.1,.16,.8,19.8,plaster);
  let edgeZ=-24;
  for(const z of [-21,-17,-13,-9]){
    const end=z-.86;
    put('pier/'+z,25.48,7.8,(edgeZ+end)/2,.16,2.8,end-edgeZ,plaster);
    parts.push(['heller/light/'+z,25.48,7.8,z,.04,2.8,1.72,0xb5dbed,'solid',true]);
    put('mullion/'+z,25.44,7.8,z,.08,2.8,.05,0x45433f,'trim');
    for(const y of [7.33,8.27])put('bar/'+z+'/'+y,25.44,y,z,.08,.045,1.72,0x45433f,'trim');
    put('ledge/'+z,25.31,6.4,z,.35,.07,1.9,plaster,'trim');
    edgeZ=z+.86;
  }
  put('end-pier',25.48,7.8,(edgeZ-4.2)/2,.16,2.8,-4.2-edgeZ,plaster);
  // Open reference bay off the landing. Two clear spans to the reading tables.
  put('reference-desk',17,5.84,-9.8,2.6,.88,.85,wood);
  put('reference-top',17,6.31,-9.8,2.75,.06,.96,0x543623);
  put('reference-screen',15.25,7.7,-13.5,4.5,4.6,.14,plaster);
  put('reference-return',19.6,7.7,-12.25,.14,4.6,2.5,plaster);
  put('stair-east',18.3,5,-4.12,14.2,10,.16,plaster);
  put('stair-west',16.15,5,-6.58,9.9,10,.16,plaster);
  put('stair-head',11.28,7.05,-5.35,.16,5.9,2.3,plaster);
  for(let i=0;i<33;i++){
    const x=11.2+(i+.5)*.3,y=(i+1)*floor/33;
    put('riser/'+i,x-.14,y-.09,-5.35,.02,.18,2.3,wood,'trim');
    for(const s of [-1,1])put('rail/'+s+'/'+i,x,y+.93,-5.35+s*1.08,.31,.18,.075,wood,'trim');
  }
  for(const z of [-10,-15,-20]){
    put('lamp/'+z,16.5,9.94,z,3,.09,.36,0xffefd1,'emitter');
    put('shelf/'+z,13.35,6.55,z,.54,2.3,4.4,wood);
    for(let n=0;n<6;n++)put('trim/'+z+'/'+n,13.64,5.6+.39*n,z,.12,.045,4.4,0xc49458,'trim');
  }
  const oak = 0x966039, edge = 0x764328, ink = 0x24262a, bronze = 0x61442a;
  for (const [bay, z] of [['east', -11], ['west', -19]]) {
    // Relative heights always refer to the finished reading floor.
    const put = (id,x,y,d,w,h,l,color,kind='trim',round=false,angle=0) =>
      parts.push(['heller/'+bay+'/'+id,x,floor+y,z+d,w,h,l,color,kind,false,
        0,0,round?'cylinder':'',angle]);
    // Long members use the host's metre-scaled finish texture.
    put('slab',22,.715,0,1.44,.06,5.6,edge,'solid');
    put('writing',22,.749,0,1.26,.008,5.42,0x443a32);
    for (const s of [-1,1]) {
      put('rail'+s,22+s*.675,.749,0,.09,.008,5.6,oak);
      put('cap'+s,22,.749,s*2.755,1.26,.008,.09,oak);
      put('apron'+s,22+s*.625,.645,0,.045,.08,5.36,oak);
      for (const d of [-2.63,0,2.63])
        put('leg'+s+'/'+d,22+s*.625,.3025,d,.09,.605,.09,oak);
    }
    // The host registers *seat at y=0. Keep these upper chairs visual with
    // separate obstacle envelopes until floor-aware seating is available.
    for (let i=0;i<4;i++) {
      const x=23.01+[0,.06,-.03,.02][i], d=(i-1.5)*1.36;
      const chair = (id,u,y,v,w,h,l,color=ink,round=false,a=0) =>
        put('chair'+i+'/'+id,x+u,y,d+v,w,h,l,color,'trim',round,a);
      put('chair'+i+'/bounds',x,.48,d,.64,.96,.64,0,'limit');
      chair('pad',0,.435,0,.48,.09,.51);
      chair('post',0,.25,0,.07,.28,.07,0x464341,true);
      chair('hub',0,.095,0,.13,.07,.13,ink,true);
      for (let j=0;j<5;j++) {
        const a=j*2*Math.PI/5, u=Math.cos(a), v=-Math.sin(a);
        chair('spoke'+j,.14*u,.094,.14*v,.28,.032,.042,ink,false,a);
        chair('caster'+j,.268*u,.039,.268*v,.07,.078,.07,ink,true);
      }
      for (const s of [-1,1])
        chair('upright'+s,.216,.702,s*.221,.04,.444,.034);
      for (let j=0;j<8;j++)
        chair('slat'+j,.216,.512+j*.055,0,.032,.038,.408,0x303237);
    }
    // Opaque rim, stepped opal bowl and finial. Only the luminous face emits.
    for (const s of [-1,1]) {
      const lamp = (id,y,r,h,color,kind) =>
        put('pendant'+s+'/'+id,21.3,y,s*1.75,r,h,r,color,kind,true);
      lamp('rose',4.57,.19,.06,bronze);
      lamp('rod',4.18,.025,.72,bronze);
      lamp('lip',3.79,.76,.06,bronze);
      lamp('bowl',3.714,.68,.092,0xffefd1,'emitter');
      lamp('base',3.638,.52,.06,0xe7d9bd);
      lamp('button',3.583,.095,.05,bronze);
    }
  }
}
