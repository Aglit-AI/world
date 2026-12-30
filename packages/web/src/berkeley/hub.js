// Hub, Iowa State University. Registration © OpenStreetMap contributors,
// way 183785559 (ODbL). Hand sections from USGS IA_STATEWIDE_2008 009849.
// Coordinates east and south in metres. Colours, trim and blind returns
// at the ends are artistic. The central south pitches are survey supported.
export function hub(data,frame,key){
  const [a,b]=frame.position(42.027233,-93.648072),ox=a-50,oz=b-24;
  const candidates=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.part||h.lift||h.campusArt||h.rim?.length!==1||h.size<430||h.size>840)continue;
    if(Math.hypot(h.x-ox-16,h.z-oz-21)>6)continue;
    const ring=h.rim[0],zs=ring.map(p=>p[1]-oz);
    if(Math.abs(Math.min(...zs)-1)<3&&Math.abs(Math.max(...zs)-40)<4)candidates.push(h);
  }
  if(candidates.length!==1)return;
  const h=candidates[0];
  Object.assign(h,{name:'Hub',shape:'flat',height:3.05,levels:1,pitched:false,
    tiered:true,unknown:false,colour:'#ad593e',tile:'#5c514b',
    campusArt:{wall,roof,skyline,ox,oz,entryId:'isu-hub-west',approach:13,pitch:-.09}});
  const part=data.cells.get(key(ox+2,oz+12))||[...data.cells.values()].find(c=>c.houses.includes(h));
  part.sites.push({kind:'monument',x:ox+2,z:oz+11.4,draw:patio});
  if(!data.names.some(([n,x,z])=>n==='Hub'&&Math.hypot(x-h.x,z-h.z)<25))
    data.names.push(['Hub',h.x,h.z,false,'building',undefined,h.rim]);
}

// Visual pass only. See ART-REVIEW.md, ISU Facilities Hub 57 and ISU
// Special Collections' west view. Bay spacing and paving extents estimated.
// Keep these additions out of the independent roof profile.
const stone='#e0ceb0',framePaint='#413b36',brick='#9e4e39';
function wall(b,{x,z,u,v,l,base,wall,box,tri,quad}){
  if(l<.25)return;
  const yaw=Math.atan2(z-v,u-x),cx=(x+u)/2,cz=(z+v)/2;
  const band=(y,h,d,c)=>box(cx,y,cz,l+.02,h,d,yaw,c);
  const west=cx-b.campusArt.ox,along=cz-b.campusArt.oz;
  const door=Math.abs(west-7.8)<.7&&Math.abs(along-11.4)<1&&l>3;
  if(!door){
    band(base+.07,.14,.09,'#795447');
    band(wall-.16,.18,.22,'#514039');
    band(wall-.04,.09,.34,stone);
  }
  if(Math.abs(x-u)>.45)return;
  // Local depth points west. Wall heights follow the renderer's eave.
  const at=(a,h,d)=>[cx-d,wall-3.05+h,cz+a];
  const piece=(a,h,d,w,H,D,c)=>box(...at(a,h,d),D,H,w,0,c);
  if(!door){
    if(Math.abs(west-9.6)>.55||l<6)return;
    const count=l>12?4:2,pitch=(l-1.05)/count,w=Math.min(3.2,pitch-.48);
    for(let i=0;i<count;i++){
      const a=(i-(count-1)/2)*pitch;
      piece(a,1.62,.035,w,1.94,.09,framePaint);
      piece(a,1.59,.09,w-.16,1.72,.04,'#405559');
      piece(a,2.28,.12,w-.16,.34,.04,'#788c8b');
      for(const side of [-1,1])piece(a+side*w/6,1.61,.14,.065,1.82,.055,framePaint);
      piece(a,2.09,.15,w,.065,.065,framePaint);
      piece(a,.65,.12,w+.18,.12,.30,stone);
    }
    return;
  }
  b.doors.push({x:cx,z:cz,normal:-Math.PI/2,length:2.32,primary:true});
  // Projecting west vestibule. Dark fanlight and radial brick voussoirs.
  for(const sign of [-1,1]){
    piece(sign*1.42,1.07,.16,.52,2.14,.4,brick);
    piece(sign*1.42,2.10,.19,.61,.115,.46,stone);
    piece(sign*.58,1.05,.055,1.16,2.10,.11,framePaint);
    piece(sign*.58,1.13,.12,1.01,1.79,.04,'#283f44');
    piece(sign*.58,.96,.15,1.04,.075,.07,framePaint);
    piece(sign*.13,1.04,.21,.04,.37,.06,'#d5bc90');
  }
  const arc=(i,r,d)=>at(1.16*r*Math.cos(i*Math.PI/14),2.14+.87*r*Math.sin(i*Math.PI/14),d);
  for(let i=0;i<14;i++){
    tri(at(0,2.14,.12),arc(i,1,.12),arc(i+1,1,.12),'#304347');
    quad(arc(i,1,.36),arc(i,1.34,.36),arc(i+1,1.34,.36),arc(i+1,1,.36),i%2?brick:'#b46144');
    quad(arc(i,1,.12),arc(i,1,.36),arc(i+1,1,.36),arc(i+1,1,.12),'#643e33');
  }
  tri(at(-2,2.92,.19),at(2,2.92,.19),at(0,4.26,.19),brick);
  for(const sign of [-1,1]){
    const a=sign*2.17;
    const edge=[at(0,4.34,.49),at(a,2.95,.49),at(a,2.95,-3.1),at(0,4.34,-3.1)];
    quad(...(sign<0?edge.reverse():edge),'#564f4a');
    const trim=[at(0,4.34,.5),at(a,2.95,.5),at(a,2.77,.5),at(0,4.16,.5)];
    quad(...(sign>0?trim.reverse():trim),stone);
  }
}

// Low capped walls flank a clear approach. No tenant or seasonal props.
function patio({x,z},ground,{box,quad}){
  const p=(u,v)=>[x+u,ground(x+u,z+v)+.055,z+v];
  for(const [a,b,tint] of [[-7,-1.7,'#af7760'],[-1.7,1.7,'#d4c5aa'],[1.7,14,'#ad735d']]){
    const n=Math.ceil((b-a)/2);
    for(let i=0;i<n;i++){
      const t=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n;
      for(let u=-6;u<6;u+=2)quad(p(u,t),p(u,v),p(u+2,v),p(u+2,t),tint);
    }
  }
  for(const [u,v,w,d] of [[-4,-4.1,.52,3.6],[-2.65,-5.64,2.2,.52],
      [-4,4.1,.52,3.6],[-2.65,5.64,2.2,.52],[-4,11,.52,3.2]]){
    const y=ground(x+u,z+v);
    box(x+u,y+.25,z+v,w,.62,d,0,brick);
    box(x+u,y+.61,z+v,w+.11,.10,d+.11,0,stone);
  }
}

// Survey stations [south,west,ridge,east,rise above eave]. The narrowing
// north hip meets a broader south ridge via a short offset saddle.
const ridge=(11.3*.45+27.8*.48)/.93;
const south=z=>[z,11.3,ridge,27.8,(ridge-11.3)*.45];
const sections=[
  [.8,9.35,16.65,23,0],[4,9.35,16.65,23,1.14],
  [8.5,9.35,16.65,23,2.26],[14.7,9.35,16.65,23,2.26],
  [17,10.3,16.8,27.8,1.99],[20,11.3,17.4,27.8,2.43],
  south(22),south(29.7),[32.5,10.85,20.2,28.5,4.43],
  [34,10.85,20.2,28.5,3.52],[37.1,11,19.6,26,1.75],[39.8,17,19.4,21.9,0]
];
function skyline(b,cap,triangle){
  roof(b,cap,{tri:triangle,box:()=>{}});
}
function roof(b,cap,{tri,box}){
  const {ox,oz}=b.campusArt,faces=[];
  const at=([z,left,mid,right,rise])=>[[left,z,0],[mid,z,rise],[right,z,0]];
  const world=([x,z,h])=>[ox+x,cap+h,oz+z];
  function face(a,b,c,tint){
    tri(world(a),world(b),world(c),tint,true);
    faces.push([a,b,c]);
  }
  for(let i=1;i<sections.length;i++){
    const p=at(sections[i-1]),q=at(sections[i]);
    for(let j=0;j<2;j++){
      const tone=j?'#706055':'#5c514b';
      face(p[j],q[j],p[j+1],tone);
      face(q[j],q[j+1],p[j+1],tone);
    }
    if(p[1][2]===q[1][2]&&p[1][0]===q[1][0])
      box(ox+p[1][0],cap+p[1][2]+.06,oz+(q[1][1]+p[1][1])/2,.17,.12,q[1][1]-p[1][1],0,'#443833');
  }
  // Use the same triangles for landing. Outside the folded planes the
  // existing district shell and its mapped footprint handle the low wings.
  function height(x,z){
    for(const [[a,b,h],[c,d,k],[e,f,m]] of faces){
      const det=(c-a)*(f-b)-(e-a)*(d-b);
      const u=((x-ox-a)*(f-b)-(z-oz-b)*(e-a))/det;
      const v=((z-oz-b)*(c-a)-(x-ox-a)*(d-b))/det;
      if(u>=0&&v>=0&&u+v<=1)return cap+h+(k-h)*u+(m-h)*v;
    }
    return -Infinity;
  }
  return {x:ox+19,z:oz+20.3,w:9.7,d:19.5,yaw:0,top:cap+4.56,height};
}
