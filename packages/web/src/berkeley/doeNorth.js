import * as T from 'three';
import {addBench} from '../worlds/earth/benches.js';
import {box as support} from '../mechanics/climb/solids.js';

// North entrance from Memorial Glade. Berkeley's north elevation, access
// path and door photos: https://odac.berkeley.edu/wayfinding/campus-buildings/doe-memorial-library
// The survey path meets the door axis at (-158.9,-56.6) with junctions
// 6.7 m either side. Stone courses and planting sizes are visual estimates.
// Local u increases west; the step-free approach arrives from the east.
export function doeNorth({X,Z,grade,landing,half,apron,run,slab,quad,lantern,city,store,offset,angle}){
  const stone='#bec2c6',cap='#dee1e3',shade='#979da2';
  const point=(u,v,h)=>[X(u,v),h,Z(u,v)];
  // Carry paving and its walk surface up to the facade. Stopping at the
  // outer columns left a trench under the ground-floor windows.
  const rear=0,far=apron+run;
  // Frontal Glade photograph. Keep the registered sill and toe. The bow,
  // division of the nine risers and brick inlay proportions are estimates.
  apron=3.25;
  // Keep the wide threshold open all the way out to both side walks.
  // Wrap the parapet around the stair cheeks, never across the walk.
  const wings=[];
  for(const side of [-1,1]){
    const end=side<0?31:30;
    const drop=(landing-grade(side*end,3.45)-.045)/(end-half);
    const top=d=>landing-drop*(d-half);
    wings.push({side,end,drop});
    // OSM 9336410134, 9336410156 and 9336410157 on the east walk.
    // Backless concrete seats. Positions projected from the mapped nodes.
    // Dimensions and direction estimated. Each foot meets its own grade.
    if(side<0){
      const seats=city.userData.doeWalkSeats=[];
      for(const [u,v] of [[-19.008,2.678],[-23.419,2.862],[-28.099,2.805]]){
        const x=X(u,v),z=Z(u,v),y=top(-u);
        seats.push([x,z]);
        slab(u,v,y+.408,2.24,.12,.54,cap);
        for(const a of [-.78,.78]){
          const bottom=top(-u-a)-.012;
          slab(u+a,v,(bottom+y+.348)/2,.2,y+.348-bottom,.46,stone);
        }
        if(store){
          store.add(support(offset.x+x,offset.z+z,1.12,.27,angle,offset.y+y-.045,
            offset.y+y+.468,'smooth',{noGrip:true}));
          addBench(city,new T.Matrix4().makeRotationY(angle)
            .scale(new T.Vector3(2.24/2.78,.9,1)).setPosition(x,y,z),offset);
        }
      }
    }
    const n=Math.ceil((end-half)/1.45);
    for(let i=0;i<n;i++){
      const a=half+(end-half)*i/n,b=half+(end-half)*(i+1)/n;
      const u=side*a,w=side*b,h=top(a),k=top(b);
      const p=(v,y)=>point(u,v,h+y),q=(v,y)=>point(w,v,k+y);
      const face=(a,b,c,d,color)=>side>0?quad(a,b,c,d,color):quad(d,c,b,a,color);
      face(p(rear,0),p(apron,0),q(apron,0),q(rear,0),i%2?'#c9cdd1':'#cfd3d6');
      face(p(apron,0),p(apron,-1.6),q(apron,-1.6),q(apron,0),stone);
      face(p(rear,0),q(rear,0),q(rear,-1.6),p(rear,-1.6),shade);
      if(i===n-1)face(q(rear,0),q(apron,0),q(apron,-1.6),q(rear,-1.6),stone);
    }
    // Dressed piers and the open stone balustrade outside each return.
    for(const d of [half+.47,half+4.15,half+10.35]){
      const u=side*d,y=top(d);
      slab(u,apron,y-.38,.85,2.62,.84,stone,true);
      slab(u,apron,y+.97,.97,.14,.97,cap);
    }
    const pier=side*(half+.47);
    lantern(pier,apron,top(half+.47)+1.04);
    for(let j=0;j<2;j++){
      const a=half+(j?4.15:.47),b=half+(j?10.35:4.15);
      const y=top((a+b)/2),u=side*(a+b)/2;
      slab(u,apron,y-.78,b-a,1.96,.52,stone,true);
      slab(u,apron,y+.18,b-a,.14,.64,cap);
      // Berkeley's frontal view shows a third pair behind the open rails:
      // https://americancultures.berkeley.edu/sites/default/files/styles/openberkeley_widgets_spotlight_full/public/general/231101ucb153_0.jpg?itok=S9tZqC64
      // Estimate each axis at midspan. Keep the .53 m foot just inside
      // the .64 m coping and use the same lens registration as the piers.
      if(j)lantern(u,apron-.60,y);
      const divisions=j?15:9;
      for(let i=1;i<divisions;i++){
        const t=side*(a+(b-a)*i/divisions);
        slab(t,apron,y+.53,.134,.65,.17,cap);
        slab(t,apron,y+.43,.225,.24,.25,stone);
      }
      slab(u,apron,y+.89,b-a,.14,.64,cap,true);
    }
    // Low, irregular banks of evergreen foliage below the stonework.
    for(let i=0;i<26;i++){
      const u=side*(half+1.5+i*.56),v=apron+1.2+.28*Math.sin(i*2.3);
      const y=grade(u,v),height=.46+.18*Math.cos(i*1.75);
      const leaf=(j,r,h)=>point(u+r*Math.cos(j*Math.PI/3),v+r*Math.sin(j*Math.PI/3),y+h);
      for(let j=0;j<6;j++){
        quad(leaf(j,1,-.12),leaf(j,.74,height*.76),leaf(j+1,.74,height*.76),leaf(j+1,1,-.12),
          (i+j)%2?'#425437':'#384c35');
        quad(leaf(j,.74,height*.76),leaf(j,.34,height),leaf(j+1,.34,height),leaf(j+1,.74,height*.76),
          (i+j)%3?'#536739':'#627546');
      }
      quad(leaf(0,.34,height),leaf(5,.34,height),leaf(4,.34,height),leaf(3,.34,height),'#586d40');
      quad(leaf(3,.34,height),leaf(2,.34,height),leaf(1,.34,height),leaf(0,.34,height),'#586d40');
    }
    const u=side*(half+.32),base=grade(u,far);
    slab(u,far,base+.3,1.05,1.12,1.05,stone,true);
    slab(u,far,base+.92,1.21,.14,1.21,cap);
    lantern(u,far,base+.99);
  }
  // Carry the foot of the flight onto the Glade path. Follow the local
  // crossfall so the western end doesn't leave a floating stone slab.
  // The last tread is level across the flight. Ease the crossfall back
  // over both paving rows so the lower side has no drop at the nosing.
  const toe=Math.max(grade(-half,far),grade(0,far),grade(half,far))+.04;
  const rise=(landing-toe)/9,depth=.33,lower=far-4*depth;
  const middle=landing-5*rise;
  // Sample the same twelve chords for the stair faces and walk surface.
  function bow(u){
    const t=Math.abs(u)*6/half,i=Math.min(5,Math.floor(t));
    return .23*(1-(i*i+(2*i+1)*(t-i))/36);
  }
  function edge(u,k){
    const curve=bow(u);
    return k<5?apron+curve+k*depth:lower+curve+(k-5)*(depth-curve/4);
  }
  const granite='#cdd1d4';
  for(let i=0;i<12;i++){
    const a=half*(i/6-1),b=half*((i+1)/6-1);
    const at=(u,k)=>point(u,edge(u,k),landing-rise*k);
    const top=(u,k)=>point(u,edge(u,k),landing-rise*(k+1));
    quad(point(a,0,landing),at(a,0),at(b,0),point(b,0,landing),granite);
    for(let k=0;k<9;k++){
      quad(at(a,k),top(a,k),top(b,k),at(b,k),stone);
      quad(top(a,k),at(a,k+1),at(b,k+1),top(b,k),k===4?cap:granite);
    }
  }
  // Only the intermediate terrace has brick. Leave continuous gray joints.
  for(let band=0;band<2;band++)for(let i=0;i<10;i++){
    const w=half/5,u=-half+(i+.5)*w;
    slab(u,5.56+band*.88,middle+.004,w-.12,.008,.29,i%2?'#9a6056':'#a36c60');
  }
  for(const side of [-1,1]){
    const u=side*(half+.22);
    for(let k=0;k<9;k++){
      const lo=edge(half,k),hi=edge(half,k+1),v=(lo+hi)/2;
      const y=landing-(k+1)*rise;
      slab(u,v,y-.33,.46,.96,hi-lo,stone,true);
      slab(u,v,y+.19,.52,.08,hi-lo,cap);
    }
  }
  function footHeight(u,v){
    const t=(v-far)*.5;
    return toe+(grade(u,v)+.032-toe)*t;
  }
  const foot=(u,v)=>point(u,v,footHeight(u,v));
  for(let i=0;i<12;i++){
    const a=half*(i/6-1),b=half*((i+1)/6-1);
    for(let j=0;j<2;j++){
      const v=far+j;
      quad(foot(a,v),foot(a,v+1),foot(b,v+1),foot(b,v),i%2?'#bcc1c5':'#c1c6ca');
    }
  }
  // Small dressed-stone joints on the upper landing.
  for(let i=-4;i<=4;i++)slab(i*half/5,apron/2,landing,.016,.008,apron,shade);
  for(let i=1;i<4;i++)slab(0,i*apron/4,landing,half*2,.008,.016,shade);
  return (u,v,y,treads)=>{
    if(v>=0&&v<=far&&Math.abs(u)<=half){
      const curve=bow(u),start=lower+curve;
      const k=v<start?Math.max(0,Math.min(5,(v-apron-curve)/depth)):
        5+4*(v-start)/(far-start);
      return Math.max(y,landing-rise*(treads?Math.ceil(Math.min(k,9)):k));
    }
    if(v>far&&v<=far+2&&Math.abs(u)<=half)return footHeight(u,v);
    if(v<rear||v>apron)return y;
    const d=Math.abs(u),wing=wings[u<0?0:1];
    return d<=wing.end?Math.max(y,landing-wing.drop*(d-half)):y;
  };
}
