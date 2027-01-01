// Matsumoto Castle. OSM contributors, way 300077872. Local metres east/south.
// Upper tiers inferred from the castle's winter gallery, not a measured survey.
import {preserved} from '../handmade.js';

export function apply(data,frame,key,i,j){
  if(i!==14471||j!==6420)return;
  const [X,Z]=frame.position(36.2386,137.9689);
  // Kōrai Gate, OSM way 300077894. Follow pedestrian passage 686828772.
  for(const cell of data.cells.values())for(const g of cell.houses){
    const toilets=Math.hypot(g.x-X-72.57,g.z-Z-121.38)<.5&&Math.abs(g.size-18.67)<.6;
    const annex=Math.hypot(g.x-X-70.29,g.z-Z-128)<.25&&Math.abs(g.size-8.35)<.25;
    if((toilets||annex)&&
       g.rim.length===1&&g.rim[0].length===4&&!preserved(g)&&g.detailTier!==2&&
       g.coverageTier!==2&&!g.authored&&!g.claimed&&!g.model&&!g.profile&&!g.campusArt&&
       !g.part&&!g.lift&&!g.edited&&!g.reviewedShell&&!g.plan&&!g.owner&&!g.reserved&&
       !g.measured&&!g.heritage&&!g.styleInfo&&g.pitched&&!g.shape&&!g.roofHeight&&
       !g.pitchedRoof&&!g.roof&&!g.fittings){
      // OSM 300077881 has no use or entrance tags. Infer tiles from the gate.
      if(annex){
        g.campusArt={id:'w300077881',detailTier:3,streetEdges:new Set(),
          drawElevation:boothFront,
          roof(b,cap,kit){
            const {height}=tiledGable(b,cap,kit,1.713,1.54,2.06);
            return {clipped:true,height};
          }};
        continue;
      }
      // Castle Park toilets, OSM way 300077896.
      g.campusArt={id:'w300077896',detailTier:3,streetEdges:new Set(),
        drawElevation:boothFront,
        splitContact:(i,wall)=>boothEntry(g,i)?.split(wall)??false,
        roof(b,cap,kit){
          const roof=tiledGable(b,cap,kit,.103,1.94,4.15);
          return boothEntry(b,2)?roof:{clipped:true,height:roof.height};
        }};
      continue;
    }
    // Booth beside pedestrian way 624348266. Keep existing access and explicit roof geometry.
    if(Math.hypot(g.x-X-89.67,g.z-Z-48.41)<.55&&Math.abs(g.size-33.41)<1&&
       g.rim.length===1&&g.rim[0].length===4&&!preserved(g)&&g.detailTier!==2&&
       g.coverageTier!==2&&!g.authored&&!g.claimed&&!g.model&&!g.profile&&!g.campusArt&&
       !g.part&&!g.lift&&!g.edited&&!g.reviewedShell&&!g.plan&&!g.owner&&!g.reserved&&
       !g.mappedEntry&&!g.doors?.length&&!g.measured&&!g.heritage&&!g.styleInfo){
      g.campusArt={id:'w300077890',detailTier:3,streetEdges:new Set(),drawElevation:boothFront,
        splitContact:(i,wall)=>boothEntry(g,i)?.split(wall)??false};
      // Inferred tiled gable parallel to the south wall, clear of the gate.
      if(g.pitched&&!g.shape&&!g.roofHeight&&!g.pitchedRoof&&!g.roof&&!g.fittings)
        g.campusArt.roof=(b,cap,kit)=>tiledGable(b,cap,kit,.022,3.58);
      continue;
    }
    if(Math.hypot(g.x-X-91,g.z-Z-59.37)>.65||Math.abs(g.size-18.33)>1||
       g.rim.length!==1||g.rim[0].length!==4||preserved(g)||g.detailTier===2||
       g.coverageTier===2||g.authored||g.claimed||g.model||g.profile||g.campusArt||
       g.part||g.lift||g.edited||g.reviewedShell||g.plan||g.owner||g.reserved||g.mappedEntry)continue;
    g.campusArt={id:'w300077894',detailTier:3,streetEdges:new Set(),...gatePassage(g)};
  }
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(Math.hypot(h.x-X-2.82,h.z-Z+2.76)>1.6||Math.abs(h.size-583)>16||
       h.rim.length!==1||preserved(h)||h.detailTier===2||h.coverageTier===2||
       h.authored||h.claimed||h.model||h.profile||h.campusArt||h.part||h.lift||
       h.mappedEntry||h.edited||h.reviewedShell||h.plan||h.owner||h.reserved)continue;
    // Retain the mapped ground shell, its contacts and any existing door spans.
    h.height=4.2;
    h.colour='#746e63';
    const porch=entryRecess(h,X,Z);
    h.campusArt={id:'w300077872',detailTier:3,streetEdges:new Set(),
      splitContact:porch?.contact,
      drawElevation(b,kit){
        return porch?.draw(b,kit)||stonework(b,kit,X,Z);
      },
      roof(b,cap,kit){
        const profile=keep(X,Z,cap,kit);
        if(porch)approach(X,Z,cap-h.height,kit);
        return profile;
      }};
    return;
  }
}

// Irregular granite courses beneath the timber frame. Keep the district's
// subsurface skirt and leave all doorway spans to its original wall builder.
const granite=['#8c8171','#a19886','#786f65','#918b80','#b2a38e','#857e76'];
function stonework(b,{i,x,z,u,v,l,base,top,quad},X,Z){
  if(i===b.entryEdge||b.outlets?.some(o=>o.front?.i===i)||b.physicsDoors?.length||
     b.mappedEntry||l<.65||!(top>base))return false;
  if(b.doors?.some(door=>{
    const t=((door.x-x)*(u-x)+(door.z-z)*(v-z))/(l*l);
    return !Number.isFinite(t)||Math.hypot(x+t*(u-x)-door.x,z+t*(v-z)-door.z)<.35&&t>=0&&t<=1;
  }))return false;
  const ring=b.rim[0];
  const sense=Math.sign(ring.reduce((sum,[a,c],j)=>{
    const [d,e]=ring[(j+1)%ring.length];
    return sum+a*e-c*d;
  },0));
  if(!sense)return false;
  const dx=(u-x)/l,dz=(v-z)/l;
  const at=(t,y,p)=>[x+t*dx+sense*dz*p,y,z+t*dz-sense*dx*p];
  const face=(a,c,d,e,tint)=>sense>0?quad(a,c,d,e,tint):quad(c,a,e,d,tint);
  face(at(0,top,0),at(l,top,0),at(l,base-9,0),at(0,base-9,0),'#504b45');
  const rows=7,step=(top-base)/rows;
  for(let r=0;r<rows;r++){
    const n=Math.max(1,Math.round(l/(1.36-.075*r))+(r%2));
    const joint=(k,y)=>k===0?0:k===n?l:(k+.16*Math.sin(k*81+r*43+y*13+i))/n*l;
    for(let k=0;k<n;k++){
      const lo=base+step*r+.012,hi=lo+step-.026;
      const tone=(i*17+r*31+k*13+Math.floor(3*Math.sin(k+r)))%granite.length;
      const relief=.025+.075*(1-r/rows);
      const a=at(joint(k,1)+.013,hi,relief),c=at(joint(k+1,1)-.013,hi,relief);
      const d=at(joint(k+1,0)-.013,lo,relief+.012),e=at(joint(k,0)+.013,lo,relief+.012);
      face(a,c,d,e,granite[tone]);
    }
  }
  // White lower wall below the moon-viewing gallery. Stop at the turret
  // junction on the long south edge, following the mapped wall tangent.
  const start=Math.max(x,u)-X;
  if(start>18&&start<19&&Math.min(z,v)-Z>4.5&&Math.max(z,v)-Z<12.1){
    const end=dx<-.9?Math.min(l,(x-X-12.85)/-dx):l;
    const strip=(a,b,lo,hi,p,c)=>face(at(a,hi,p),at(b,hi,p),at(b,lo,p),at(a,lo,p),c);
    const sill=base+(top-base)*3/7;
    strip(0,end,sill,top,.085,'#eee9dc');
    strip(0,end,sill-.08,sill+.14,.115,'#393537');
    strip(0,end,top-.24,top,.12,'#442f28');
    for(const t of [0,end-.15])strip(t,t+.15,sill+.14,top-.24,.1,'#534137');
  }
  return true;
}

// Match the surveyed connector only. Move the same boundary inward at
// the sheltered landing, keeping the remainder of the keep enclosed.
function entryRecess(h,X,Z){
  const ring=h.rim[0],z=Z-13.8;
  const i=ring.findIndex(([x,a],k)=>{
    const [u,b]=ring[(k+1)%ring.length];
    return Math.abs(x-X+1)<.25&&Math.abs(u-X+1)<.25&&a<z-2&&b>z+2;
  });
  if(i<0||h.outlets?.length||h.doors?.length||h.physicsDoors?.length)return;
  const [x,a]=ring[i],[u,b]=ring[(i+1)%ring.length];
  const edge=t=>x+(u-x)*(t-a)/(b-a);
  const left=z-1.13,right=z+1.13,back=X-2.8;
  const path=[[x,a],[edge(left),left],[back,left],[back,right],[edge(right),right],[u,b]];
  function occupied(building){
    return building.physicsDoors?.length||building.outlets?.some(o=>o.front?.i===i)||
      building.mappedEntry||building.doors?.some(d=>!Number.isFinite(d.x+d.z)||
        Math.abs(d.x-edge(d.z))<.35&&d.z>=a&&d.z<=b);
  }
  function contact(n,wall){
    if(n!==i||occupied(h))return false;
    for(let j=1;j<path.length;j++)wall(...path[j-1],...path[j]);
    return true;
  }
  function draw(building,kit){
    if(kit.i!==i||occupied(building))return false;
    const {base,top,quad,box}=kit;
    const lintel=base+2.65;
    for(let j=1;j<path.length;j++){
      const [x,z]=path[j-1],[u,v]=path[j];
      if(j===1||j===5){
        stonework({...building,entryEdge:-1},{...kit,x,z,u,v,l:Math.hypot(u-x,v-z)});
      }else quad([x,lintel,z],[u,lintel,v],[u,base-9,v],[x,base-9,z],j===3?'#39291f':'#5e4837');
    }
    const l=edge(left),r=edge(right);
    quad([l,top,left],[r,top,right],[r,lintel,right],[l,lintel,left],'#514135');
    quad([l,lintel,left],[r,lintel,right],[back,lintel,right],[back,lintel,left],'#332720');
    // Align the inside faces, not the post centers, with the contact returns.
    const postWidth=.16;
    for(const t of [left-postWidth/2,right+postWidth/2])
      box(edge(t)+.04,base+1.3,t,.19,2.8,postWidth,0,'#513829');
    box((l+r)/2,lintel,z,.29,.21,2.65,0,'#30231f');
    // Seat the rear battens between continuous rails within their original depth.
    const railHeight=.09,span=lintel-base-2*railHeight;
    for(const y of [base+railHeight/2,lintel-railHeight/2])
      box(back+.03,y,z,.06,railHeight,right-left,0,'#62432e');
    for(let k=-4;k<=4;k++)box(back+.03,base+railHeight+span/2,z+k*.24,.06,span,.04,0,'#765642');
    return true;
  }
  return {contact,draw};
}

// The east pedestrian way (OSM 686828794) reaches the narrow passage
// between the keeps. Suspend the timber shelter above its centreline.
function approach(X,Z,floor,{box,quad,tri}){
  const z=Z-13.8,wall=X-1.04,end=X+3.6,half=1.65;
  const timber='#543829',edge='#342a27',plaster='#dbcfb2';
  const point=(x,t,h=0)=>[x,floor+3.94-.48*Math.abs(t)+h,z+t];
  const beam=(a,b,t,y,w,h,c)=>box((a+b)/2,floor+y,z+t,b-a,h,w,0,c);
  for(const s of [-1,1]){
    const t=s*half;
    const panel=(a,b,c,d,color)=>s>0?quad(a,b,c,d,color):quad(d,c,b,a,color);
    panel(point(wall,t),point(end,t),point(end,0),point(wall,0),'#775844');
    panel(point(wall,0,-.12),point(end,0,-.12),point(end,t,-.12),point(wall,t,-.12),edge);
    for(let i=1;i<7;i++){
      const p=t*i/7;
      beam(wall,end,p,3.94-.48*Math.abs(p),.055,.065,'#99785a');
    }
    beam(wall,end,t,3.075,.14,.19,edge);
    beam(wall,end-.16,s*1.25,3.02,.18,.23,timber);
    const bar=[point(end,t,.07),point(end,0,.07),point(end,0,-.16),point(end,t,-.16)];
    if(s>0)bar.reverse();
    quad(...bar,timber);
    // Short corbels flank the route without planting columns in the path.
    for(let j=0;j<3;j++)beam(wall,wall+.48+j*.32,s*1.25,2.53+j*.15,.24,.15,timber);
  }
  const front=end-.22;
  // Seat both plaster faces on the tie beam and follow the underside pitch
  // all the way to the eaves. The landing sees the inward face.
  for(const sign of [-1,1]){
    const x=front+(sign-1)*.02;
    for(const s of [-1,1]){
      const t=s*half;
      const face=[[x,floor+3,z],[x,floor+3,z+t],point(x,t,-.12),point(x,0,-.12)];
      if(s===sign)face.reverse();
      quad(...face,plaster);
    }
  }
  for(const t of [-.72,.72]){
    const height=.82-.48*(Math.abs(t)+.05)-.095;
    box(front-.02,floor+3.095+height/2,z+t,.14,height,.1,0,timber);
  }
  box(front,floor+3,z,.19,.19,3.18,0,edge);
  box(front+.04,floor+3.41,z,.16,.8,.17,0,timber);
  beam(wall,end+.14,0,3.98,.2,.17,edge);
}

// Inferred west booth opening and north park entrance facing path 300077916.
function boothEntry(b,i){
  const park=b.campusArt?.id==='w300077896';
  if(i!==(park?2:1)||b.height<3.4||b.mappedEntry||b.measured||b.outlets?.length||
     b.physicsDoors?.length||b.doors?.length||!b.campusArt?.roof)return;
  const [x,z]=b.rim[0][i],[u,v]=b.rim[0][i+1],l=Math.hypot(u-x,v-z);
  if(park?(u-x<6||l>7.5):(z-v<6||l>6.6))return;
  const left=l/2-.8,right=l/2+.8;
  const point=t=>[x+(u-x)*t/l,z+(v-z)*t/l];
  return {left,right,split(wall){
    wall(x,z,...point(left));
    wall(...point(right),u,v);
    return true;
  }};
}

function boothFront(b,{i,x,z,u,v,l,base,top,quad,glassSheet}){
  const park=b.campusArt?.id==='w300077896';
  const annex=b.campusArt?.id==='w300077881';
  if(((park||annex)?l<2:Math.max(Math.abs(x-u),Math.abs(v-z))<=5)||top-base<3.4||b.mappedEntry||b.outlets?.length||
     b.physicsDoors?.length||b.doors?.length)return false;
  const dx=(u-x)/l,dz=(v-z)/l;
  const at=(t,y,p)=>[x+t*dx+p*dz,y,z+t*dz-p*dx];
  const paint=(a,c,lo,hi,p,color)=>quad(at(a,hi,p),at(c,hi,p),at(c,lo,p),at(a,lo,p),color);
  const wood='#412e25',sill=base+1.04,head=base+2.38;
  // No surveyed opening on the small annex. Leave contacts to the district.
  const entry=annex?null:boothEntry(b,i);
  const panel=(a,c,lo,hi,p,color)=>{
    if(!entry||lo>=head||c<=entry.left||a>=entry.right)return paint(a,c,lo,hi,p,color);
    if(a<entry.left)paint(a,entry.left,lo,hi,p,color);
    if(c>entry.right)paint(entry.right,c,lo,hi,p,color);
    if(hi>head)paint(Math.max(a,entry.left),Math.min(c,entry.right),head,hi,p,color);
  };
  if(entry){
    const {left,right}=entry;
    // Return the timber into the opening, keeping the full contact gap clear.
    const frameMember=(a,c,lo,hi,p)=>{
      const back=-.065,shade='#30211b';
      paint(a,c,lo,hi,p,wood);
      paint(c,a,lo,hi,back,wood);
      quad(at(a,hi,back),at(a,hi,p),at(a,lo,p),at(a,lo,back),shade);
      quad(at(c,hi,p),at(c,hi,back),at(c,lo,back),at(c,lo,p),shade);
    };
    for(const t of [left-.14,right])frameMember(t,t+.14,base-.3,head,.075);
    const a=left-.22,c=right+.22,h=head+.16;
    frameMember(a,c,head,h,.08);
    quad(at(a,h,-.065),at(c,h,-.065),at(c,h,.08),at(a,h,.08),'#624635');
    quad(at(a,head,.08),at(c,head,.08),at(c,head,-.065),at(a,head,-.065),'#30211b');
  }
  panel(0,l,base-8,base+.24,0,'#77716a');
  const service=!park&&(x-u>5||v-z>5);
  if(service){
    // Leave the glazing band open through the plaster, including the fanlights.
    panel(0,l,base+.24,sill+.07,0,'#ede5d2');
    panel(0,l,head-.07,top,0,'#ede5d2');
    for(const t of [0,l-.55])panel(t,t+.55,sill+.07,head-.07,0,'#ede5d2');
  }else{
    panel(0,l,base+.24,head+.29,0,'#ede5d2');
    panel(0,l,head+.7,top,0,'#ede5d2');
    for(const t of [0,l-.2])panel(t,t+.2,head+.29,head+.7,0,'#ede5d2');
  }
  for(let j=0;j<24;j++)panel(j*l/24,(j+1)*l/24,base+.24,sill,.016,j%2?'#3e342d':'#483b33');
  for(const p of [0,l-.2])panel(p,p+.2,base+.24,top,.035,wood);
  for(const y of [sill,head,top-.16])panel(0,l,y-.07,y+.07,.05,wood);
  // Inferred timber returns with screened transoms away from the public path.
  if(!service){
    const bays=l<4?1:3,bay=(l-.4)/bays;
    for(let j=0;j<bays;j++){
      const a=.2+j*bay,c=a+bay;
      if(j)panel(a-.055,a+.055,sill,top-.16,.045,wood);
      // Cut through the plaster and timber backing between the lattice bars.
      for(const t of [a,c-.2])panel(t,t+.2,head+.29,head+.7,0,'#ede5d2');
      for(const t of [a+.14,c-.2])panel(t,t+.06,head+.29,head+.7,.022,wood);
      for(const y of [head+.23,head+.7])panel(a+.14,c-.14,y,y+.06,.022,wood);
      glassSheet(at(a+.2,head+.29,0),at(c-.2,head+.29,0),.41);
      for(let k=1;k<8;k++){
        const t=a+.2+k*(bay-.4)/8;
        panel(t-.022,t+.022,head+.29,head+.7,.04,'#73513c');
      }
    }
    return true;
  }
  const step=(l-1.1)/3;
  for(let j=0;j<3;j++){
    const a=.55+j*step,c=a+step;
    for(const t of [a,c-.06])panel(t,t+.06,sill+.07,head-.07,.02,wood);
    for(const [lo,hi] of [[sill+.07,sill+.13],[head-.37,head-.31],[head-.1,head-.07]])
      panel(a+.06,c-.06,lo,hi,.02,wood);
    for(const [lo,hi] of [[sill+.13,head-.37],[head-.31,head-.1]])
      glassSheet(at(a+.06,lo,0),at(c-.06,lo,0),hi-lo);
    // Seat the timber sill against the lower rail, below the clear pane.
    const left=a+.06,right=c-.06,low=sill+.07,high=sill+.13;
    const front=.115,back=.02;
    paint(left,right,low,high,front,'#ab8662');
    quad(at(left,high,back),at(right,high,back),at(right,high,front),at(left,high,front),'#c49c73');
    quad(at(left,low,front),at(right,low,front),at(right,low,back),at(left,low,back),'#563e2e');
    for(const [t,p,q] of [[left,back,front],[right,front,back]])
      quad(at(t,high,p),at(t,high,q),at(t,low,q),at(t,low,p),'#79583e');
  }
  return true;
}

function gatePassage(g){
  const ring=g.rim[0];
  const openings=ring.map(([x,z],i)=>{
    const [u,v]=ring[(i+1)%4],l=Math.hypot(u-x,v-z);
    if(l<5||l>6)return null;
    const at=t=>[x+(u-x)*t,z+(v-z)*t];
    return [at(0),at(.5-1.65/l),at(.5+1.65/l),at(1)];
  });
  const clear=b=>!b.physicsDoors?.length&&!b.outlets?.length&&!b.mappedEntry&&!b.measured;
  if(openings.filter(Boolean).length!==2||g.doors?.length||!clear(g))return {roof:gateRoof};
  function spans(i){
    const side=openings[i],other=openings[(i+2)%4];
    if(!side||!other)return;
    const [a,b,c,d]=side;
    return [[a,b],[c,d],[b,other[2]]];
  }
  return {
    roof(b,cap,kit){
      const roof=gateRoof(b,cap,kit);
      if(clear(b))roof.contactBounds.underside=cap-1.2;
      return roof;
    },
    splitContact(i,wall){
      const runs=spans(i);
      if(!runs||!clear(g))return false;
      for(const [a,b] of runs)wall(...a,...b);
      return true;
    },
    drawElevation(b,{i,base,top,quad}){
      const runs=spans(i);
      if(!clear(b)||(!runs&&b.doors?.length))return false;
      const point=([x,z],y)=>[x,y,z];
      const panel=(a,c,lo,hi,color)=>quad(point(a,hi),point(c,hi),point(c,lo),point(a,lo),color);
      const beam=top-1.2;
      // Carry the head beam and plaster around the two solid gable ends.
      // Split the boardwork at the corner posts without cutting new contacts.
      const [a,l,r,d]=openings[i]||[ring[i],null,null,ring[(i+1)%4]];
      if(!runs){
        const cut=t=>[a[0]+t*(d[0]-a[0]),a[1]+t*(d[1]-a[1])];
        panel(a,d,base-8,base+.32,'#766f64');
        const sill=base+1.92;
        for(let k=0;k<16;k++){
          const post=k===0||k===15;
          const left=cut(k/16),right=cut((k+1)/16);
          panel(left,right,base+.32,post?beam:sill,post?'#482d20':k%2?'#302b29':'#3d3530');
        }
        const left=cut(1/16),right=cut(15/16);
        panel(left,right,sill,sill+.14,'#482d20');
        panel(left,right,sill+.14,beam,'#efe7d5');
      }else for(const [a,c] of runs){
        const cut=t=>[a[0]+t*(c[0]-a[0]),a[1]+t*(c[1]-a[1])];
        panel(a,c,base-8,base+.32,'#766f64');
        for(let k=0;k<6;k++)panel(cut(k/6),cut((k+1)/6),base+.32,beam,
          k===0||k===5?'#482d20':k%2?'#69422c':'#775039');
      }
      panel(a,d,beam,beam+.38,'#42281e');
      panel(a,d,beam+.38,top-.18,'#efe7d5');
      panel(a,d,top-.18,top,'#362821');
      if(runs){
        // Project the rafter tails over both approaches, above the passage beam.
        const length=Math.hypot(d[0]-a[0],d[1]-a[1]);
        const dx=(d[0]-a[0])/length,dz=(d[1]-a[1])/length;
        const p=(t,y,out)=>[a[0]+dx*t+dz*out,y,a[1]+dz*t-dx*out];
        function timber(start,end,low,high,out,colour,back=0,cap=true){
          const A=p(start,high,out),B=p(end,high,out),C=p(end,low,out),D=p(start,low,out);
          const E=p(start,high,back),F=p(end,high,back),G=p(end,low,back),H=p(start,low,back);
          quad(A,B,C,D,colour);
          if(cap)quad(E,F,B,A,'#573822');
          quad(D,C,G,H,'#39251c');
          quad(E,A,D,H,'#593820');
          quad(B,F,G,C,'#593820');
        }
        // Frame both mouths outside the mapped clear span. Post sizes and
        // iron straps inferred from the castle gate photographs.
        const jamb=(length-3.3)/2;
        for(const start of [jamb-.32,length-jamb]){
          timber(start,start+.32,base+.32,beam,.15,'#805134',0,false);
          timber(start,start+.32,base-.24,base+.32,.18,'#817769');
          for(const y of [base+.53,beam-.38]){
            timber(start,start+.32,y,y+.12,.17,'#302e30',.15);
            for(const x of [start+.075,start+.245])
              timber(x-.022,x+.022,y+.038,y+.082,.19,'#686264',.17);
          }
        }
        // Seat the projecting lintel on both jambs. Only the clear span
        // needs a soffit, flush with the existing passage ceiling.
        const left=jamb-.32,right=length-left,high=beam+.34;
        const A=p(left,high,.15),B=p(right,high,.15),C=p(right,beam,.15),D=p(left,beam,.15);
        quad(A,B,C,D,'#70452d');
        quad(p(left,high,0),p(right,high,0),B,A,'#89593b');
        quad(p(left,high,0),A,D,p(left,beam,0),'#523523');
        quad(B,p(right,high,0),p(right,beam,0),C,'#523523');
        quad(p(jamb,beam,.15),p(length-jamb,beam,.15),
          p(length-jamb,beam,0),p(jamb,beam,0),'#38261c');
        for(const t of [jamb-.16,length-jamb+.16]){
          timber(t-.09,t+.09,beam+.02,high-.02,.17,'#373434',.15);
          for(const y of [beam+.09,beam+.25])
            timber(t-.024,t+.024,y-.024,y+.024,.19,'#736c66',.17);
        }
        timber(.08,length-.08,beam+.38,beam+.51,.09,'#623d27');
        for(let k=0;k<9;k++){
          const t=.32+k*(length-.64)/8;
          timber(t-.09,t+.09,beam+.51,top-.18,.14,'#53321f');
          timber(t-.12,t+.12,top-.18,top,.39,'#ae7848');
        }
      }
      if(runs&&i<2){
        const opposite=openings[i+2];
        // Infer recessed boards between crossbeams. Keep the lowest timber
        // on the existing contact plane and follow the skew of the passage.
        const at=(u,v)=>[0,1].map(k=>{
          const near=l[k]+u*(r[k]-l[k]);
          return near+v*(opposite[2][k]+u*(opposite[1][k]-opposite[2][k])-near);
        });
        const soffit=(u,v,h=0)=>point(at(u,v),beam+h);
        const span=(u,w,v,t,h,color)=>quad(soffit(u,v,h),soffit(w,v,h),
          soffit(w,t,h),soffit(u,t,h),color);
        span(0,1,0,.05,0,'#38261c');
        for(let bay=0;bay<4;bay++){
          const v=bay*.2375+.05,t=(bay+1)*.2375;
          span(0,1,t,Math.min(1,t+.05),0,'#38261c');
          const corners=[[0,v],[1,v],[1,t],[0,t]];
          for(let j=0;j<4;j++){
            const a=corners[j],b=corners[(j+1)%4];
            quad(soffit(...a),soffit(...b),soffit(...b,.16),soffit(...a,.16),'#493025');
          }
          for(let j=0;j<12;j++)
            span(j/12,(j+1)/12,v,t,.16,j%2?'#724c35':'#66432f');
        }
      }
      return true;
    }
  };
}

function gateRoof(g,cap,kit){
  return tiledGable(g,cap,kit,.176,2.18,3.45,true);
}

function tiledGable(g,cap,{quad,tri},angle,b,a=3.45,framed=false){
  const c=Math.cos(angle),s=Math.sin(angle),rows=Math.floor((a-.1)/.217);
  const p=(u,v,h)=>[g.x+c*u-s*v,cap+h,g.z+s*u+c*v];
  const high=v=>.24+1.14*(1-Math.abs(v)/b);
  for(const sign of [-1,1]){
    const v=sign*b;
    const panel=(...points)=>quad(...(sign>0?points:points.reverse()),'#404650');
    panel(p(-a,v,.24),p(a,v,.24),p(a,0,1.38),p(-a,0,1.38));
    const strip=(l,r,t,h,color)=>{
      const q=[p(l,t,h),p(r,t,h),p(r,t,high(t)),p(l,t,high(t))];
      quad(...(sign>0?q:q.reverse()),color);
    };
    strip(-a,a,v,0,'#512e22');
    for(let k=-rows;k<=rows;k++){
      const u=k*.217;
      const q=[p(u-.025,v,.28),p(u+.025,v,.28),p(u+.025,0,1.42),p(u-.025,0,1.42)];
      // Seat the raised tiles on the slope and close the exposed eave ends.
      const face=(points,color)=>quad(...(sign>0?points:points.reverse()),color);
      const left=p(u-.05,v,.24),right=p(u+.05,v,.24);
      face([left,q[0],q[3],p(u-.05,0,1.38)],'#484f59');
      face([q[1],right,p(u+.05,0,1.38),q[2]],'#484f59');
      face([left,right,q[1],q[0]],'#535967');
      face(q,'#727980');
    }
    const end=sign*a;
    if(framed){
      // Fit the gate's dark verge and pale edging inside the roof silhouette.
      // Each band shares the plaster's baseline and follows the tile pitch.
      const gable=inset=>{
        const edge=sign*(b-inset);
        return [p(end,edge,.24),p(end,-edge,.24),p(end,0,high(inset))];
      };
      let outer=gable(0);
      for(const [inset,tint] of [[.29,'#282830'],[.39,'#f6f1df'],[.48,'#48332a']]){
        const inner=gable(inset);
        quad(outer[0],inner[0],inner[2],outer[2],tint);
        quad(inner[1],outer[1],outer[2],inner[2],tint);
        outer=inner;
      }
      tri(...outer,'#e7dfcd');
    }else tri(p(end,v,.24),p(end,-v,.24),p(end,0,1.38),'#e7dfcd');
    quad(p(end,v,0),p(end,-v,0),p(end,-v,.24),p(end,v,.24),'#3d2921');
    const t=sign*.11;
    quad(p(end,0,1.38),p(end,-t,high(t)),p(end,0,1.56),p(end,t,high(t)),'#555b66');
    const ridge=[p(-a,t,high(t)),p(a,t,high(t)),p(a,0,1.56),p(-a,0,1.56)];
    quad(...(sign>0?ridge:ridge.reverse()),'#636974');
  }
  quad(p(-a,-b,0),p(a,-b,0),p(a,b,0),p(-a,b,0),'#422f27');
  return {clipped:true,contactBounds:{underside:cap,top:cap+1.56},
    height(x,z){
      const u=c*(x-g.x)+s*(z-g.z),v=Math.abs(c*(z-g.z)-s*(x-g.x));
      return cap+(Math.abs(u)<=a&&v<=b?Math.max(high(v),1.56-(1.56-high(.11))*v/.11):0);
    }};
}

function keep(X,Z,base,{box,quad,tri}){
  const wood='#242328',tile='#424852',ridge='#747984',lime='#ece8da',red='#a13526';
  const roofs=[];
  function block(x,y,z,w,h,d,c){box(X+x,base+y,Z+z,w,h,d,0,c)}
  function tier(x,z,y,w,d,h,rise,veranda=false){
    const e=y+h,a=w/2+1.12,b=d/2+1.12;
    // Recessed timber core, white plaster bands and projecting board shutters.
    block(x,y+h*.5,z,w-.42,h,d-.42,wood);
    for(const s of [-1,1])for(const side of [false,true]){
      const length=side?d:w,edge=(side?w:d)/2;
      const rail=(u,v,out,l,t,p,c)=>{
        const at=s*(edge+out);
        block(x+(side?at:u),y+v,z+(side?u:at),side?p:l,t,side?l:p,c);
      };
      const count=Math.max(3,Math.round(length/2.45)),step=length/count;
      if(veranda&&(!side||s>0)){
        // The moon-viewing room opens on three sides. Keep the solid west link.
        // Recessed shadow panels stop at the existing core until the room is built.
        rail(0,h-.25,-.1,length,.5,.22,lime);
        rail(0,h-.54,0,length,.14,.24,wood);
        rail(0,.22,0,length,.12,.28,'#654834');
        for(let k=0;k<=count;k++){
          const u=k*step-length/2;
          if(side||k===0)rail(u,h/2-.16,0,.18,h-.62,.18,'#50392c');
          if(k===count)break;
          rail(u+step/2,h/2-.16,-.14,step-.16,h-.88,.12,'#18171b');
          rail(u+step/2,h-.98,-.025,step-.16,.095,.14,'#78563b');
          for(let j=1;j<5;j++)rail(u+j*step/5,h-.79,-.02,.045,.37,.09,'#997658');
        }
      }else{
        rail(0,h*.26,-.1,length,h*.52,.22,wood);
        rail(0,h-.25,-.1,length,.5,.22,lime);
        for(let k=0;k<count;k++){
          const u=(k+.5)*step-length/2;
          const opening=h*.48-.5;
          // Center the shutter in each bay. Half boards close the two corners
          // without carrying the first shutter past the end of the wall.
          const board=step-.77;
          if(k===0)rail(-length/2+board/4,h*.76-.25,-.1,board/2,opening,.22,veranda?lime:'#343239');
          const last=k===count-1;
          rail(u+step/2-(last?board/4:0),h*.76-.25,-.1,last?board/2:board,opening,.22,veranda?lime:'#343239');
          for(const offset of [-.27,0,.27])
            rail(u+offset,h*.76-.25,-.08,.065,opening,.13,'#594838');
          rail(u,h*.52+.035,.03,.92,.09,.21,wood);
        }
        rail(0,h*.52,.025,length,.12,.13,ridge);
      }
      if(veranda){
        rail(0,.08,.47,length+1.9,.16,1.05,wood);
        for(const level of [.49,1.02])rail(0,level,.9,length+1.9,.09,.1,red);
        // Carry the vermilion railing to the returns of the moon-viewing deck.
        // The long sides own the shared corner posts.
        const span=length+1.8,bays=Math.ceil(span/1.55);
        for(let k=0;k<=bays;k++){
          const u=(k/bays-.5)*span,corner=k===0||k===bays;
          if(!corner||side){
            const width=corner?.16:.12;
            rail(u,.65,.9,width,1.04,width,red);
            rail(u,1.19,.9,width+.04,.06,width+.04,wood);
          }
          if(k<bays)rail(u+span/(2*bays),.58,.9,.07,.82,.07,red);
        }
      }
    }
    const half=Math.max(1.1,a-b*.76);
    const point=(u,v,t)=>[X+x+u,base+e+t,Z+z+v];
    const high=(u,v)=>rise*(1-Math.min(1,Math.max(0,(Math.abs(u)-half)/(a-half),Math.abs(v)/b)));
    for(const s of [-1,1]){
      const l=point(-a,s*b,0),r=point(a,s*b,0),p=point(-half,0,rise),q=point(half,0,rise);
      if(s>0)quad(l,r,q,p,tile);else quad(r,l,p,q,tile);
      const front=point(s*a,b,0),back=point(s*a,-b,0);
      if(s>0)tri(front,back,q,tile);else tri(back,front,p,tile);
      // Close the exposed underside from the timber core to the inner fascia.
      // Miter the corners so the four board runs share edges without overlap.
      const edge=(inset,side)=>{
        const u=a-inset,v=b-inset;
        return side?[point(s*u,-v,-.18),point(s*u,v,-.18)]:
          [point(-u,s*v,-.18),point(u,s*v,-.18)];
      };
      for(const side of [false,true]){
        for(let j=0;j<5;j++){
          const outer=edge(.08+j*.25,side),inner=edge(.08+(j+1)*.25,side);
          const strip=[...outer,inner[1],inner[0]];
          if(side?s<0:s>0)strip.reverse();
          quad(...strip,j%2?'#352d29':'#403630');
        }
      }
      // Run the front and back fascia through the corners. Butt the sides
      // against their inside faces to avoid a notch and overlapping caps.
      block(x,e-.09,z+s*b,2*a+.16,.18,.16,ridge);
      block(x+s*a,e-.09,z,.16,.18,2*b-.16,ridge);
      block(x+s*half,e+rise+.23,z,.23,.64,.29,ridge);
      // Gabled ends over the main third stage, Inui tower and southeast turret.
      if(y===10.2||y===8.9||y===4.35){
        const reach=a-.22,width=b*.55,peak=rise+.88;
        const inner=y===10.2?half:0;
        const at=(u,v,t)=>point(s*u,v,t);
        const apex=at(reach,0,peak);
        const left=at(reach,-width,.1),right=at(reach,width,.1);
        if(s>0)tri(left,apex,right,wood);else tri(right,apex,left,wood);
        for(const side of [-1,1]){
          const edge=side*width;
          const span=[at(reach+.16,0,peak),at(reach+.16,edge,.1),
            at(inner,edge,.1),at(inner,0,peak)];
          if(s*side>0)span.reverse();
          quad(...span,tile);
          const trim=[at(reach+.17,0,peak),at(reach+.17,edge,.1),
            at(reach+.17,edge,.32),at(reach+.17,0,peak+.22)];
          if(s*side>0)trim.reverse();
          quad(...trim,lime);
        }
        if(inner||s>0)block(x+(inner?s*(reach+inner)/2:0),e+peak+.12,z,
          inner?reach-inner+.62:2*reach+.62,.24,.25,ridge);
        block(x+s*reach,e+peak+.32,z,.18,.48,.18,ridge);
        roofs.push((u,v)=>s*(u-x)>=inner&&s*(u-x)<=reach+.16&&Math.abs(v-z)<=width?
          e+peak-(peak-.1)*Math.abs(v-z)/width:0);
      }
    }
    block(x,e+rise,z,2*half+.25,.29,.34,ridge);
    roofs.push((u,v)=>Math.abs(u-x)<=a&&Math.abs(v-z)<=b?e+high(u-x,v-z):0);
  }
  // Five visible roofs above the stonework, with the concealed level in the tall lower stage.
  tier(-2.6,-1.5,0,19.2,17.2,5.6,2.25);
  tier(-2.6,-1.5,5.55,16,14,4.7,2.1);
  tier(-2.6,-1.5,10.2,13,11,4,2);
  tier(-2.6,-1.5,14.15,10.4,8.6,3.7,1.9);
  tier(-2.6,-1.5,17.8,7.7,6.3,3.65,2.65);
  tier(-5.9,-13,0,9.5,6,5.3,1.7);
  tier(-5.9,-20,0,10,9.6,5.5,1.7);
  tier(-5.9,-20,5.45,8.3,8,3.5,1.6);
  tier(-5.9,-20,8.9,6.3,6,3.3,2);
  tier(9,7,0,7.5,9,4.4,1.6);
  tier(9,7,4.35,6.1,7.6,3.4,1.7);
  tier(15.6,8,0,5.7,7,3.7,1.85,true);
  return {clipped:true,contactBounds:{underside:base-.2,top:base+24.1},
    height:(x,z)=>base+Math.max(...roofs.map(sample=>sample(x-X,z-Z)))};
}
