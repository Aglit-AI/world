// © OpenStreetMap contributors, ODbL. Way 321403305, node 3281515348
// v14 (2026-11-19). Kanda Myojin-dori, west arm of signal 103-17.
// Use the rendered carriageway width, not the full kerb approach path.
import {box as contact} from '../mechanics/climb/solids.js';
import {roadPoint} from '../worlds/earth/streets/roadside.js';

export function akihabaraCrossing({cells},frame){
  const [x,z]=frame.position(35.6996792,139.7711801);
  // Segments belong to the cell of their midpoint. Check both sides of
  // a cell seam and add one observation only, never a second road.
  let owner,curb,existing,best=3.9;
  for(let i=Math.floor((x-24)/128);i<=Math.floor((x+24)/128);i++)
  for(let j=Math.floor((z-24)/128);j<=Math.floor((z+24)/128);j++){
    const part=cells.get(i+','+j);
    if(!part?.roads)continue;
    if(part.sites.some(s=>s.type==='kanda-walk'))return;
    for(const p of part.roadside??[]){
      if(Math.hypot(p.x-x,p.z-z)>=5)continue;
      if(p.noCrossing)return;
      if(p.crossing)existing=p;
    }
    for(const s of part.roads){
      const [a,b,dx,dz,w]=s;
      if(s[7]||s.deck||!s.road?.drivable||s.road.ramp||s.road.surface==='unpaved'||w<7||w>12)continue;
      // Reject the perpendicular Chuo-dori carriageways and slip roads.
      if(Math.abs(dx)<.04||Math.abs(dz)>.3*Math.abs(dx))continue;
      const t=Math.max(-.5,Math.min(.5,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      const d=Math.hypot(x-a-t*dx,z-b-t*dz);
      if(d<best){
        best=d;owner=part;
        const scale=Math.sign(dx)/Math.hypot(dx,dz);
        curb={x:a+t*dx,z:b+t*dz,u:dx*scale,v:dz*scale,half:w/2};
      }
    }
  }
  if(!owner)return;
  // Preserve a more specific mapped crossing. The approach needs the
  // same alignment as the painted warning strip, even on a tile refresh.
  if(!existing||Math.hypot(existing.x-x,existing.z-z)<.4){
    const [ax,az]=frame.position(35.6995855,139.7711704);
    const {u,v,half}=curb;
    const depth=(az-curb.z)*u-(ax-curb.x)*v-half;
    if(depth>3&&depth<7){
      const landing=[[35.699772,139.7711302],[35.699802,139.7711927],
        [35.6998276,139.7712385]].map(p=>frame.position(...p));
      owner.sites.push({...curb,kind:'monument',type:'kanda-walk',depth,landing,draw:walk});
    }
  }
  if(existing)return;
  // furnish() prefers a live signal point and applies local pole clearance.
  const p=roadPoint({highway:'crossing',crossing:'traffic_signals',
    'crossing:markings':'zebra',tactile_paving:'yes',country:'JP'},x,z);
  (owner.roadside??=[]).push(p);
}

// Sotokanda 1-11-7. Dark/light interlock and corner alignment:
// https://www.e-daikoku.com/images/corporate-outline/shop-s_akihabara.jpg
// https://shichi.e-daikoku.com/images/shop/akihabara/route/jr4.jpg
// Rail and tactile details inferred from district approaches. Exact repeat,
// hardware and utility positions are estimates, not surveyed assets.
// https://image3.mitsuraku.jp/files/photo/photogallery/89419/64954b2f-130c-412d-9ec1-1ce1c0a804e3.jpg
function walk(site,ground,{quad,tri,box},store,offset){
  const {x,z,u,v,half,depth}=site;
  northLanding(site,ground,quad);
  // Along Kanda towards Chuo, then south from the rendered kerb.
  const yaw=-Math.atan2(v,u);
  function at(a,b,h=0){
    const X=x+u*a-v*(half+b),Z=z+v*a+u*(half+b);
    return [X,ground(X,Z)+.082+h,Z];
  }
  function face(a,b,w,d,h,c){
    quad(at(a,b,h),at(a,b+d,h),at(a+w,b+d,h),at(a+w,b,h),c);
  }
  function bar(a,b,h,w,height,d,c,solid=false){
    const [X,Y,Z]=at(a,b,h);
    box(X,Y,Z,w,height,d,yaw,c);
    if(solid&&store&&offset)store.add(contact(offset.x+X,offset.z+Z,w/2,d/2,yaw,
      offset.y+Y-height/2,offset.y+Y+height/2,'smooth',{noGrip:true}));
  }

  // Both the shop apron and the arterial stay outside the paver field.
  // Stop short of markings.js's 2.4 m warning strip at the dropped kerb.
  const shades=['#a99e92','#b5a99c','#aea496','#b9afa4','#948e89','#908b87','#9e9992'];
  const rows=Math.round((depth+.12)/.3),pitch=(depth+.12)/rows;
  for(let i=-35;i<9;i++){
    const a=i*.3;
    if(i< -4||i>=4)face(a,.015,.294,.157,.021,i%3?'#c3b9aa':'#b4ada3');
    for(let j=0;j<rows;j++){
      const b=.18+pitch*j;
      if(i>=-4&&i<4&&b<.70)continue;
      const stripe=(i+36+2*Math.floor(j/2))%10<3;
      const tone=stripe?4+(i+36+j)%3:((i*17+j*13+i*j)&3);
      face(a,b,.3,pitch,.012,'#706d69');
      face(a+.004,b+.004,.292,pitch-.008,.018,shades[tone]);
    }
  }
  // Close the shallow bedding where it extends past the road paint.
  function edge(a,b,c,d){
    quad(at(a,b,-.09),at(a,b,.012),at(c,d,.012),at(c,d,-.09),'#807970');
  }
  for(let i=-35;i<9;i++)edge((i+1)*.3,depth+.3,i*.3,depth+.3);
  for(let j=0;j<rows;j++){
    const b=.18+j*pitch;
    edge(-10.5,b+pitch,-10.5,b);
    edge(2.7,b,2.7,b+pitch);
  }
  // Ribbed approach meets the east-west path at the Popular landing.
  const line=depth-.32,ochre='#c8a05c',rib='#e4bf79';
  function guide(a,b,w,d,across){
    face(a,b,w,d,.029,ochre);
    for(let k=0;k<4;k++){
      const r=.039+k*.07;
      face(a+(across ? .012 : r),b+(across ? r : .012),across ? w-.024 : .018,across ? .018 : d-.024,.036,rib);
    }
  }
  const n=Math.round((line-.99)/.3),step=(line-.99)/n;
  for(let i=0;i<n;i++)guide(-.15,.69+step*i,.30,step,false);
  for(let i=-35;i<9;i++)if(i< -1||i>=1)guide(i*.3,line-.15,.3,.3,true);
  face(-.3,line-.3,.6,.6,.029,ochre);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++)bar((i-3.5)*.075,line+(j-3.5)*.075,.033,.031,.009,.031,rib);

  // Recessed iron inspection lid and slotted drainage grate.
  const iron='#474541';
  const lid=(r,i,h)=>at(-2.16+r*Math.cos(i*Math.PI/12),line-1+r*Math.sin(i*Math.PI/12),h);
  for(let i=0;i<24;i++){
    quad(lid(.32,i,.033),lid(.32,i+1,.033),lid(.37,i+1,.033),lid(.37,i,.033),iron);
    tri(lid(0,0,.031),lid(.32,i+1,.031),lid(.32,i,.031),'#77726b');
  }
  for(let i=-2;i<=2;i++)face(-2.16+i*.08-.01,line-1.19,.02,.38,.038,iron);
  face(-3.8,.19,.62,.32,.033,iron);
  for(let i=0;i<10;i++)face(-3.77+i*.058,.21,.026,.28,.04,'#86817a');

  // Clear the signal, tactile route and crossing. Keep posts and both
  // tubes in the same instance batch and local contact store as the district.
  const bronze='#48413b';
  for(let i=0;i<=3;i++){
    const a=-9.9+i*1.8;
    bar(a,.32,.42,.084,.84,.084,bronze,true);
    bar(a,.32,.065,.155,.10,.155,iron);
    bar(a,.32,.855,.098,.039,.098,'#70675c');
    if(i<3)for(let h of [.31,.77])bar(a+.9,.32,h,1.716,.058,.057,bronze,true);
  }
}

// OSM 321403305 ends at 3233874538 on paving-stone way 437407922.
// https://www.openstreetmap.org/way/437407922
// https://www.openstreetmap.org/way/1453315083
// Paver colours and joints estimated from the Belle Salle corner photos
// in streetPilot.js. The mapped sidewalk explicitly has no tactile strip.
// Preserve the signal hardware and the warning rectangle in markings.js.
function northLanding({x,z,u,v,half,landing},ground,quad){
  if(!landing)return;
  const [west,tip,east]=landing.map(([X,Z])=>[
    (X-x)*u+(Z-z)*v,(X-x)*v-(Z-z)*u-half
  ]);
  if(!(west[0]<tip[0]&&tip[0]<east[0]&&west[1]>1&&tip[1]>3&&east[1]>3))return;
  const at=(a,n,h)=>{
    const X=x+u*a+v*(half+n),Z=z+v*a-u*(half+n);
    return [X,ground(X,Z)+h,Z];
  };
  // Fan the last courses around the actual bend onto Chuo-dori.
  // Stop at the path centreline, well outside the striped private apron.
  const shades=['#afa9a0','#c3bcb1','#b3ada4','#a39e97','#938f8c'];
  for(const [p,q] of [[west,tip],[tip,east]]){
    const count=Math.ceil((q[0]-p[0])/.43);
    const edge=t=>p[1]+(q[1]-p[1])*t;
    const rows=Math.ceil(Math.max(p[1],q[1])/.43);
    for(let i=0;i<count;i++){
      const l=i/count,r=(i+1)/count;
      const a=p[0]+(q[0]-p[0])*l,b=p[0]+(q[0]-p[0])*r;
      const start=.74;
      const row=(t,j)=>start+(edge(t)-start)*j/rows;
      for(let j=0;j<rows;j++){
        const tone=(i+Math.floor(j/2)*2)%9<2?4:(i*3+j*7)%4;
        quad(at(a,row(l,j),.10),at(b,row(r,j),.10),
          at(b,row(r,j+1),.10),at(a,row(l,j+1),.10),shades[tone]);
      }
      // Flush stone kerb with a clear 2.4 m warning pad at the crossing.
      function kerb(left,right){
        if(right<=left)return;
        quad(at(left,.035,.10),at(right,.035,.10),at(right,.74,.10),at(left,.74,.10),'#cdc5b7');
        quad(at(left,.035,0),at(right,.035,0),at(right,.035,.10),at(left,.035,.10),'#837e78');
      }
      kerb(a,Math.min(-1.2,b));
      kerb(Math.max(1.2,a),b);
      quad(at(a,edge(l),.10),at(b,edge(r),.10),at(b,edge(r),0),at(a,edge(l),0),'#928b82');
    }
  }
}
