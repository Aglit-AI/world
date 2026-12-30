import * as T from 'three';
import {box as solid} from '../../../mechanics/climb/solids.js';

// John Hodgins Engineering plaza. Proportions estimated from Ryan Tir's
// 2005 photograph. The outside is faceted but the bore is circular.
export function ironRing({x,z},ground,{quad,box,parent,addBench},store,offset){
  const grade=ground(x,z);
  engineeringCourt(x,z,ground,quad,box,store,offset);
  // Low backless seating at the two edges in the Civil Engineering
  // handbook cover. Leave both diagonal paths and the Ring axis open.
  for(const side of [-1,1]){
    const yaw=side<0?0:Math.PI;
    for(const u of [-7.4,-4.64]){
      const px=x+u,pz=z+(side<0?-8.25:9.17);
      const base=ground(px,pz)+.055;
      const seat=(a,y,b,w,h,d,tint)=>box(px+a,base+y,pz+b,w,h,d,0,tint);
      for(const a of [-.97,.97]){
        const bottom=ground(px+a,pz)-base-.035;
        seat(a,(bottom+.40)/2,0,.096,.40-bottom,.48,'#3a4241');
        seat(a,.397,0,.14,.066,.55,'#252c2e');
        seat(a,bottom+.07,0,.16,.13,.53,'#475051');
      }
      seat(0,.31,0,2.02,.093,.1,'#343936');
      for(let k=-2;k<=2;k++)
        seat(0,.465,k*.11,2.46,.07,.099,['#926343','#a67750','#855b40','#ac7f55','#986947'][k+2]);
      for(const a of [-.97,.97])for(const b of [-.22,.22])
        seat(a,.502,b,.023,.008,.023,'#575050');
      if(store){
        store.add(solid(offset.x+px,offset.z+pz,1.23,.27,0,
          offset.y+base,offset.y+base+.5,'wall',{noGrip:true}));
        if(parent&&addBench){
          const matrix=new T.Matrix4().makeRotationY(yaw);
          matrix.scale(new T.Vector3(1.23/1.39,.5/.52,1));
          matrix.setPosition(px,base,pz);
          addBench(parent,matrix,offset);
        }
      }
    }
  }
  const point=(u,h,v)=>[x+u,grade+h,z+v];
  function contact(w,d,lo,hi){
    if(store)store.add(solid(offset.x+x,offset.z+z,w/2,d/2,0,
      offset.y+grade+lo,offset.y+grade+hi,'wall'));
  }
  // Polished stone panels and rebated top edge, following the Tir
  // photograph. Keep the seams inside the existing tapered contacts.
  const layer=(h,r)=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([u,v])=>point(u,h,v));
  const width=h=>.49-.155*h;
  for(let row=0;row<3;row++){
    const lo=row?row*.45:-.12,hi=(row+1)*.45;
    const a=layer(lo,width(lo)),b=layer(hi-.004,width(hi));
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      const mix=(p,q,t)=>p.map((v,k)=>v+(q[k]-v)*t);
      const cuts=row===0?[0,.26,.74,1]:row===1?[0,1]:[0,.5,1];
      const tones=[['#1c232a','#2b3038','#20272f'],['#353d48'],['#424e5b','#354351']];
      for(let k=1;k<cuts.length;k++){
        const l=cuts[k-1],r=cuts[k];
        const foot=t=>mix(a[j],a[i],t),head=t=>mix(b[j],b[i],t);
        const edge=k===cuts.length-1?r:r-.005;
        quad(foot(l),foot(edge),head(edge),head(l),tones[row][k-1]);
        if(r>edge)quad(foot(edge),foot(r),head(r),head(edge),'#101820');
      }
    }
    contact(2*width(lo),2*width(lo),lo,hi);
    if(row<2)box(...point(0,hi-.002,0),2*width(hi)-.004,.006,2*width(hi)-.004,0,'#11151c');
  }
  box(...point(0,1.35,0),.57,.012,.57,0,'#454b54');
  // Recessed bronze tablet facing the north walk.
  function plate(w,h,d,color){
    const p=(u,y)=>point(u,y,-width(y)-d);
    quad(p(w, .89-h),p(-w,.89-h),p(-w,.89+h),p(w,.89+h),color);
  }
  plate(.216,.168,.004,'#171820');
  plate(.205,.157,.009,'#a57b57');
  plate(.194,.146,.012,'#735447');
  for(const u of [-.095,.095])box(...point(u,1.37,0),.032,.04,.086,0,'#595c60');
  // Set the stone into a dressed perimeter at pavement level.
  for(const side of [-1,1]){
    for(let i=-1;i<=1;i++){
      const u=i*.414,v=side*.56;
      box(x+u,ground(x+u,z+v)+.057,z+v,.409,.034,.123,0,'#999488');
      box(x+v,ground(x+v,z+u)+.057,z+u,.123,.034,.33,0,'#aaa69b');
    }
  }
  if(parent){
    const canvas=document.createElement('canvas');
    canvas.width=512;
    canvas.height=384;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#735447';
    ctx.fillRect(0,0,512,384);
    ctx.textAlign='center';
    for(const [text,y,size] of [['THE IRON RING',181,49],['CLASS OF 2001',249,30]]){
      ctx.font='bold '+size+'px serif';
      ctx.fillStyle='#32251c';
      ctx.fillText(text,258,y+3);
      ctx.fillStyle='#ebc897';
      ctx.fillText(text,256,y);
    }
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    const material=new T.MeshStandardMaterial({map,roughness:.68});
    const face=new T.PlaneGeometry(.38,.284);
    const plaque=new T.Mesh(face,material);
    plaque.rotation.order='YXZ';
    plaque.rotation.set(-Math.atan(.155),Math.PI,0);
    plaque.position.set(...point(0,.89,-width(.89)-.015));
    parent.add(plaque);
    face.addEventListener('dispose',()=>{map.dispose();material.dispose()});
  }
  const center=1.75;
  // Twelve planes with bevels on both lips. Subdivide each face to
  // preserve a smooth inner silhouette through the opening.
  function profile(i){
    const angle=(i-2)*Math.PI/24;
    const radius=.36/Math.cos((i%4-2)*Math.PI/24);
    return [[radius,-.064],[radius,.064],[radius-.009,.074],[.322,.074],
      [.314,.065],[.314,-.065],[.322,-.074],[radius-.009,-.074]]
      .map(([r,v])=>point(r*Math.sin(angle),center-r*Math.cos(angle),v));
  }
  const colors=['#b9c6d2','#eff6fa','#d8e3ef','#a5acbb','#8996a3','#cad4db','#e4ecf2','#fafcff'];
  // Keep one static batch for the silver facets. Real normals let the
  // daylight glint move around the lip instead of painting it on.
  const facets=[],tints=[];
  for(let i=0;i<48;i++){
    const a=profile(i),b=profile(i+1);
    for(let j=0;j<8;j++){
      const k=(j+1)%8;
      if(!parent){quad(a[j],b[j],b[k],a[k],colors[j]);continue}
      const tint=new T.Color(colors[j]);
      for(const p of [a[j],b[j],b[k],a[j],b[k],a[k]]){
        facets.push(p[0]-x,p[1]-grade,p[2]-z);
        tints.push(tint.r,tint.g,tint.b);
      }
    }
  }
  if(parent){
    const band=new T.BufferGeometry();
    band.setAttribute('position',new T.Float32BufferAttribute(facets,3));
    band.setAttribute('color',new T.Float32BufferAttribute(tints,3));
    band.computeVertexNormals();
    const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.36});
    const ring=new T.Mesh(band,metal);
    ring.position.set(x,grade,z);
    ring.castShadow=ring.receiveShadow=true;
    parent.add(ring);
    band.addEventListener('dispose',()=>metal.dispose());
  }
  contact(.74,.15,1.36,2.12);
}

// John Hodgins east court. OSM ways 1351988549, 34704558 and 34704569.
// Coordinates in metres east and south of the existing sculpture.
// Sample every corner independently so the paving follows the walk.
function engineeringCourt(x,z,ground,quad,box,store,offset){
  const point=(u,v,h=.055)=>[x+u,ground(x+u,z+v)+h,z+v];
  const palette=['#c2b29d','#c8bba7','#c9b7a1','#beae99','#c6b6a1'];
  function strip(left,right,from,to,n,m,color){
    const edge=(i,j)=>point(left+(right-left)*i/n,from+(to-from)*j/m);
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      quad(edge(i,j),edge(i,j+1),edge(i+1,j+1),edge(i+1,j),color(i,j));
    }
  }
  // The north-side station lies on the edge of the stone walk. Keep
  // the cycle racks north of it and asphalt junction to its east clear.
  const field=(i,j)=>palette[(i*7+j*3+(j%3)*i)%palette.length];
  strip(.08,2.62,-15.5,-8.8,5,14,field);
  strip(2.62,2.82,-15.5,-8.8,1,14,()=> '#887f72');
  strip(-1.3,2.82,-8.8,9.8,8,36,field);
  strip(-1.3,2.82,9.8,10.06,8,1,()=> '#968771');
  strip(1.05,2.82,10.06,15.6,4,12,field);

  // The 2023–24 Civil Engineering handbook cover shows concentric
  // dark masonry bands between the mirrored wings. Radius estimated
  // from the ratio of the patterned disc to the portico opening.
  const cx=-7.9,cz=.46,extent=6.6;
  const rings=[.33,.59,1.13,1.68,2.22,2.84,3.41,4.01,4.61,5.2,5.82,6.18];
  // Small central keystone. Use the same sampled height as the first ring.
  const core=point(cx,cz);
  const basal=k=>point(cx+.33*Math.cos(k*Math.PI/40),cz+.33*Math.sin(k*Math.PI/40));
  for(let i=0;i<80;i+=2)quad(core,basal(i+2),basal(i+1),basal(i),palette[0]);
  const basalt=['#52615a','#475850','#526259','#46534f'];
  for(let i=0;i<80;i++){
    function spoke(k,row){
      const a=k*Math.PI/40,c=Math.cos(a),s=Math.sin(a);
      const end=extent/Math.max(Math.abs(c),Math.abs(s));
      const r=row<rings.length?rings[row]:6.18+(end-6.18)*(row-rings.length+1)/4;
      return point(cx+c*r,cz+s*r);
    }
    for(let j=0;j<rings.length+3;j++){
      const tone=[2,5,8,10].includes(j)?basalt[(i+j)%4]:field(i,j);
      quad(spoke(i,j),spoke(i+1,j),spoke(i+1,j+1),spoke(i,j+1),tone);
    }
  }
  strip(-14.5,-1.3,-8.8,cz-extent,22,5,field);
  strip(-14.5,-1.3,cz+extent,9.8,22,6,field);

  // Follow the bowed portico lip (OSM 149066642) with a recessed
  // threshold runner. Stop short of the shell. Never bridge a door.
  const lip=[[-17.35,-9.1],[-15.65,-4.32],[-15.3,.69],[-15.62,5.62],[-16.65,10.28]];
  for(let i=1;i<lip.length;i++){
    const [a,b]=lip[i-1],[c,d]=lip[i];
    function at(t,k){
      const edge=a+(c-a)*t+.25;
      return point(edge+(-14.5-edge)*k,Math.min(9.8,Math.max(-8.8,b+(d-b)*t)));
    }
    for(let j=0;j<10;j++){
      const l=j/10,r=(j+1)/10;
      for(const [start,end,col] of [[0,.22,'#918274'],[.22,.85,field(i,j)],[.85,1,'#ad9c85']])
        quad(at(l,start),at(r,start),at(r,end),at(l,end),col);
    }
  }
  // The two court exits fork around separate grass islands. Follow
  // their mapped boundaries, not a reflection of the opposite wing.
  // West and south in this drawing are negative u and positive v.
  function branch(sections){
    for(let k=1;k<sections.length;k++){
      const [a,b,c]=sections[k-1],[d,e,f]=sections[k];
      const count=Math.max(1,Math.ceil(Math.max(Math.abs(a-d),Math.abs(b-e),Math.abs(c-f))/.85));
      const at=(t,s)=>{
        const l=a+(d-a)*t,r=b+(e-b)*t;
        return point(l+(r-l)*s,c+(f-c)*t);
      };
      const forward=f>c;
      for(let h=0;h<count;h++){
        const j=(forward?h:h+1)/count,m=(forward?h+1:h)/count;
        for(let i=0;i<6;i++){
          const l=i/6,r=(i+1)/6;
          quad(at(j,l),at(m,l),at(m,r),at(j,r),
            i===0||i===5?'#928876':field(i,h+k));
        }
      }
    }
  }
  branch([[-14.5,-10.2,-8.8],[-15.6,-10.6,-10.7],[-16,-11.1,-14],
    [-15.35,-11.15,-17],[-15.35,-11.2,-19],[-15.35,-11.3,-20.25]]);
  branch([[-15.7,-9.7,9.8],[-15.4,-9.9,11],[-12.5,-11.15,12.55],
    [-14.2,-11.65,13.7],[-15.65,-11.65,15.94]]);
  // Flared turning courts and stone edge courses. The north end
  // stops before the west wall and the south end before the grass.
  function turningPad(u,v,r){
    const vertex=(k,t)=>{
      const q=k*Math.PI/24;
      // Clip only the connecting chord, keeping both pads off the
      // adjacent strip faces. The original asphalt continues underneath.
      const dx=Math.cos(q),dz=Math.sin(q);
      const toward=v<0?dx:-dz,limit=v<0?-15.36-u:v-15.95;
      const radius=toward>0?Math.min(r,limit/toward):r;
      const distance=.62+(t-.62)*(radius-.62)/(r-.62);
      return point(u+distance*dx,v+distance*dz);
    };
    for(let i=0;i<48;i++){
      if(i%2===0)quad(point(u,v),vertex(i+2,.62),vertex(i+1,.62),vertex(i,.62),palette[1]);
      for(let n=0;n<6;n++){
        const lo=.62+(r-.62)*n/6,hi=.62+(r-.62)*(n+1)/6;
        quad(vertex(i,lo),vertex(i+1,lo),vertex(i+1,hi),vertex(i,hi),
          n===5?'#998d79':field(Math.floor(i/3),n));
      }
    }
  }
  turningPad(-19.62,-22.58,6.1);
  turningPad(-13.06,20.96,5.35);
  // The southern side path passes the end of the seating row, flares
  // around the lawn and returns west along the wing. OSM 1351988549.
  // Use the court's existing grade sampler and stop shy of the walls.
  function returnWalk(rows){
    // Each section is [west edge, east edge, south]. Retain section
    // corners where a narrow passage widens into a paved landing.
    for(let i=1;i<rows.length;i++){
      const [l,r,z0]=rows[i-1],[u,v,z1]=rows[i];
      const cols=Math.ceil(Math.max(r-l,v-u)/.68);
      const count=Math.max(1,Math.ceil(Math.abs(z1-z0)/.56));
      const edge=(t,k)=>{
        const a=l+(u-l)*t,b=r+(v-r)*t;
        return point(a+(b-a)*k,z0+(z1-z0)*t);
      };
      for(let row=0;row<count;row++){
        const t=row/count,s=(row+1)/count;
        for(let col=0;col<cols;col++){
          const a=col/cols,b=(col+1)/cols;
          const stone=col===0||col===cols-1?'#a39884':field(col,i+row);
          quad(edge(t,a),edge(s,a),edge(s,b),edge(t,b),stone);
        }
      }
    }
  }
  // Narrow south frontage and the widening between the branch and lawn.
  returnWalk([[-16.18,-15.7,9.8],[-16.35,-15.55,10.4],
    [-16.63,-15.49,10.64],[-16.63,-15.4,11],
    [-16.67,-12.5,12.55],[-16.72,-14.2,13.7],[-16.59,-15.65,15.94]]);
  returnWalk([[-25.18,-16.63,10.75],[-25.18,-16.63,12.26]]);
  returnWalk([[-21.72,-16.63,12.26],[-18.45,-16.63,13.25],
    [-16.8,-16.72,13.7]]);
  // North fork. The west spur goes around the inward lawn corner
  // before meeting the turning circle. Leave its picnic furniture
  // and the tree just east of it to the normal street layers.
  returnWalk([[-24.95,-16.34,-16.44],[-24.05,-16.04,-14],
    [-23.9,-15.95,-13.58],[-21.92,-15.79,-12.3],
    [-21.92,-15.66,-11.23],[-23.07,-15.6,-10.7]]);
  returnWalk([[-25.7,-15.6,-10.7],[-25.7,-14.84,-9.39]]);
  returnWalk([[-16.81,-14.84,-9.39],[-16.78,-14.5,-8.8]]);
  // Inset borders bridge the last two curved segments at the circle.
  for(const sign of [-1,1]){
    for(let k=0;k<6;k++){
      const join=i=>{
        const dx=sign*i*.65;
        return [-19.62+dx,-22.58+Math.sqrt(6.1*6.1-dx*dx)+.025];
      };
      const [a,b]=join(sign<0?k+1:k),[c,d]=join(sign<0?k:k+1);
      if(c> -16.34)continue;
      quad(point(a,b),point(a,-16.44),point(c,-16.44),point(c,d),
        k%2?'#b3a48e':'#a89b87');
    }
  }
  // The two bicycle aprons continue the spine along the east side.
  // OSM nodes 12507469108 and 12507469109. Bay count and bends
  // are inferred. The eastern through path remains free on both sides.
  returnWalk([[.12,2.17,-26.95],[.03,2.46,-20.5],[.08,2.62,-15.5]]);
  returnWalk([[1.05,2.82,15.6],[.98,3.69,18.05],[1.12,3.96,26.85]]);
  function hoop(u,v){
    const a=x+u,b=z+v,datum=ground(a,b)+.055;
    // Round galvanized tube over two individually grounded feet.
    const section=[];
    for(const sign of [-1,1]){
      const px=a+sign*.35,bed=ground(px,b)+.055;
      box(px,bed+.015,b,.143,.04,.132,0,'#484f51');
      if(sign<0)section.push([-.35,bed-datum,.0]);
      for(let n=0;n<=4;n++){
        const t=(sign<0?n:4+n)*Math.PI/8;
        section.push([sign*.19-.16*Math.cos(t),.68+.16*Math.sin(t),t]);
      }
      if(sign>0)section.push([.35,bed-datum,Math.PI]);
    }
    const rim=([dx,dy,t],i)=>{
      const q=i*Math.PI/3,r=.028*Math.cos(q);
      return [a+dx-r*Math.cos(t),datum+dy+r*Math.sin(t),b+.028*Math.sin(q)];
    };
    for(let n=1;n<section.length;n++){
      const p=section[n-1],q=section[n];
      for(let j=0;j<6;j++)
        quad(rim(p,j),rim(p,j+1),rim(q,j+1),rim(q,j),j<3?'#69787b':'#99a5a3');
    }
    if(store)store.add(solid(offset.x+a,offset.z+b,.38,.05,0,
      offset.y+datum-.05,offset.y+datum+.87,'wall',{noGrip:true}));
  }
  for(let i=-2;i<=2;i++){
    hoop(1.26,-19.36+i*1.13);
    hoop(2.38,19.60+i*1.13);
  }
  // East edge, OSM pedestrian area 1351988549. Fill the two recesses
  // between the field and the rack strips, following the lawn corners.
  // Stay inside the measured grass margins at both seat rows.
  returnWalk([[-.22,.08,-12.41],[-.91,.08,-10.51],[-2.3,.08,-9.28],
    [-9.1,.08,-9.06],[-9.1,.08,-8.8]]);
  returnWalk([[-7.22,-1.3,9.8],[-7.22,-1.3,10.06]]);
  returnWalk([[-7.22,1.05,10.06],[-7.22,1.05,10.29],
    [-2.02,1.05,10.31],[-.14,1.05,11.24],[.53,1.05,12.58]]);
  // Flare the narrow ends of both side branches into the crosswalk
  // behind the benches. These wedges join the two distinct routes
  // 1351261942 and 1351261941, without running across their lawns.
  returnWalk([[-10.4,-10.16,-9.77],[-10.26,-9.1,-9.06],[-10.2,-9.1,-8.8]]);
  returnWalk([[-9.7,-7.22,9.8],[-9.78,-7.22,10.29],[-9.79,-7.32,10.4],
    [-9.9,-9.39,11],[-10.99,-10.95,12.45]]);
  // Follow asphalt footway 34704558 past the Ring. East and west
  // edges are distinct because the court flares at the junction.
  // Match roadSurface's non-home roadLift (.082 m) and retain the
  // higher terrain sample on a slope. Do not offset a lifted road twice.
  function lane(u,v){
    const px=x+u,pz=z+v;
    const base=(ground.pavingBase??ground)(px,pz);
    return [px,Math.max(ground(px,pz),base+.082)+.012,pz];
  }
  const spine=[[-26.95,2.17,4.85],[-20.5,2.46,5.01],[-15.5,2.82,5.13],
    [-8.37,2.82,5.30],[.03,2.82,5.64],[10.2,2.82,6.02],
    [15.6,2.82,6.22],[18.05,3.69,6.32],[26.85,3.96,6.65]];
  function edgeAt(v,side){
    for(let j=1;j<spine.length;j++){
      const a=spine[j-1],b=spine[j];
      if(v<=b[0])return a[side]+(b[side]-a[side])*(v-a[0])/(b[0]-a[0]);
    }
    return spine[spine.length-1][side];
  }
  for(let k=1;k<spine.length;k++){
    const from=spine[k-1][0],to=spine[k][0],count=Math.ceil(to-from);
    for(let j=0;j<count;j++){
      const v=from+(to-from)*j/count,w=from+(to-from)*(j+1)/count;
      const rim=(z0,t)=>lane(edgeAt(z0,1)*(1-t)+edgeAt(z0,2)*t,z0);
      for(const [l,r,tint] of [[0,.065,'#827e74'],[.065,.54,'#777774'],[.54,1,'#737574']])
        quad(rim(v,l),rim(w,l),rim(w,r),rim(v,r),tint);
    }
  }
  // Two paths leave the through walk, one paved in concrete and the
  // other in asphalt. Solve each junction at the east edge of the
  // main walk rather than layering another full-width road over it.
  function diagonal(x0,z0,x1,z1,concrete){
    const slope=(z1-z0)/(x1-x0),half=1.15*Math.hypot(1,slope);
    const join=off=>{
      let u=edgeAt(z0,2);
      for(let i=0;i<4;i++)u=edgeAt(z0+(u-x0)*slope+off,2);
      return u;
    };
    const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/1.4);
    function at(t,off){
      const edge=join(off);
      const u=edge+(x1-edge)*t;
      return lane(u,z0+(u-x0)*slope+off);
    }
    for(let i=0;i<n;i++){
      const l=i/n,r=(i+1)/n,finish=concrete?r-.001:r;
      const shade=concrete?['#b5b1a7','#b8b5ae','#bab6ac'][i%3]:'#747673';
      quad(at(l,-half),at(l,half),at(finish,half),at(finish,-half),shade);
      if(concrete)quad(at(finish,-half),at(finish,half),at(r,half),at(r,-half),'#827f76');
    }
  }
  // 34704567 concrete toward the southeast. End before the next
  // tree alignment. 34704569 asphalt runs to the north fork.
  diagonal(4.87,10.2,22.75,24.65,true);
  diagonal(4.15,-8.37,19.22,-20.26,false);
  // Paired grey cabinets and blue receptacles behind the two seat
  // rows on the handbook cover. The clear central path stays unchanged.
  for(const [u,v,side] of [[-5.96,-10.72,-1],[-2.87,11.92,1]]){
    const tint='#707869',edge='#484f4d',steel='#92998c';
    function cabinet(cx,w,d,h,blue){
      const a=x+cx,b=z+v;
      const grades=[-1,1].flatMap(i=>[-1,1].map(j=>ground(a+i*w/2,b+j*d/2)));
      const low=Math.min(...grades)-.06,top=Math.max(...grades)+h;
      const color=blue?'#2e6472':tint;
      const panel=(y,width,height,depth,tone,dz=0)=>box(a,y,b+dz,width,height,depth,0,tone);
      panel((top+low)/2,w,top-low,d,color);
      panel(top-.07,w+.035,.046,d+.034,edge);
      const lip=blue?.048:.18;
      const p=(i,j)=>[a+i*(w/2+.028),top+(j>0?lip:0),b+j*side*(d/2+.022)];
      const A=p(-1,-1),B=p(-1,1),C=p(1,1),D=p(1,-1);
      const cap=blue?'#417f89':steel;
      if(side>0)quad(A,B,C,D,cap);
      else quad(D,C,B,A,cap);
      panel(top+lip/2,w,lip,d*.055,color,d*.48*side);
      for(const sign of [-1,1]){
        const f=p(sign,-1),r=p(sign,1);
        const q=[r[0],top-.008,r[2]],s=[f[0],top-.008,f[2]];
        if(sign*side>0)quad(f,r,q,s,color);
        else quad(s,q,r,f,color);
      }
      panel(top-.195,w*.68,.13,.018,'#242e2f',-side*(d/2+.011));
      panel(top-.105,w*.78,.035,.068,cap,-side*(d/2+.03));
      if(store)store.add(solid(offset.x+a,offset.z+b,w/2+.03,d/2+.04,0,
        offset.y+low,offset.y+top+lip,'wall',{noGrip:true}));
    }
    cabinet(u,.89,.68,.98,false);
    cabinet(u+.78,.49,.57,.89,true);
  }
  // The west edge of each lawn turns back toward the wing. Stay on
  // the planted side of OSM 1351319746/7, outside the walking ribbons.
  // Short runs of rough stone and low foliage, not a continuous fence.
  function lawnEdge(u,v,du,dv,count,side){
    const yaw=-Math.atan2(dv,du),length=Math.hypot(du,dv);
    const nx=-dv/length*side,nz=du/length*side;
    for(let i=0;i<count;i++){
      const a=x+u+du*i,b=z+v+dv*i;
      const at=(p,q)=>[a+du*p+nx*q,b+dv*p+nz*q];
      const heights=[-.48,.48].flatMap(p=>[-.19,.19].map(q=>ground(...at(p,q))));
      const low=Math.min(...heights)-.07,high=Math.max(...heights)+.27+(i%3)*.026;
      const w=length-.028;
      box(a,(high+low)/2,b,w,high-low,.39,yaw,['#a89b83','#968a75','#b5a78d'][i%3]);
      box(a,high+.017,b,w-.04,.036,.36,yaw,'#c3b69c');
      if(store)store.add(solid(offset.x+a,offset.z+b,w/2,.195,yaw,
        offset.y+low,offset.y+high+.035,'wall',{noGrip:true}));
      // Each tuft starts at its own soil sample, even on the sloping edge.
      for(let j=0;j<7;j++){
        const [px,pz]=at((j-3)/7,.34+.11*((j+i)%3));
        const foot=ground(px,pz)-.024,h=.34+.055*((i*3+j)%5);
        for(let k=0;k<3;k++){
          const t=k*Math.PI/3+j*.53,dx=.12*Math.cos(t),dz=.12*Math.sin(t);
          const left=[px-dx,foot,pz-dz],right=[px+dx,foot,pz+dz];
          const tip=[px+dz+dx*.24,foot+h,pz-dx+dz*.24];
          const end=[px+dz-dx*.24,foot+h,pz-dx-dz*.24];
          const tint=['#777a47','#676c3e','#969052','#7d803d'][(j+i+k)%4];
          quad(left,right,tip,end,tint);
          quad(right,left,end,tip,tint);
        }
      }
    }
  }
  lawnEdge(-9.59,-10.41,-.075,-.91,5,1);
  lawnEdge(-8.13,11.48,.88,-.088,5,1);
  // McMaster Civil Engineering graduate handbook 2023–24, front cover.
  // The south standard is a projecting clock, seen left of the main doors.
  // Keep both bases outside the pedestrian axis. Heights are estimates.
  for(const [u,v] of [[-12.7,-7.36],[-8.98,12.65]]){
    const px=x+u,pz=z+v,base=ground(px,pz);
    const dark='#303c3d',trim='#526061';
    const block=(y,w,h,d,color)=>box(px,base+y,pz,w,h,d,0,color);
    block(.055,.56,.24,.56,'#a99e8e');
    block(.215,.38,.11,.38,dark);
    block(.60,.25,.68,.25,trim);
    block(.99,.30,.10,.30,dark);
    if(v>0){
      // Face east along the approach. The hands reproduce the photographed
      // pose. This architectural dial does not represent session time.
      block(1.91,.145,1.82,.145,dark);
      block(2.72,.245,.16,.24,trim);
      block(3.77,.48,.075,.48,dark);
      block(3.84,.28,.075,.27,trim);
      block(3.895,.12,.06,.12,dark);
      const at=(depth,r,t)=>[px+depth,base+3.23+r*Math.cos(t),pz+r*Math.sin(t)];
      const enamel='#ede2c6',ink='#252d2a';
      for(let i=0;i<60;i++){
        const a=i*Math.PI/30,b=(i+1)*Math.PI/30;
        const side=(d,e,r,s,color)=>quad(at(d,r,a),at(d,r,b),at(e,s,b),at(e,s,a),color);
        side(-.29,.29,.512,.512,dark);
        side(.29,.305,.512,.462,trim);
        side(.305,.288,.462,.421,ink);
        side(.288,.288,.421,.035,enamel);
        side(-.29,-.29,.04,.512,dark);
        const h=i%5===0?.027:.009,lo=i%5===0?.306:.382;
        quad(at(.293,.409,a-h),at(.293,.409,a+h),at(.293,lo,a+h),at(.293,lo,a-h),ink);
      }
      block(3.23,.64,.079,.079,ink);
      for(const [theta,length,width] of [[-1.87,.235,.024],[1.16,.342,.016]]){
        const tip=(r,w)=>[px+.313,base+3.23+r*Math.cos(theta)-w*Math.sin(theta),
          pz+r*Math.sin(theta)+w*Math.cos(theta)];
        quad(tip(length,-width),tip(length,width),tip(-.065,width),tip(-.065,-width),ink);
      }
      if(store){
        for(const [w,d,lo,hi] of [[.28,.28,-.08,.26],[.15,.15,.26,1.04],
          [.08,.08,1.04,2.72],[.32,.52,2.72,3.75],[.24,.24,3.75,3.93]])
          store.add(solid(offset.x+px,offset.z+pz,w,d,0,offset.y+base+lo,
            offset.y+base+hi,'wall',{noGrip:true}));
      }
      continue;
    }
    block(2.17,.118,2.32,.118,dark);
    block(3.31,.38,.11,.38,trim);
    block(3.60,.385,.5,.385,'#e7dbb2');
    for(const a of [-.2,.2])for(const b of [-.2,.2])
      box(px+a,base+3.60,pz+b,.031,.52,.031,0,dark);
    block(3.88,.53,.085,.53,dark);
    block(3.964,.35,.09,.35,trim);
    block(4.04,.13,.12,.13,dark);
    if(store){
      const contact=(r,lo,hi)=>store.add(solid(offset.x+px,offset.z+pz,r,r,0,
        offset.y+base+lo,offset.y+base+hi,'wall',{noGrip:true}));
      contact(.28,-.08,.26);
      contact(.15,.26,1.04);
      contact(.06,1.04,3.25);
      contact(.26,3.25,4.1);
    }
  }
}
