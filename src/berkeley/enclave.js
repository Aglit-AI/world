// Telegraph Avenue, way 186108890. North is left when looking east.
// Bay spacing, colours and relief estimated from Alfred Twu's CC0 photographs:
// https://commons.wikimedia.org/wiki/File:West_facade_of_the_Enclave_Apartments_in_Berkeley,_CA.jpg
// https://commons.wikimedia.org/wiki/File:Closeup_of_Telegraph_Ave_facade_-_The_Enclave_Apartments,_Berkeley.jpg
// A vector tile may supersede the direct Durant outline. Match both
// surveyed endpoints in either winding, independent of the tile's ID.
export function enclaveEdge(b,frame){
  if(b.model||b.part||b.lift||b.campusArt||b.height<16||b.height>35)return;
  const [lat,lon]=frame.coords(b.x,b.z);
  if(Math.abs(lat-37.8663)>.00036||Math.abs(lon+122.25835)>.00048)return;
  const [nx,nz]=frame.position(37.8664506,-122.2585945);
  const [sx,sz]=frame.position(37.8661172,-122.2585227);
  const ring=b.rim[0];
  for(let i=0;i<ring.length;i++){
    const p=ring[i],q=ring[(i+1)%ring.length];
    const [[x,z],[u,v]]=p[1]<q[1]?[p,q]:[q,p];
    if(Math.hypot(x-nx,z-nz)<2.5&&Math.hypot(u-sx,v-sz)<2.5)return {i,x,z,u,v};
  }
}

// Batch the west finish with the existing district. The shell still owns
// the roof, collision volume and shop anchors.
export function enclaveWest(b,{wall,ground,box,quad,tri}){
  const {x,z,u,v}=b.enclave;
  const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,yaw=Math.atan2(-dz,dx);
  const at=(s,y,d)=>[x+dx*s-dz*d,y,z+dz*s+dx*d];
  const grade=s=>ground(x+dx*s,z+dz*s);
  const foot=grade(l/2),rise=wall-foot,ledge=foot+rise*.468,story=(wall-ledge)/4;
  const block=(s,y,d,w,h,t,c)=>box(...at(s,y,d),w,h,t,yaw,c);
  function sheet(s,y,d,w,h,c){
    const a=s-w/2,k=s+w/2;
    quad(at(a,y,d),at(k,y,d),at(k,y+h,d),at(a,y+h,d),c);
  }
  const ink='#27262a',sash='#544940',cream='#e5c69d',blue='#365b78';
  sheet(l/2,ledge-.82,.035,l,wall-ledge+.82,'#cfac84');
  // Continuous irregular triangles with shared vertices and an uneven crest.
  const earth=['#80553e','#925f43','#976949','#ab7854','#855941','#a16c49'];
  let seed=186108890;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  let prev;
  for(let j=0;j<=10;j++){
    const row=[];
    for(let k=0;k<=32;k++){
      const s=(k+(k&&k<32?(rand()-.5)*.65:0))*l/32;
      const y=foot-2+(ledge-foot+2)*j/10+(rand()-.5)*(j===10?1.45:.67);
      const p=at(s,y,k&&k<32?.16+rand()*.29:.04);
      row.push(p);
      if(j&&k){
        const a=prev[k-1],c=prev[k],d=row[k-1];
        const tint=earth[Math.floor(rand()*earth.length)];
        if(rand()<.5){tri(a,c,p,tint);tri(a,p,d,tint)}
        else{tri(a,c,d,tint);tri(c,p,d,tint)}
      }
    }
    prev=row;
  }
  // Mullions and glass share the triangle batch. Reserve solid geometry
  // for the projecting sills, bay and towers.
  function pane(s,y,d,w,h,n){
    sheet(s,y,d,w,h,ink);
    const step=(w-.12)/n;
    for(let k=0;k<n;k++){
      const a=s+(k-(n-1)/2)*step;
      sheet(a,y+.08,d+.018,step-.075,h-.16,k%2?'#41515a':'#35414a');
      sheet(a,y+h*.67,d+.036,step-.06,.075,sash);
    }
    block(s,y-.045,d,w+.18,.11,.22,sash);
  }
  function arch(s,y,d,w,h,r,frame){
    const spring=y+h-r;
    sheet(s,y,d,w,h-r,ink);
    const point=(j,t)=>at(s+(w/2+t)*Math.cos(j*Math.PI/12),spring+(r+t)*Math.sin(j*Math.PI/12),d);
    for(let j=0;j<12;j++){
      tri(at(s,spring,d),point(j,0),point(j+1,0),ink);
      quad(point(j,0),point(j,.115),point(j+1,.115),point(j+1,0),frame);
    }
    for(const dir of [-1,1])sheet(s+dir*(w/2+.055),y,d,.11,h-r,frame);
    sheet(s,spring-.095,d+.025,w,.095,frame);
    sheet(s,spring,d+.03,.068,r,frame);
    return spring;
  }
  for(const f of [.105,.294,.483]){
    const s=l*f,y=grade(s),w=l*.157,h=Math.min(5.1,(ledge-y)*.51);
    const spring=arch(s,y-.12,.47,w,h,1.18,'#bd8a60');
    for(const dir of [-1,1]){
      const a=s+dir*w*.31;
      sheet(a,y+.54,.49,w*.325,spring-y-.76,'#34434a');
      sheet(a,y+(spring-y)*.66,.52,w*.33,.09,sash);
      sheet(a,y+.03,.51,w*.33,.48,blue);
      for(let k=0;k<8;k++)sheet(a+(k-3.5)*w*.04,y+.34,.535,w*.032,.12,k%2?'#83afb0':'#4280a4');
      sheet(s+dir*.15,y+.94,.53,.05,.43,cream);
    }
    sheet(s,y+.02,.505,.075,spring-y-.12,sash);
  }
  const entry=.618*l,entryY=grade(entry);
  block(entry,entryY+1.64,.36,2.6,3.48,.26,ink);
  pane(entry,entryY+.08,.51,2.16,2.91,2);
  b.doors.push({x:x+dx*entry,z:z+dz*entry,normal:yaw,length:2.16,primary:true});
  for(const f of [.711,.758,.805]){
    const s=f*l,y=grade(s);
    arch(s,y+.59,.47,1.34,3.35,.72,'#bd8a60');
    sheet(s,y+.65,.49,1.08,2.33,'#3b5057');
    sheet(s,y+.04,.49,1.56,.53,blue);
  }
  for(const [f,t,n] of [[.047,.55,1],[.167,.58,2],[.263,.57,1],[.384,.55,1],
    [.514,.57,2],[.65,.57,1],[.76,.57,2],[.068,.79,2],[.218,.77,1],
    [.334,.8,2],[.46,.78,1],[.596,.81,1],[.705,.78,1],[.812,.8,1]]){
    pane(l*f,foot+t*(ledge-foot),.47,n*.86,(ledge-foot)*.163,n);
  }
  const bay=l*.908;
  block(bay,foot+.69*(ledge-foot),.49,l*.133,(ledge-foot)*.57,.82,'#817e78');
  for(const t of [.46,.72])pane(bay,foot+t*(ledge-foot),.915,l*.115,(ledge-foot)*.195,4);
  block(bay,ledge-.13,.57,l*.142,.21,.93,'#575556');

  // Recessed stucco spans between four individually capped towers.
  const towers=[.077,.358,.633,.918],width=l*.135;
  for(const [k,f] of towers.entries()){
    const s=f*l,cap=wall+(k%2?.54:.88);
    block(s,(cap+ledge)/2,.29,width,cap-ledge+.36,.61,cream);
    block(s,cap-.26,.35,width+.26,.19,.81,'#96745c');
    block(s,cap,.36,width+.58,.32,1.04,'#efd3ac');
    for(let j=0;j<4;j++){
      const y=ledge+story*(j+.21);
      for(const dir of [-1,1]){
        const a=s+dir*width*.17;
        if(j===3)arch(a,y,.62,.92,story*.82,.49,'#ab8868');
        else pane(a,y,.62,.94,story*.61,1);
      }
      if(k)pane((s+towers[k-1]*l)/2,y,.072,l*.094,story*.63,3);
    }
  }
}
