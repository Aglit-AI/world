import * as T from 'three';
import {box,createStore} from '../../../mechanics/climb/solids.js';

// UC Berkeley Memorial Pool, outer seat wall distinct from the water lip.
// https://www.berkeley.edu/wp-content/uploads/2024/04/memorialPool.jpg
// https://www.instagram.com/p/DeDT7mqGDfh/ (path opening and projecting cap)
// Bearings from the two branches of the surveyed 2.1 m walk in model.json
// (© OpenStreetMap contributors, ODbL). Seat dimensions are estimates.
// The host owns the bench registry. A Dev replacement only stages matrices.
export function poolSeats(city,heightAt,offset,surface,width,colors,addBench){
  const cx=-209.53,cz=-112.15,r=7.4,half=.32,h=.48;
  const xyz=[],rgb=[],tone=new T.Color(),seats=[];
  const solids=offset&&(city.userData.climb??=createStore());
  const stone=colors.push('#a3a5a6')-1;
  function triangle(a,b,c){
    xyz.push(...a,...b,...c);
    for(let i=0;i<3;i++)rgb.push(tone.r,tone.g,tone.b);
  }
  function quad(a,b,c,d,color){
    tone.set(color);
    triangle(a,b,c);triangle(a,c,d);
  }
  // Continuous recessed plinth and broad eased cap. Follow the sloping
  // walk so the sitting height stays the same on both sides of the basin.
  function profile(angle){
    const s=Math.sin(angle),c=Math.cos(angle);
    const y=heightAt(cx+(r-half)*s,cz-(r-half)*c)+.025;
    const p=(d,v)=>[cx+(r+d)*s,y+v,cz-(r+d)*c];
    return [p(-.23,-.13),p(-.23,.30),p(-half,.34),p(-half,h-.024),
      p(-half+.024,h),p(half-.024,h),p(half,h-.024),p(half,.34),p(.23,.30),p(.23,-.13)];
  }
  function end(section,reverse){
    for(let k=0;k<4;k++){
      const j=9-k;
      const face=[section[k],section[k+1],section[j-1],section[j]];
      if(reverse)face.reverse();
      quad(...face,k<2?'#858889':'#b9bcbd');
    }
  }
  const shades=['#818586','#535859','#b5b8b9','#d0d2d2','#c4c7c8','#cdd0d0','#b6b9bb','#55595a','#838687'];
  // Leave about 4 m clear around each path centreline. North wraps
  // through zero degrees. No solid or interaction spans either opening.
  for(const [start,stop] of [[112,259],[291,440]]){
    const count=16,step=(stop-start)*Math.PI/(180*count);
    let angle=start*Math.PI/180,prev=profile(angle);
    end(prev,false);
    for(let i=0;i<count;i++){
      const a=angle+step/2,s=Math.sin(a),c=Math.cos(a);
      const x=cx+r*s,z=cz-r*c,y=heightAt(x-half*s,z+half*c)+.025;
      const span=r*Math.sin(step/2);
      if(offset){
        solids.add(box(offset.x+x,offset.z+z,span+.018,half+.012,-a,
          -Infinity,offset.y+y+h,'thing'));
        const m=new T.Matrix4().makeRotationY(-a);
        // addBench trims .29 m at each end of the standard 2.78 m kit.
        // Keep only the two real ends clear, not every internal joint.
        const margin=(i===0||i===count-1) ? .25 : 0;
        const shift=i===0?margin/2:i===count-1?-margin/2:0;
        m.scale(new T.Vector3((span+.29-margin/2)/1.39,h/.52,1));
        m.setPosition(x-.115*s+shift*c,y,z+.115*c+shift*s);
        seats.push(m);
      }
      for(const f of [0.015,.25,.5,.75,1]){
        const next=profile(angle+step*f);
        for(let k=0;k<shades.length;k++){
          const joint=i>0&&f===.015&&k>=2&&k<=6;
          quad(prev[k],next[k],next[k+1],prev[k+1],joint?'#838688':shades[k]);
        }
        prev=next;
      }
      angle+=step;
    }
    end(prev,true);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.name='Memorial Pool seat wall';
  mesh.castShadow=mesh.receiveShadow=true;
  city.add(mesh);
  // The pinned client keeps the original World-level owner.
  if(offset&&addBench){
    const root=city.parent;
    const register=()=>{for(const m of seats)addBench(root,m,offset)};
    root.addEventListener('added',register);
    if(root.parent)register();
  }
  for(let z=-120;z<=-104;z+=.5)for(let x=-217.5;x<=-201.5;x+=.5){
    if(Math.abs(Math.hypot(x-cx,z-cz)-r)>.6)continue;
    const a=(Math.atan2(x-cx,cz-z)*180/Math.PI+360)%360;
    if(a<=80||a>=291||a>=112&&a<=259)surface[(z+445)*2*width+(x+510)*2]=stone;
  }
  return seats;
}
